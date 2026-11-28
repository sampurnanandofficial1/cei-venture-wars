import { describe, expect, it } from 'vitest';
import {
  canBuySupplyContract, canUpgradeSeat, contractTokensRemoved, governanceLearningPerRound,
  isTrustedTieInRound, needSpecificity, needMet, multiplier, relationalRentForTie, specializedNeedOwner, DEFAULT_ADVANCED_CONFIG,
  type GameAction, type GameState, createGame, reduce, score, copyThreshold, VENTURES, undo,
} from '../../src/engine';

function play(actions: GameAction[]): GameState {
  return actions.reduce(reduce, createGame(71));
}

describe('Advanced mode rule primitives', () => {
  it('classifies generic and specialized needs exactly', () => {
    expect(needSpecificity('VoltMind', 'Manufacturing')).toBe('specialized');
    expect(needSpecificity('PulseNode', 'Manufacturing')).toBe('specialized');
    expect(needSpecificity('LeafPak', 'Manufacturing')).toBe('generic');
    expect(needSpecificity('LeafPak', 'Marketing')).toBe('generic');
    expect(needSpecificity('FasalEye', 'Marketing')).toBe('generic');
    expect(needSpecificity('PulseNode', 'Marketing')).toBe('generic');
    expect(canBuySupplyContract('VoltMind', 'Manufacturing')).toBe(false);
    expect(canBuySupplyContract('PulseNode', 'Marketing')).toBe(true);
    expect(specializedNeedOwner('PulseNode', 'Manufacturing')).toBe('Aryavarta');
    expect(specializedNeedOwner('LeafPak', 'Marketing')).toBeNull();
  });

  it('requires two consecutive Full rounds before a relational rent is earned', () => {
    const state = play([
      { type: 'SET_EVENT', event: 'Funding winter' },
      { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 2, stake: 10, disclosure: 'Full', boardSeat: false, exclusivity: false },
      { type: 'OPEN_SHARK_PHASE' },
      { type: 'RESOLVE_BURN' },
      { type: 'NEXT_ROUND' },
      { type: 'SET_EVENT', event: 'Hot market' },
    ]);
    expect(isTrustedTieInRound(state, 'PulseNode', 'Aryavarta', 2)).toBe(true);
    expect(relationalRentForTie(state, 'PulseNode', 'Aryavarta', 2)).toEqual({
      ventureTechByTie: 1, corporatePointsByTie: 1, forfeited: false,
    });
  });

  it('retains previously earned venture Tech but forfeits all relational points after betrayal', () => {
    const beforeCopy = play([
      { type: 'SET_EVENT', event: 'Funding winter' },
      { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 2, stake: 10, disclosure: 'Full', boardSeat: false, exclusivity: false },
      { type: 'OPEN_SHARK_PHASE' },
      { type: 'RESOLVE_BURN' },
      { type: 'NEXT_ROUND' },
      { type: 'SET_EVENT', event: 'Hot market' },
      { type: 'OPEN_SHARK_PHASE' },
      { type: 'RESOLVE_BURN' },
      { type: 'NEXT_ROUND' },
      { type: 'SET_EVENT', event: 'Demand boom' },
      { type: 'OPEN_SHARK_PHASE' },
      { type: 'RECORD_COPY_SLIP', corporate: 'Aryavarta', venture: 'PulseNode' },
      { type: 'RESOLVE_COPY', attemptIndex: 0, roll: 6 },
    ]);
    expect(relationalRentForTie(beforeCopy, 'PulseNode', 'Aryavarta', 3)).toEqual({
      ventureTechByTie: 1, corporatePointsByTie: 0, forfeited: true,
    });
    expect(isTrustedTieInRound(beforeCopy, 'PulseNode', 'Aryavarta', 2)).toBe(true);
  });

  it('scores observer and board seats equally for learning, but only board remains a blocking tier', () => {
    expect(governanceLearningPerRound('Strategic', 'Full', { seat: 'observer', liaison: true })).toBe(4);
    expect(governanceLearningPerRound('Strategic', 'Full', { seat: 'board', liaison: true })).toBe(4);
    expect(governanceLearningPerRound('Strategic', 'Selective', { seat: 'none', liaison: false })).toBe(1);
    expect(governanceLearningPerRound('Financial', 'Full', { seat: 'board', liaison: true })).toBe(0);
    expect(canUpgradeSeat('none', 'observer')).toBe(true);
    expect(canUpgradeSeat('observer', 'board')).toBe(true);
    expect(canUpgradeSeat('board', 'observer')).toBe(false);
  });

  it('removes two tokens from circulation per generic supply contract', () => {
    expect(contractTokensRemoved([
      { venture: 'LeafPak', need: 'Manufacturing', tokensPaid: 2, signedRound: 1 },
      { venture: 'FasalEye', need: 'Marketing', tokensPaid: 2, signedRound: 2 },
    ])).toBe(4);
  });
});


