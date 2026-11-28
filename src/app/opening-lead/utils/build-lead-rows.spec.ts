import type { OpeningLeadResponse } from '../models/opening-lead.models';
import { buildLeadRows } from './build-lead-rows';

const response: OpeningLeadResponse = {
  contract: { level: 3, denomination: 'NOTRUMP' },
  declarer: 'SOUTH',
  leader: 'WEST',
  samples: 1000,
  leads: [
    { card: 'D2', averageTricks: 3.0, setPercentage: 12.6 },
    { card: 'SK', averageTricks: 3.58, setPercentage: 18.8 },
    { card: 'HT', averageTricks: 2.97, setPercentage: 12.4 },
  ],
};

describe('buildLeadRows', () => {
  it('orders the leads by average tricks, best first', () => {
    expect(buildLeadRows(response).rows.map((row) => row.card)).toEqual(['SK', 'D2', 'HT']);
  });

  it('derives the tricks needed to set from the contract level', () => {
    const view = buildLeadRows(response);
    expect(view.setTricks).toBe(5);
    // scale 0..6 so that the set threshold (5) fits
    expect(view.tricksScaleMax).toBe(6);
    expect(view.setTricksMarker).toBeCloseTo((5 / 6) * 100);
  });

  it('scales the bars and marks the best lead', () => {
    const [sk, d2] = buildLeadRows(response).rows;
    expect(sk.tricksBar).toBeCloseTo((3.58 / 6) * 100);
    expect(sk.setBar).toBe(18.8);
    expect(sk.bestTricks).toBe(true);
    expect(sk.bestSet).toBe(true);
    expect(d2.bestTricks).toBe(false);
  });

  it('does not mark a single lead as best', () => {
    const view = buildLeadRows({ ...response, leads: [response.leads[0]] });
    expect(view.rows[0].bestTricks).toBe(false);
    expect(view.rows[0].bestSet).toBe(false);
  });
});
