import type { CardCode } from '../../core/models/cards';
import type { OpeningLeadResponse } from '../models/opening-lead.models';

export interface LeadRow {
  card: CardCode;
  averageTricks: number;
  setPercentage: number;
  /** Bar lengths in percent of the track. */
  tricksBar: number;
  setBar: number;
  bestTricks: boolean;
  bestSet: boolean;
}

export interface LeadRowsView {
  rows: LeadRow[];
  /** Defenders' tricks needed to defeat the contract. */
  setTricks: number;
  /** Position of the "tricks needed to set" marker, in percent of the tricks track. */
  setTricksMarker: number;
  /** Upper end of the tricks scale (the scale always starts at 0). */
  tricksScaleMax: number;
}

/**
 * Prepares the leads for display, best average first. The tricks bars share one zero-based scale that is
 * just wide enough for the best lead and the set threshold, so differences between leads remain visible.
 */
export function buildLeadRows(response: OpeningLeadResponse): LeadRowsView {
  const setTricks = 8 - response.contract.level;
  const leads = response.leads;
  const maxTricks = Math.max(0, ...leads.map((lead) => lead.averageTricks));
  const maxSet = Math.max(0, ...leads.map((lead) => lead.setPercentage));
  const tricksScaleMax = Math.min(13, Math.ceil(Math.max(setTricks, maxTricks) + 1));

  const rows = [...leads]
    .sort((a, b) => b.averageTricks - a.averageTricks || b.setPercentage - a.setPercentage)
    .map((lead) => ({
      card: lead.card,
      averageTricks: lead.averageTricks,
      setPercentage: lead.setPercentage,
      tricksBar: clampPercent((lead.averageTricks / tricksScaleMax) * 100),
      setBar: clampPercent(lead.setPercentage),
      bestTricks: leads.length > 1 && lead.averageTricks === maxTricks,
      bestSet: leads.length > 1 && maxSet > 0 && lead.setPercentage === maxSet,
    }));

  return {
    rows,
    setTricks,
    setTricksMarker: clampPercent((setTricks / tricksScaleMax) * 100),
    tricksScaleMax,
  };
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}