describe('Advanced Open Market integration', () => {
  it('charges two venture tokens and permanently fulfils one generic need', () => {
    const config = { ...DEFAULT_ADVANCED_CONFIG, modules: { ...DEFAULT_ADVANCED_CONFIG.modules } };
    const initial = createGame(91, 'Contract test', 'contract-test', config);
    const negotiating = reduce(initial, { type: 'SET_EVENT', event: 'Funding winter' });
    const funded = reduce(negotiating, { type: 'SIGN_VC', venture: 'LeafPak' });
    const contracted = reduce(funded, { type: 'BUY_SUPPLY_CONTRACT', venture: 'LeafPak', need: 'Manufacturing' });
    expect(contracted.ventures.LeafPak.tokens).toBe(funded.ventures.LeafPak.tokens - 2);
    expect(needMet(contracted, 'LeafPak', 'Manufacturing')).toBe(true);
    expect(multiplier(contracted, 'LeafPak')).toBe(2);
    expect(contracted.supplyContracts).toHaveLength(1);
    expect(() => reduce(contracted, { type: 'BUY_SUPPLY_CONTRACT', venture: 'LeafPak', need: 'Manufacturing' })).toThrow(/already has/i);
  });

  it('refuses an Open Market contract for a specialized manufacturing need', () => {
    const initial = createGame(92, 'Specialized test', 'specialized-test', DEFAULT_ADVANCED_CONFIG);
    const negotiating = reduce(initial, { type: 'SET_EVENT', event: 'Funding winter' });
    expect(() => reduce(negotiating, { type: 'BUY_SUPPLY_CONTRACT', venture: 'VoltMind', need: 'Manufacturing' }))
      .toThrow(/specialized need/i);
  });
});


describe('Advanced relational-rent reducer integration', () => {
  it('adds Tech and relational points after consecutive Full rounds', () => {
    const config = { ...DEFAULT_ADVANCED_CONFIG, modules: { ...DEFAULT_ADVANCED_CONFIG.modules } };
    let state = createGame(101, 'Trust test', 'trust-test', config);
    const actions: GameAction[] = [
      { type: 'SET_EVENT', event: 'Funding winter' },
      { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 3, stake: 10, disclosure: 'Full', boardSeat: false, exclusivity: false },
      { type: 'OPEN_SHARK_PHASE' }, { type: 'RESOLVE_BURN' }, { type: 'NEXT_ROUND' },
      { type: 'SET_EVENT', event: 'Hot market' }, { type: 'SIGN_VC', venture: 'PulseNode' },
      { type: 'OPEN_SHARK_PHASE' }, { type: 'RESOLVE_BURN' },
    ];
    state = actions.reduce(reduce, state);
    expect(state.ventures.PulseNode.tech).toBe(11);
    expect(state.corporates.Aryavarta.relationalPoints).toBe(1);
    expect((score(state)).corporates.Aryavarta.relational).toBe(1);
  });

  it('forfeits accumulated relational points on a later copy attempt without reversing Tech', () => {
    const config = { ...DEFAULT_ADVANCED_CONFIG, modules: { ...DEFAULT_ADVANCED_CONFIG.modules } };
    let state = createGame(102, 'Betrayal test', 'betrayal-test', config);
    const actions: GameAction[] = [
      { type: 'SET_EVENT', event: 'Funding winter' },
      { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 3, stake: 10, disclosure: 'Full', boardSeat: false, exclusivity: false },
      { type: 'OPEN_SHARK_PHASE' }, { type: 'RESOLVE_BURN' }, { type: 'NEXT_ROUND' },
      { type: 'SET_EVENT', event: 'Hot market' }, { type: 'SIGN_VC', venture: 'PulseNode' },
      { type: 'OPEN_SHARK_PHASE' }, { type: 'RESOLVE_BURN' }, { type: 'NEXT_ROUND' },
      { type: 'SET_EVENT', event: 'Demand boom' },
      { type: 'OPEN_SHARK_PHASE' },
      { type: 'RECORD_COPY_SLIP', corporate: 'Aryavarta', venture: 'PulseNode' },
      { type: 'RESOLVE_COPY', attemptIndex: 0, roll: 6 },
    ];
    state = actions.reduce(reduce, state);
    expect(state.ventures.PulseNode.tech).toBe(11);
    expect(state.corporates.Aryavarta.relationalPoints).toBe(0);
  });
});


