import { ChangeDetectionStrategy, Component, computed, DOCUMENT, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatFormField, MatHint, MatInput, MatLabel } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatOption, MatSelect } from '@angular/material/select';
import { TranslocoPipe } from '@jsverse/transloco';

import { CardPicker } from '../../core/components/card-picker';
import { I18nService } from '../../core/i18n/i18n.service';
import { type CardCode, compareCardsBySuitThenRankDesc } from '../../core/models/cards';
import { type Denomination, DENOMINATIONS, type Level, LEVELS } from '../../core/models/contracts';
import { LEFT_HAND_OPPONENT, PARTNER, type Player, PLAYERS } from '../../core/models/players';
import { HandConstraintEditorComponent } from '../../hand-generation/components/hand-constraint-editor/hand-constraint-editor';
import type { HandConstraint, HandEvaluator } from '../../hand-generation/models/hand-generation-api.models';
import {
  buildHandConstraint,
  createHandConstraintState,
  EVALUATOR_OPTIONS,
  type HandConstraintState,
} from '../../hand-generation/utils/hand-constraint-state';
import {
  DEFAULT_SAMPLES,
  MAX_LEADS,
  MAX_SAMPLES,
  type OpeningLeadRequest,
  type OpeningLeadResponse,
} from '../models/opening-lead.models';
import { LeadSimulatorHandoff } from '../services/lead-simulator-handoff.service';
import { OpeningLeadService } from '../services/opening-lead.service';
import { OpeningLeadResults } from './opening-lead-results';

/** The hidden hands, in the order they are offered for constraints. */
type HiddenSeat = 'partner' | 'dummy' | 'declarer';

@Component({
  selector: 'app-opening-lead',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './opening-lead.html',
  styleUrl: './opening-lead.scss',
  imports: [
    MatButton,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    MatCheckbox,
    MatFormField,
    MatLabel,
    MatHint,
    MatInput,
    MatSelect,
    MatOption,
    MatProgressSpinner,
    TranslocoPipe,
    CardPicker,
    HandConstraintEditorComponent,
    OpeningLeadResults,
  ],
})
export class OpeningLead {
  private readonly openingLeadService = inject(OpeningLeadService);
  private readonly i18n = inject(I18nService);
  private readonly document = inject(DOCUMENT);
  private readonly handoff = inject(LeadSimulatorHandoff);

  protected readonly denominations = DENOMINATIONS;
  protected readonly levels = LEVELS;
  protected readonly players = PLAYERS;
  protected readonly evaluatorOptions = EVALUATOR_OPTIONS;
  protected readonly maxLeads = MAX_LEADS;
  protected readonly maxSamples = MAX_SAMPLES;

  // --- Contract ---
  protected readonly level = signal<Level>(3);
  protected readonly denomination = signal<Denomination>('NOTRUMP');
  protected readonly declarer = signal<Player>('SOUTH');
  protected readonly leader = computed(() => LEFT_HAND_OPPONENT[this.declarer()]);

  // --- Leader's hand and candidate leads ---
  protected readonly hand = signal<CardCode[]>([]);
  protected readonly leads = signal<CardCode[]>([]);
  protected readonly handComplete = computed(() => this.hand().length === 13);

  // --- Constraints for the three hidden hands ---
  protected readonly hiddenSeats = computed<{ seat: HiddenSeat; player: Player }[]>(() => {
    const declarer = this.declarer();
    return [
      { seat: 'partner', player: PARTNER[this.leader()] },
      { seat: 'dummy', player: PARTNER[declarer] },
      { seat: 'declarer', player: declarer },
    ];
  });
  protected readonly constraintEnabled = signal<Record<Player, boolean>>(createConstraintFlags());
  protected readonly constraintStates = signal<Record<Player, HandConstraintState>>(createConstraintStates());
  protected readonly constrainedSeats = computed(() =>
    this.hiddenSeats().filter(({ player }) => this.constraintEnabled()[player]),
  );
  protected readonly evaluator = signal<HandEvaluator>('standard');

