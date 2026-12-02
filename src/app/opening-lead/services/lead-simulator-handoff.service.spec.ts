import { TestBed } from '@angular/core/testing';

import type { CardCode } from '../../core/models/cards';
import { LeadSimulatorHandoff } from './lead-simulator-handoff.service';

const hand: CardCode[] = ['SK', 'SQ', 'SJ', 'S5', 'HT', 'H8', 'H3', 'D9', 'D7', 'D4', 'D2', 'CQ', 'C6'];

describe('LeadSimulatorHandoff', () => {
  let handoff: LeadSimulatorHandoff;

  beforeEach(() => {
    handoff = TestBed.inject(LeadSimulatorHandoff);
  });

  it('returns nothing when no seed was sent', () => {
    expect(handoff.take()).toBeNull();
  });

  it('hands over the seed exactly once', () => {
    handoff.send({ hand, contract: { level: 4, denomination: 'HEARTS' } });

    expect(handoff.take()).toEqual({ hand, contract: { level: 4, denomination: 'HEARTS' } });
    expect(handoff.take()).toBeNull();
  });

  it('is not affected by later changes to the sent hand', () => {
    const cards = [...hand];
    handoff.send({ hand: cards });
    cards.pop();

    expect(handoff.take()?.hand).toEqual(hand);
  });
});