describe('Advanced governance reducer integration', () => {
  it('transfers one liaison token and awards Strategic learning for an observer seat', () => {
    let state = createGame(111, 'Governance test', 'governance-test', DEFAULT_ADVANCED_CONFIG);
    state = reduce(state, { type: 'SET_EVENT', event: 'Funding winter' });
    const corporateBefore = state.corporates.Aryavarta.tokens;
    const ventureBefore = state.ventures.PulseNode.tokens;
    state = reduce(state, { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 2, stake: 10, disclosure: 'Full', boardSeat: false, governanceSeat: 'observer', liaison: true, exclusivity: false });
    expect(state.corporates.Aryavarta.tokens).toBe(corporateBefore - 3);
    expect(state.ventures.PulseNode.tokens).toBe(ventureBefore + 3);
    expect(state.ventures.PulseNode.equityTies.Aryavarta?.governanceSeat).toBe('observer');
    state = reduce(state, { type: 'OPEN_SHARK_PHASE' });
    state = reduce(state, { type: 'RESOLVE_BURN' });
    expect(state.corporates.Aryavarta.learningPoints).toBe(4);
  });

  it('allows observer-to-board upgrade but rejects downgrade and does not charge liaison twice', () => {
    let state = createGame(112, 'Governance upgrade', 'governance-upgrade', DEFAULT_ADVANCED_CONFIG);
    state = reduce(state, { type: 'SET_EVENT', event: 'Funding winter' });
    state = reduce(state, { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 2, stake: 10, disclosure: 'Full', boardSeat: false, governanceSeat: 'observer', liaison: true, exclusivity: false });
    state = reduce(state, { type: 'OPEN_SHARK_PHASE' });
    state = reduce(state, { type: 'RESOLVE_BURN' });
    state = reduce(state, { type: 'NEXT_ROUND' });
    state = reduce(state, { type: 'SET_EVENT', event: 'Hot market' });
    const before = state.corporates.Aryavarta.tokens;
    state = reduce(state, { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 1, stake: 5, disclosure: 'Full', boardSeat: true, governanceSeat: 'board', liaison: true, exclusivity: false });
    expect(state.corporates.Aryavarta.tokens).toBe(before - 1);
    expect(state.ventures.PulseNode.equityTies.Aryavarta?.governanceSeat).toBe('board');
    expect(() => reduce(state, { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 0, stake: 5, disclosure: 'Full', boardSeat: false, governanceSeat: 'observer', liaison: false, exclusivity: false }))
      .toThrow(/cannot be downgraded/i);
  });
});


