import { createGame, reduce } from './reducer';
import { score } from './score';
import type { CorporateId, VentureId } from './constants';
import type { GameAction, GameState } from './types';

export interface LuckLine {
  actual: number;
  expected: number;
  baseline: number;
  eventEffect: number;
  diceEffect: number;
}

export interface LuckAnalysis {
  ventures: Record<VentureId, LuckLine>;
  corporates: Record<CorporateId, LuckLine>;
  vcValue: LuckLine;
  combinations: number;
}

type ExpectedScores = {
  ventures: Record<VentureId, number>;
  corporates: Record<CorporateId, number>;
  vcValue: number;
};

function weighted(a: ExpectedScores, b: ExpectedScores, p: number): ExpectedScores {
  const ventures = {} as Record<VentureId, number>;
  const corporates = {} as Record<CorporateId, number>;
  for (const key of Object.keys(a.ventures) as VentureId[]) ventures[key] = a.ventures[key] * p + b.ventures[key] * (1 - p);
  for (const key of Object.keys(a.corporates) as CorporateId[]) corporates[key] = a.corporates[key] * p + b.corporates[key] * (1 - p);
  return { ventures, corporates, vcValue: a.vcValue * p + b.vcValue * (1 - p) };
}

function terminal(state: GameState): ExpectedScores {
  const result = score(state);
  return {
    ventures: Object.fromEntries(Object.entries(result.ventures).map(([key, value]) => [key, value.founderScore])) as Record<VentureId, number>,
    corporates: Object.fromEntries(Object.entries(result.corporates).map(([key, value]) => [key, value.total])) as Record<CorporateId, number>,
    vcValue: result.vcValue,
  };
}

function expectedFromActions(seed: number, tableName: string, actions: readonly GameAction[], advancedConfig: GameState['advancedConfig']): { scores: ExpectedScores; combinations: number } {
  let combinations = 0;
  const start = createGame(seed, tableName, undefined, advancedConfig);
  function walk(state: GameState, index: number): ExpectedScores {
    if (index >= actions.length) {
      combinations += 1;
      if (combinations > 4096) throw new Error('Luck analysis exceeds 4,096 outcome combinations. Reduce the number of copy attempts.');
      return terminal(state);
    }
    const action = actions[index]!;
    if (action.type === 'RESOLVE_COPY') {
      const attempt = state.copyAttempts[action.attemptIndex];
      if (attempt?.eligible && attempt.threshold > 0) {
        const p = Math.min(6, attempt.threshold) / 6;
        if (p >= 1) return walk(reduce(state, { ...action, roll: 1 }), index + 1);
        if (p <= 0) return walk(reduce(state, { ...action, roll: 6 }), index + 1);
        const success = walk(reduce(state, { ...action, roll: 1 }), index + 1);
        const failure = walk(reduce(state, { ...action, roll: 6 }), index + 1);
        return weighted(success, failure, p);
      }
    }
    return walk(reduce(state, action), index + 1);
  }
  return { scores: walk(start, 0), combinations };
}

function neutralize(actions: readonly GameAction[], state: GameState): GameAction[] {
  let round: 1 | 2 | 3 = 1;
  let vcIndex = 0;
  const vcDeals = state.deals.filter(deal => deal.kind === 'vc');
  return actions.map(action => {
    if (action.type === 'SET_EVENT') return { type: 'SET_EVENT', event: 'Neutral' };
    if (action.type === 'SIGN_VC') {
      const deal = vcDeals[vcIndex++];
      return { ...action, ...(deal ? { tokensOverride: deal.tokens } : {}) };
    }
    if (action.type === 'NEXT_ROUND') {
      const result = action;
      round = Math.min(3, round + 1) as 1 | 2 | 3;
      return result;
    }
    return action;
  });
}

function line(actual: number, expected: number, baseline: number): LuckLine {
  return {
    actual: Number(actual.toFixed(1)),
    expected: Number(expected.toFixed(1)),
    baseline: Number(baseline.toFixed(1)),
    eventEffect: Number((expected - baseline).toFixed(1)),
    diceEffect: Number((actual - expected).toFixed(1)),
  };
}

/**
 * Enumerates success/failure outcomes for every eligible copy attempt and
 * compares the weighted expected score with a neutral-event design baseline.
 * The Classic rules are the scope of this analysis; Advanced-specific event
 * and relational mechanics are intentionally excluded from the baseline.
 */
export function analyzeLuck(state: GameState): LuckAnalysis {
  if (state.mode !== 'Classic') throw new Error('Luck waterfall is currently defined for Classic sessions only.');
  const actual = terminal(state);
  const expected = expectedFromActions(state.seed, state.tableName, state.log, undefined);
  const baselineActions = neutralize(state.log, state);
  const baseline = expectedFromActions(state.seed, state.tableName, baselineActions, undefined);
  const actualScore = score(state);
  const ventures = {} as Record<VentureId, LuckLine>;
  const corporates = {} as Record<CorporateId, LuckLine>;
  for (const key of Object.keys(actual.ventures) as VentureId[]) {
    ventures[key] = line(actual.ventures[key], expected.scores.ventures[key], baseline.scores.ventures[key]);
  }
  for (const key of Object.keys(actual.corporates) as CorporateId[]) {
    corporates[key] = line(actual.corporates[key], expected.scores.corporates[key], baseline.scores.corporates[key]);
  }
  return {
    ventures, corporates,
    vcValue: line(actualScore.vcValue, expected.scores.vcValue, baseline.scores.vcValue),
    combinations: expected.combinations,
  };
}
