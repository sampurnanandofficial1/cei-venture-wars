import { describe, expect, it } from 'vitest';
import { createGame, reduce, score, DEFAULT_ADVANCED_CONFIG, type GameAction, type GameState } from '../../src/engine';

const config = (overrides: Partial<typeof DEFAULT_ADVANCED_CONFIG.modules> = {}) => ({
  ...DEFAULT_ADVANCED_CONFIG,
  modules: { ...DEFAULT_ADVANCED_CONFIG.modules, ...overrides },
});
const run = (actions: GameAction[], seed = 44, modules: Partial<typeof DEFAULT_ADVANCED_CONFIG.modules> = {}) =>
  actions.reduce(reduce, createGame(seed, 'Advanced fixture', 'advanced-fixture', config(modules)));
const burn = (): GameAction[] => [{ type: 'OPEN_SHARK_PHASE' }, { type: 'RESOLVE_BURN' }];
const next = (): GameAction[] => [{ type: 'NEXT_ROUND' }];
const equity = (venture: 'PulseNode'|'VoltMind'|'LeafPak', corporate: 'Aryavarta'|'Nexus', tokens: number, stake: number, disclosure: 'Full'|'Selective', seat: 'none'|'observer'|'board' = 'none', liaison = false): GameAction => ({
  type:'SIGN_EQUITY', venture, corporate, tokens, stake, disclosure, boardSeat:seat==='board', governanceSeat:seat, liaison, exclusivity:false, allowBoardBlock:true,
});

function f1Actions(seat: 'none'|'observer'|'board' = 'board', liaison = false): GameAction[] {
  return [
    {type:'SET_EVENT',event:'Court backs patent holders'},
    {type:'SIGN_VC',venture:'PulseNode'},
    ...burn(), ...next(),
    {type:'SET_EVENT',event:'Board shake-up'},
    equity('PulseNode','Aryavarta',3,20,'Full',seat,liaison),
    ...burn(), ...next(),
    {type:'SET_EVENT',event:'Funding winter'},
    equity('PulseNode','Nexus',3,15,'Selective'),
    ...burn(),
  ];
}

describe('Phase 4 acceptance fixtures', () => {
  it('A1: F1 with Module A earns one Round 3 Trusted relational rent', () => {
    const state = run(f1Actions(), 501);
    const result = score(state);
    expect(state.ventures.PulseNode.tech).toBe(11);
    expect(result.ventures.PulseNode).toMatchObject({value:44,founderScore:25.2});
    expect(result.corporates.Aryavarta.total).toBe(20.8);
    expect(result.corporates.Nexus.total).toBe(11.6);
    expect(result.vcValue).toBe(4.4);
  });

  it('A2: F2 copy attempt prevents Module A trust and leaves Classic fixture scores unchanged', () => {
    const actions: GameAction[] = [
      {type:'SET_EVENT',event:'Court backs patent holders'},
      {type:'SIGN_VC',venture:'PulseNode'},
      ...burn(), ...next(),
      {type:'SET_EVENT',event:'Board shake-up'},
      equity('PulseNode','Aryavarta',3,20,'Full','board'),
      {type:'OPEN_SHARK_PHASE'},
      {type:'RECORD_COPY_SLIP',corporate:'Aryavarta',venture:'PulseNode'},
      {type:'RESOLVE_COPY',attemptIndex:0,roll:2},
      {type:'RESOLVE_BURN'}, ...next(),
      {type:'SET_EVENT',event:'Funding winter'},
      equity('PulseNode','Nexus',3,15,'Selective'),
      ...burn(),
    ];
    const result=score(run(actions,502));
    expect(result.ventures.PulseNode.founderScore).toBe(10.9);
    expect(result.corporates.Aryavarta.total).toBe(19.6);
    expect(result.corporates.Nexus.total).toBe(7.7);
  });

  it('A3: Round 3 copy forfeits relational points but preserves Tech already earned', () => {
    const actions: GameAction[] = [
      {type:'SET_EVENT',event:'Funding winter'},
      {type:'SIGN_VC',venture:'VoltMind'},
      equity('VoltMind','Aryavarta',3,20,'Full'),
      ...burn(), ...next(),
      {type:'SET_EVENT',event:'Hot market'},
      ...burn(), ...next(),
      {type:'SET_EVENT',event:'Demand boom'},
      {type:'OPEN_SHARK_PHASE'},
      {type:'RECORD_COPY_SLIP',corporate:'Aryavarta',venture:'VoltMind'},
      {type:'RESOLVE_COPY',attemptIndex:0,roll:4},
      {type:'RESOLVE_BURN'},
    ];
    const state=run(actions,503);
    const result=score(state);
    expect(state.ventures.VoltMind.tech).toBe(9);
    expect(result.ventures.VoltMind.value).toBe(18);
    expect(result.ventures.VoltMind.founderScore).toBe(12.6);
    expect(result.corporates.Aryavarta.total).toBe(12.6);
    expect(state.corporates.Aryavarta.relationalPoints).toBe(0);
  });

  it('B1: LeafPak VC, generic Manufacturing contract and Distribution Agreement meet both needs without shortfall', () => {
    const actions: GameAction[] = [
      {type:'SET_EVENT',event:'Court backs patent holders'},
      {type:'SIGN_VC',venture:'LeafPak'},
      {type:'BUY_SUPPLY_CONTRACT',venture:'LeafPak',need:'Manufacturing'},
      {type:'SIGN_DISTRIBUTION',venture:'LeafPak'},
      ...burn(), ...next(),
      {type:'SET_EVENT',event:'Hot market'},
      {type:'SIGN_VC',venture:'LeafPak'},
      ...burn(), ...next(),
      {type:'SET_EVENT',event:'Court backs patent holders'},
      {type:'SIGN_VC',venture:'LeafPak'},
      ...burn(),
    ];
    const state=run(actions,504);
    const result=score(state);
    expect(state.ventures.LeafPak.shortfalls).toHaveLength(0);
    expect(state.ventures.LeafPak.tokens).toBe(0);
    expect(result.ventures.LeafPak).toMatchObject({multiplier:3,value:24,founderScore:16.8});
    expect(result.corporates.Nexus.total).toBe(10.4);
    expect(result.vcValue).toBe(7.2);
  });

  it('B2: specialized VoltMind Manufacturing contract is rejected with the specified reason', () => {
    const state=reduce(createGame(505,'B2','B2',config()),{type:'SET_EVENT',event:'Funding winter'});
    expect(()=>reduce(state,{type:'BUY_SUPPLY_CONTRACT',venture:'VoltMind',need:'Manufacturing'}))
      .toThrow("VoltMind Manufacturing is a specialized need and cannot be met by an Open Market contract. Only equity from the corporate owning the specialized asset can meet this need.");
  });

  it('C1: observer seat and liaison deliver the Module C fixture without a Round 3 board block', () => {
    const state=run(f1Actions('observer',true),506,{relationalRents:false,complementaryAssets:false,governanceRights:true});
    const result=score(state);
    expect(state.ventures.PulseNode.equityTies.Aryavarta?.governanceSeat).toBe('observer');
    expect(state.ventures.PulseNode.tokens).toBe(2);
    expect(result.ventures.PulseNode.founderScore).toBe(24);
    expect(result.corporates.Aryavarta.total).toBe(20);
    expect(result.corporates.Nexus.total).toBe(11);
  });
});
