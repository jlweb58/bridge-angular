import type { RankChar, SuitChar } from './cards';

export const SUIT_SYMBOL: Record<SuitChar, '♠' | '♥' | '♦' | '♣'> = {
  S: '♠',
  H: '♥',
  D: '♦',
  C: '♣',
};

/** Translation keys of the suit names. */
export const SUIT_NAME_KEY: Record<SuitChar, string> = {
  S: 'denominations.SPADES',
  H: 'denominations.HEARTS',
  D: 'denominations.DIAMONDS',
  C: 'denominations.CLUBS',
};

export function isRedSuit(suit: SuitChar): boolean {
  return suit === 'H' || suit === 'D';
}

/** Translation key of a rank's spoken name, e.g. "King" for K. */
export function rankNameKey(rank: RankChar): string {
  return `ranks.${rank}`;
}
