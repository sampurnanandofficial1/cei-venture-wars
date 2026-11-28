import { CORPORATES, VENTURES, type CorporateId, type VentureId } from './constants';
import { multiplier } from './rules';
import type { GameState } from './types';
export interface VentureScore { venture: VentureId; tech: number; multiplier: number; value: number; founderOwnership: number; tokens: number; founderScore: number }
export interface CorporateScore { corporate: CorporateId; objective: string; stakeValue: number; revenueShare: number; unspentTokens: number; learning: number; relational: number; copy: number; total: number }
function roundOneDecimal(numerator: number, denominator = 1): number {
  const scaled = Math.round((numerator * 10) / denominator);
  return scaled / 10;
}
export function score(state: GameState) {
  const ventures = {} as Record<VentureId, VentureScore>;
  for (const id of Object.keys(VENTURES) as VentureId[]) {
    const v = state.ventures[id]; const mult = multiplier(state, id); const value = v.tech * mult;
    ventures[id] = { venture: id, tech: v.tech, multiplier: mult, value, founderOwnership: v.founderOwnership, tokens: v.tokens,
      founderScore: roundOneDecimal(v.founderOwnership * value, 100) + v.tokens };
  }
  const corporates = {} as Record<CorporateId, CorporateScore>;
  for (const id of Object.keys(CORPORATES) as CorporateId[]) {
    const c = state.corporates[id]; let stakeNumerator = 0; let revenueNumerator = 0;
    for (const vid of Object.keys(VENTURES) as VentureId[]) {
      const v = state.ventures[vid]; const value = ventures[vid].value;
      stakeNumerator += (v.equityTies[id]?.stake ?? 0) * value;
      if (id === 'Nexus' && v.distributionAgreement) revenueNumerator += 10 * value;
    }
    const stakeValue = roundOneDecimal(stakeNumerator, 100);
    const revenueShare = roundOneDecimal(revenueNumerator, 100);
    const unspentTokens = c.tokens;
    corporates[id] = { corporate: id, objective: c.objective, stakeValue, revenueShare, unspentTokens,
      learning: c.learningPoints, relational: c.relationalPoints, copy: c.copyPoints, total: roundOneDecimal(stakeNumerator + revenueNumerator, 100) + unspentTokens + c.learningPoints + c.relationalPoints + c.copyPoints };
  }
  return { ventures, corporates, vcValue: roundOneDecimal(Object.keys(VENTURES).reduce((sum, key) => {
    const id = key as VentureId; return sum + state.ventures[id].vcStake * ventures[id].value;
  }, 0), 100), ecosystemValue: Object.values(ventures).reduce((sum, v) => sum + v.value, 0) };
}
