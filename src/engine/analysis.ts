import { VENTURES, type VentureId } from './constants';
import { score } from './score';
import type { GameState } from './types';

export function analyzeSession(state: GameState) {
  const totals = score(state);
  const ventureStories = (Object.keys(VENTURES) as VentureId[]).map((venture) => {
    const v = state.ventures[venture];
    return {
      venture,
      product: VENTURES[venture].product,
      needs: [...VENTURES[venture].needs],
      burnPerRound: VENTURES[venture].burn,
      deals: state.deals.filter((deal) => deal.venture === venture),
      copyAttempts: state.copyAttempts.filter((attempt) => attempt.venture === venture),
      shortfalls: [...v.shortfalls],
      tech: v.tech,
      founderOwnership: v.founderOwnership,
      multiplier: totals.ventures[venture].multiplier,
      value: totals.ventures[venture].value,
      founderScore: totals.ventures[venture].founderScore,
    };
  });
  const corporateEfficiency = (['Aryavarta', 'Nexus'] as const).map((corporate) => {
    const result = totals.corporates[corporate];
    const invested = state.deals.filter((deal) => deal.investor === corporate && !deal.blocked)
      .reduce((sum, deal) => sum + deal.tokens, 0);
    return {
      corporate,
      objective: state.corporates[corporate].objective,
      revealed: state.corporates[corporate].revealed,
      investedTokens: invested,
      score: result.total,
      unspentTokens: result.unspentTokens,
      pointsPerToken: invested > 0 ? (result.total - result.unspentTokens) / invested : null,
      stakeValue: result.stakeValue,
      revenueShare: result.revenueShare,
      learning: result.learning,
      relational: result.relational,
      copy: result.copy,
    };
  });
  return {
    tableName: state.tableName,
    round: state.round,
    phase: state.phase,
    events: state.log.filter((entry) => entry.type === 'SET_EVENT'),
    deals: [...state.deals],
    copyAttempts: [...state.copyAttempts],
    ventureStories,
    corporateEfficiency,
    ecosystemValue: totals.ecosystemValue,
    vcValue: totals.vcValue,
    shortfallCount: ventureStories.reduce((sum, story) => sum + story.shortfalls.length, 0),
  };
}
