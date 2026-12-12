import { describe, it, expect } from 'vitest';
import { parsePbnToDeal } from './pbn-parser';

describe('PBN Parser - Vulnerability Normalization', () => {
  const basePbn = `
[Dealer "N"]
[Vulnerable "{{VUL}}"]
[Deal "N:843.K72.K95.AKQ4 J97.AQT8.QJ76.82 KQT2.943.T83.JT7 A65.J65.A42.9653"]
`;

  it('normalizes None to NONE', () => {
    const pbn = basePbn.replace('{{VUL}}', 'None');
    const deal = parsePbnToDeal(pbn);
    expect(deal.vulnerability).toBe('NONE');
  });

  it('normalizes Love to NONE', () => {
    const pbn = basePbn.replace('{{VUL}}', 'Love');
    const deal = parsePbnToDeal(pbn);
    expect(deal.vulnerability).toBe('NONE');
  });

  it('normalizes All to BOTH', () => {
    const pbn = basePbn.replace('{{VUL}}', 'All');
    const deal = parsePbnToDeal(pbn);
    expect(deal.vulnerability).toBe('BOTH');
  });

  it('normalizes Both to BOTH', () => {
    const pbn = basePbn.replace('{{VUL}}', 'Both');
    const deal = parsePbnToDeal(pbn);
    expect(deal.vulnerability).toBe('BOTH');
  });

  it('normalizes NS correctly', () => {
    const pbn = basePbn.replace('{{VUL}}', 'NS');
    const deal = parsePbnToDeal(pbn);
    expect(deal.vulnerability).toBe('NS');
  });

  it('normalizes EW correctly', () => {
    const pbn = basePbn.replace('{{VUL}}', 'EW');
    const deal = parsePbnToDeal(pbn);
    expect(deal.vulnerability).toBe('EW');
  });

  it('normalizes N-S to NS', () => {
    const pbn = basePbn.replace('{{VUL}}', 'N-S');
    const deal = parsePbnToDeal(pbn);
    expect(deal.vulnerability).toBe('NS');
  });

  it('normalizes E-W to EW', () => {
    const pbn = basePbn.replace('{{VUL}}', 'E-W');
    const deal = parsePbnToDeal(pbn);
    expect(deal.vulnerability).toBe('EW');
  });
});
