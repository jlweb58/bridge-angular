import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { provideTranslocoForTests } from '../../core/i18n/transloco-testing';
import type { CardCode } from '../../core/models/cards';
import { LeadSimulatorHandoff } from '../services/lead-simulator-handoff.service';
import { OpeningLead } from './opening-lead';

const unsortedHand: CardCode[] = ['C6', 'SK', 'D2', 'HT', 'SQ', 'D9', 'SJ', 'H8', 'CQ', 'S5', 'D7', 'H3', 'D4'];
const sortedHand: CardCode[] = ['SK', 'SQ', 'SJ', 'S5', 'HT', 'H8', 'H3', 'D9', 'D7', 'D4', 'D2', 'CQ', 'C6'];

/** Exposes the protected form state for assertions. */
type OpeningLeadState = {
  hand(): CardCode[];
  level(): number;
  denomination(): string;
  declarer(): string;
  leader(): string;
};

function createComponent(): OpeningLeadState {
  const fixture = TestBed.createComponent(OpeningLead);
  fixture.detectChanges();
  return fixture.componentInstance as unknown as OpeningLeadState;
}

describe('OpeningLead', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [OpeningLead],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideTranslocoForTests()],
    });
  });

  it('starts with an empty hand and the default contract', () => {
    const component = createComponent();

    expect(component.hand()).toEqual([]);
    expect(component.level()).toBe(3);
    expect(component.denomination()).toBe('NOTRUMP');
  });

  it('pre-fills the hand as West and the contract from a handed-over seed', () => {
    TestBed.inject(LeadSimulatorHandoff).send({
      hand: unsortedHand,
      contract: { level: 4, denomination: 'SPADES' },
    });

    const component = createComponent();

    expect(component.hand()).toEqual(sortedHand);
    expect(component.declarer()).toBe('SOUTH');
    expect(component.leader()).toBe('WEST');
    expect(component.level()).toBe(4);
    expect(component.denomination()).toBe('SPADES');
  });

  it('keeps the default contract when the seed has none', () => {
    TestBed.inject(LeadSimulatorHandoff).send({ hand: sortedHand });

    const component = createComponent();

    expect(component.hand()).toEqual(sortedHand);
    expect(component.level()).toBe(3);
    expect(component.denomination()).toBe('NOTRUMP');
  });
});