  // --- Samples ---
  protected readonly samples = signal(DEFAULT_SAMPLES);
  protected readonly samplesValid = computed(() => {
    const n = this.samples();
    return Number.isInteger(n) && n > 0 && n <= MAX_SAMPLES;
  });

  // --- Request/response ---
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly lastRequest = signal<OpeningLeadRequest | null>(null);
  protected readonly response = signal<OpeningLeadResponse | null>(null);

  protected readonly canSimulate = computed(
    () => this.handComplete() && this.leads().length > 0 && this.samplesValid() && !this.loading(),
  );

  /** Explains why the simulation cannot be started yet; null when it can. */
  protected readonly blockingReason = computed(() => {
    if (!this.handComplete()) return 'openingLead.needHand';
    if (this.leads().length === 0) return 'openingLead.needLead';
    if (!this.samplesValid()) return 'openingLead.errors.samples';
    return null;
  });

  constructor() {
    this.applySeed();
  }

  protected setHand(cards: CardCode[]): void {
    this.hand.set(cards);
    // leads must stay a subset of the hand
    this.leads.update((leads) => leads.filter((lead) => cards.includes(lead)));
  }

  protected setLevel(value: Level): void {
    this.level.set(value);
  }

  protected setDenomination(value: Denomination): void {
    this.denomination.set(value);
  }

  protected setDeclarer(value: Player): void {
    this.declarer.set(value);
  }

  protected setEvaluator(value: HandEvaluator): void {
    this.evaluator.set(value);
  }

  protected setSamplesFromInput(value: string): void {
    this.samples.set(value.trim() === '' ? Number.NaN : Number(value));
  }

  protected setConstraintEnabled(player: Player, enabled: boolean): void {
    this.constraintEnabled.update((flags) => ({ ...flags, [player]: enabled }));
  }

  protected setConstraintState(player: Player, state: HandConstraintState): void {
    this.constraintStates.update((states) => ({ ...states, [player]: state }));
  }

  protected simulate(): void {
    if (!this.canSimulate()) return;

    const request = this.buildRequest();
    this.error.set(null);
    this.response.set(null);
    this.lastRequest.set(request);
    this.loading.set(true);

    this.openingLeadService.simulate(request).subscribe({
      next: (response) => {
        this.response.set(response);
        this.loading.set(false);
        setTimeout(() => this.focusResults(), 0);
      },
      error: (err: unknown) => {
        this.error.set(err instanceof Error ? err.message : this.i18n.t('openingLead.errors.failed'));
        this.loading.set(false);
      },
    });
  }

  /** Pre-fills the form with a hand (as West) and contract sent from another view. */
  private applySeed(): void {
    const seed = this.handoff.take();
    if (!seed) return;

    // West leads when South declares
    this.declarer.set('SOUTH');
    this.setHand([...seed.hand].sort(compareCardsBySuitThenRankDesc));
    if (seed.contract) {
      this.level.set(seed.contract.level);
      this.denomination.set(seed.contract.denomination);
    }
  }

  private buildRequest(): OpeningLeadRequest {
    const request: OpeningLeadRequest = {
      contract: { level: this.level(), denomination: this.denomination() },
      declarer: this.declarer(),
      hand: this.hand(),
      leads: this.leads(),
      samples: this.samples(),
    };

    const constrained = this.constrainedSeats();
    if (constrained.length > 0) {
      const constraints: Partial<Record<Player, HandConstraint>> = {};
      for (const { player } of constrained) {
        constraints[player] = buildHandConstraint(this.constraintStates()[player]);
      }
      request.constraints = constraints;
      request.evaluator = this.evaluator();
    }

    return request;
  }

  private focusResults(): void {
    const el = this.document.getElementById('lead-results-title');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el?.focus({ preventScroll: true });
  }
}

function createConstraintFlags(): Record<Player, boolean> {
  return { NORTH: false, EAST: false, SOUTH: false, WEST: false };
}

function createConstraintStates(): Record<Player, HandConstraintState> {
  return {
    NORTH: createHandConstraintState(),
    EAST: createHandConstraintState(),
    SOUTH: createHandConstraintState(),
    WEST: createHandConstraintState(),
  };
}
