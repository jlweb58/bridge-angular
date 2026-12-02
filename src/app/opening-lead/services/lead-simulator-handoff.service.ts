import { Injectable } from '@angular/core';

import type { CardCode } from '../../core/models/cards';
import type { SingleDummyContract } from '../../core/models/single-dummy';

/** What another view hands over to the opening lead simulator. */
export interface LeadSimulatorSeed {
  /** The opening leader's 13 cards; the simulator seats them as West. */
  hand: CardCode[];
  contract?: SingleDummyContract;
}

/**
 * One-shot hand-over from another view (e.g. the analyzer) to the opening lead simulator.
 * The seed is consumed when the simulator opens, so a later visit starts fresh.
 */
@Injectable({ providedIn: 'root' })
export class LeadSimulatorHandoff {
  private pending: LeadSimulatorSeed | null = null;

  send(seed: LeadSimulatorSeed): void {
    this.pending = { ...seed, hand: [...seed.hand] };
  }

  take(): LeadSimulatorSeed | null {
    const seed = this.pending;
    this.pending = null;
    return seed;
  }
}