describe('Advanced event integration', () => {
  it('includes the three Advanced cards only in Advanced sessions', () => {
    const classic = createGame(121);
    const advanced = createGame(121, 'Advanced events', 'advanced-events', DEFAULT_ADVANCED_CONFIG);
    expect(classic.eventDeck).toHaveLength(6);
    expect(advanced.eventDeck).toHaveLength(9);
    expect(advanced.eventDeck).toEqual(expect.arrayContaining(['Patent office backlog', 'Internal politics at HQ', 'Design standard emerges']));
  });

  it('removes the patent penalty during Patent Office Backlog', () => {
    const advanced = createGame(122, 'Patent backlog', 'patent-backlog', DEFAULT_ADVANCED_CONFIG);
    const state = reduce(advanced, { type: 'SET_EVENT', event: 'Patent office backlog' });
    expect(copyThreshold(state, 'LeafPak')).toBe(5);
  });

  it('limits each corporate to one equity term sheet during Internal Politics', () => {
    let state = createGame(123, 'HQ politics', 'hq-politics', DEFAULT_ADVANCED_CONFIG);
    state = reduce(state, { type: 'SET_EVENT', event: 'Internal politics at HQ' });
    state = reduce(state, { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 2, stake: 10, disclosure: 'Full', boardSeat: false, exclusivity: false });
    expect(() => reduce(state, { type: 'SIGN_EQUITY', venture: 'LeafPak', corporate: 'Aryavarta', tokens: 1, stake: 5, disclosure: 'Selective', boardSeat: false, exclusivity: false }))
      .toThrow(/one equity term sheet/i);
    expect(() => reduce(state, { type: 'SIGN_DISTRIBUTION', venture: 'LeafPak' })).not.toThrow();
  });

  it('applies Design Standard at end of round based on all needs being met', () => {
    let state = createGame(124, 'Design standard', 'design-standard', DEFAULT_ADVANCED_CONFIG);
    state = reduce(state, { type: 'SET_EVENT', event: 'Design standard emerges' });
    const techBefore = state.ventures.LeafPak.tech;
    state = reduce(state, { type: 'OPEN_SHARK_PHASE' });
    state = reduce(state, { type: 'RESOLVE_BURN' });
    expect(state.ventures.LeafPak.tech).toBe(techBefore - 1);
  });
});


describe('Advanced module isolation', () => {
  it('does not accrue relational rents when Module A is disabled', () => {
    const config = { ...DEFAULT_ADVANCED_CONFIG, modules: { ...DEFAULT_ADVANCED_CONFIG.modules, relationalRents: false } };
    let state = createGame(131, 'Module A off', 'module-a-off', config);
    const actions: GameAction[] = [
      { type: 'SET_EVENT', event: 'Funding winter' },
      { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 2, stake: 10, disclosure: 'Full', boardSeat: false, exclusivity: false },
      { type: 'OPEN_SHARK_PHASE' }, { type: 'RESOLVE_BURN' }, { type: 'NEXT_ROUND' },
      { type: 'SET_EVENT', event: 'Hot market' }, { type: 'OPEN_SHARK_PHASE' }, { type: 'RESOLVE_BURN' },
    ];
    state = actions.reduce(reduce, state);
    expect(state.ventures.PulseNode.tech).toBe(8); // 2 Tech lost to the normal burn shortfall; no relational Tech was added.
    expect(state.corporates.Aryavarta.relationalPoints).toBe(0);
  });

  it('rejects Open Market contracts when Module B is disabled', () => {
    const config = { ...DEFAULT_ADVANCED_CONFIG, modules: { ...DEFAULT_ADVANCED_CONFIG.modules, complementaryAssets: false } };
    let state = createGame(132, 'Module B off', 'module-b-off', config);
    state = reduce(state, { type: 'SET_EVENT', event: 'Funding winter' });
    expect(() => reduce(state, { type: 'BUY_SUPPLY_CONTRACT', venture: 'LeafPak', need: 'Manufacturing' })).toThrow(/not enabled/i);
  });

  it('uses Classic learning calculation when Module C is disabled', () => {
    const config = { ...DEFAULT_ADVANCED_CONFIG, modules: { ...DEFAULT_ADVANCED_CONFIG.modules, governanceRights: false } };
    let state = createGame(133, 'Module C off', 'module-c-off', config);
    state = reduce(state, { type: 'SET_EVENT', event: 'Funding winter' });
    state = reduce(state, { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 2, stake: 10, disclosure: 'Full', boardSeat: false, governanceSeat: 'observer', liaison: false, exclusivity: false });
    state = reduce(state, { type: 'OPEN_SHARK_PHASE' });
    state = reduce(state, { type: 'RESOLVE_BURN' });
    expect(state.corporates.Aryavarta.learningPoints).toBe(2);
  });
});


