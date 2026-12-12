import {ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal} from '@angular/core';
import {MatContextMenuTrigger, MatMenu, MatMenuContent, MatMenuItem} from '@angular/material/menu';

import type { Deal } from '../models/deal';
import { cardsToSuitLines, type SuitLines } from '../utils/cards-to-suit-lines';
import {HandEvaluationService} from '../services/hand-evaluation.service';
import {catchError, firstValueFrom, forkJoin, of} from 'rxjs';
import {type Player, PLAYERS} from '../models/players';
import {CardCode} from '../models/cards';
import {NgTemplateOutlet, UpperCasePipe} from '@angular/common';
import {TranslocoPipe} from '@jsverse/transloco';
import {I18nService} from '../i18n/i18n.service';

type HandValuesByPlayer = Partial<Record<Player, number | null>>;

let nextId = 0;

@Component({
  selector: 'app-deal-display',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe, UpperCasePipe, NgTemplateOutlet, MatMenu, MatMenuItem, MatMenuContent, MatContextMenuTrigger],
  templateUrl: './deal-display.html',
  styleUrl: './deal-display.scss',
})
export class DealDisplayComponent {
  readonly deal = input.required<Deal>();
  readonly showEastWest = input(true);
  readonly displayTitle = input<string | null>(null);

  /** Emitted when the user picks "Send to Lead Simulator" from a hand's context menu. */
  readonly sendToLeadSimulator = output<Player>();

  private readonly handEvaluationService = inject(HandEvaluationService);
  private readonly i18n = inject(I18nService);

  protected readonly handValues = signal<HandValuesByPlayer>({});

  protected readonly title = computed(() =>
    this.displayTitle() ?? this.i18n.t(this.showEastWest() ? 'dealDisplay.titleAll' : 'dealDisplay.titleNorthSouth'),
  );

  protected readonly menuHintId = `deal-display-menu-hint-${nextId++}`;

  protected readonly handLines = computed(() => {
    const hands = this.deal().hands;
    return Object.fromEntries(PLAYERS.map((p) => [p, cardsToSuitLines(hands[p])])) as Record<Player, SuitLines>;
  });

  constructor() {
    effect(() => {
      void this.refreshHandValues(this.deal());
    });
  }

  protected suitLines(player: Player): SuitLines {
    return this.handLines()[player];
  }

  protected hasFullHand(player: Player): boolean {
    return this.deal().hands[player]?.length === 13;
  }

  protected isVulnerable(player: Player): boolean {
    const vul = this.deal().vulnerability;
    if (!vul || vul === 'NONE') {
      return false;
    }
    if (vul === 'BOTH') {
      return true;
    }
    if (vul === 'NS') {
      return player === 'NORTH' || player === 'SOUTH';
    }
    if (vul === 'EW') {
      return player === 'EAST' || player === 'WEST';
    }
    return false;
  }

  protected handLabel(player: Player): string {
    return this.i18n.t('dealDisplay.handLabel', { seat: this.i18n.t(`players.${player}`) });
  }

  protected handValueLabel(player: Player): string {
    const value = this.handValues()[player];
    return Number.isFinite(value) ? ` (${value!.toFixed(1)})` : '';
  }

  private async refreshHandValues(deal: Deal): Promise<void> {
    const entries = (Object.entries(deal.hands) as Array<[Player, CardCode[] | undefined]>)
      .filter(([, cards]) => Array.isArray(cards) && cards.length > 0);

    if (entries.length === 0) {
      this.handValues.set({});
      return;
    }

    const calls = entries.map(([_, cards]) =>
      this.handEvaluationService.evaluateHand(cards!).pipe(
        catchError(() => of(null)),
      ),
    );

    const values = await firstValueFrom(forkJoin(calls));

    const nextValues: HandValuesByPlayer = {};
    entries.forEach(([player], index) => {
      nextValues[player] = values[index];
    });

    this.handValues.set(nextValues);
  }

}
