import type { CardCode } from '../../core/models/cards';
import type { Player } from '../../core/models/players';
import type { SingleDummyContract } from '../../core/models/single-dummy';
import type { HandConstraint, HandEvaluator } from '../../hand-generation/models/hand-generation-api.models';

/** The backend accepts at most this many candidate leads per request. */
export const MAX_LEADS = 6;

export const DEFAULT_SAMPLES = 1000;

/** The backend caps the samples at this value. */
export const MAX_SAMPLES = 5000;

export interface OpeningLeadRequest {
  contract: SingleDummyContract;
  /** The opening leader is the declarer's left-hand opponent. */
  declarer: Player;
  /** The opening leader's 13 cards. */
  hand: CardCode[];
  /** 1 to MAX_LEADS distinct cards from `hand`. */
  leads: CardCode[];
  /** Optional constraints for the leader's partner, dummy and declarer (never the leader). */
  constraints?: Partial<Record<Player, HandConstraint>>;
  /** Point-count method used by the constraints; server defaults to 'standard'. */
  evaluator?: HandEvaluator;
  samples: number;
  seed?: number | null;
}

export interface OpeningLeadResult {
  card: CardCode;
  /** Average tricks taken by the defenders, rounded to 2 decimals. */
  averageTricks: number;
  /** Percentage (0..100) of deals on which the contract is defeated. */
  setPercentage: number;
}

export interface OpeningLeadResponse {
  contract: SingleDummyContract;
  declarer: Player;
  leader: Player;
  /** May be fewer than requested if the constraints are very restrictive. */
  samples: number;
  /** One result per requested lead, in request order. */
  leads: OpeningLeadResult[];
}