describe('Advanced token conservation', () => {
  it('accounts for equity, liaison transfers, VC funding, Open Market bank payments and burn', () => {
    const totalTokens = (state: GameState) =>
      Object.values(state.ventures).reduce((sum, v) => sum + v.tokens, 0)
      + Object.values(state.corporates).reduce((sum, c) => sum + c.tokens, 0)
      + state.vcTokens;
    const initialTotal = 4 * 2 + 2 * 8 + 18;
    let state = createGame(801, 'Token audit', 'token-audit', DEFAULT_ADVANCED_CONFIG);
    state = reduce(state, { type: 'SET_EVENT', event: 'Funding winter' });
    state = reduce(state, { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 2, stake: 10, disclosure: 'Full', boardSeat: false, governanceSeat: 'observer', liaison: true, exclusivity: false });
    state = reduce(state, { type: 'SIGN_VC', venture: 'LeafPak' });
    state = reduce(state, { type: 'BUY_SUPPLY_CONTRACT', venture: 'LeafPak', need: 'Manufacturing' });
    const bankContracts = (state.supplyContracts ?? []).reduce((sum, x) => sum + x.tokensPaid, 0);
    expect(totalTokens(state) + bankContracts).toBe(initialTotal);

    const burnPaid = Object.entries(state.ventures).reduce((sum, [id, v]) =>
      sum + Math.min(v.tokens, VENTURES[id as keyof typeof VENTURES].burn), 0);
    state = reduce(state, { type: 'OPEN_SHARK_PHASE' });
    state = reduce(state, { type: 'RESOLVE_BURN' });
    expect(totalTokens(state) + bankContracts + burnPaid).toBe(initialTotal);
  });
});

describe('Advanced undo compatibility', () => {
  it('preserves Advanced mode and module switches when undoing', () => {
    const config = { ...DEFAULT_ADVANCED_CONFIG, modules: { ...DEFAULT_ADVANCED_CONFIG.modules, relationalRents: false } };
    let state = createGame(141, 'Undo Advanced', 'undo-advanced', config);
    state = reduce(state, { type: 'SET_EVENT', event: 'Funding winter' });
    const restored = undo(state);
    expect(restored.mode).toBe('Advanced');
    expect(restored.advancedConfig?.modules.relationalRents).toBe(false);
    expect(restored.log).toHaveLength(0);
  });
});

describe('Advanced event and relational ordering', () => {
  it('resolves Trusted relational rent before the Design Standard end-of-round Tech loss', () => {
    let state=createGame(151,'Ordering','ordering',DEFAULT_ADVANCED_CONFIG);
    state=reduce(state,{type:'SET_EVENT',event:'Funding winter'});
    state=reduce(state,{type:'SIGN_EQUITY',venture:'PulseNode',corporate:'Aryavarta',tokens:2,stake:10,disclosure:'Full',boardSeat:false,exclusivity:false});
    state.ventures.PulseNode.tokens=20;
    state=reduce(state,{type:'OPEN_SHARK_PHASE'});
    state=reduce(state,{type:'RESOLVE_BURN'});
    state=reduce(state,{type:'NEXT_ROUND'});
    state=reduce(state,{type:'SET_EVENT',event:'Hot market'});
    state=reduce(state,{type:'OPEN_SHARK_PHASE'});
    state=reduce(state,{type:'RESOLVE_BURN'});
    state=reduce(state,{type:'NEXT_ROUND'});
    state=reduce(state,{type:'SET_EVENT',event:'Design standard emerges'});
    state.ventures.PulseNode.tech=0;
    state.ventures.PulseNode.tokens=20;
    state=reduce(state,{type:'OPEN_SHARK_PHASE'});
    state=reduce(state,{type:'RESOLVE_BURN'});
    expect(state.ventures.PulseNode.tech).toBe(0);
    expect(state.corporates.Aryavarta.relationalPoints).toBe(2);
  });
});
