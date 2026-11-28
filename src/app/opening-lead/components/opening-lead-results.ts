import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';

import { CardLabel } from '../../core/components/card-label';
import type { SuitChar } from '../../core/models/cards';
import { DENOMINATION_META } from '../../core/models/contracts';
import { isRedSuit, SUIT_SYMBOL } from '../../core/models/suits';
import { FixedNumberPipe } from '../../core/pipes/fixed-number.pipe';
import type { OpeningLeadResponse } from '../models/opening-lead.models';
import { buildLeadRows } from '../utils/build-lead-rows';

/** Compares the simulated leads: average defenders' tricks and the chance of setting the contract. */
@Component({
  selector: 'app-opening-lead-results',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe, FixedNumberPipe, CardLabel, MatIcon],
  templateUrl: './opening-lead-results.html',
  styleUrl: './opening-lead-results.scss',
})
export class OpeningLeadResults {
  readonly response = input.required<OpeningLeadResponse>();
  /** Number of samples that was requested, to detect a shortfall. */
  readonly requestedSamples = input.required<number>();

  protected readonly view = computed(() => buildLeadRows(this.response()));

  /** The contract as shown, e.g. "3♦": a coloured suit symbol, or the translated "NT". */
  protected readonly contract = computed(() => {
    const { level, denomination } = this.response().contract;
    const suit = denomination === 'NOTRUMP' ? null : (DENOMINATION_META[denomination].symbol as SuitChar);
    return {
      level,
      denomination,
      symbol: suit ? SUIT_SYMBOL[suit] : null,
      strainKey: suit ? null : 'denominationsShort.NOTRUMP',
      red: suit ? isRedSuit(suit) : false,
    };
  });

  protected readonly sampleShortfall = computed(() => {
    const found = this.response().samples;
    const requested = this.requestedSamples();
    return found < requested ? { found, requested } : null;
  });
}
