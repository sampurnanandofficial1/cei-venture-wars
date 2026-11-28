import { describe, expect, it } from 'vitest';
import { analyzeLuck, createGame, reduce, type GameAction } from '../../src/engine';

function run(actions: GameAction[], seed = 44) {
  return actions.reduce(reduce, createGame(seed, 'Luck fixture'));
}
const endRound: GameAction[] = [{type:'OPEN_SHARK_PHASE'},{type:'RESOLVE_BURN'}];
const nextRound: GameAction[] = [{type:'NEXT_ROUND'}];

function f2(copyRoll: number): GameAction[] {
  return [
    {type:'SET_EVENT',event:'Court backs patent holders'},
    {type:'SIGN_VC',venture:'PulseNode'},
    ...endRound, ...nextRound,
    {type:'SET_EVENT',event:'Board shake-up'},
    {type:'SIGN_EQUITY',venture:'PulseNode',corporate:'Aryavarta',tokens:3,stake:20,disclosure:'Full',boardSeat:true,exclusivity:false,allowBoardBlock:true},
    {type:'OPEN_SHARK_PHASE'},
    {type:'RECORD_COPY_SLIP',corporate:'Aryavarta',venture:'PulseNode'},
    {type:'RESOLVE_COPY',attemptIndex:0,roll:copyRoll},
    {type:'RESOLVE_BURN'}, ...nextRound,
    {type:'SET_EVENT',event:'Funding winter'},
    {type:'SIGN_EQUITY',venture:'PulseNode',corporate:'Nexus',tokens:3,stake:15,disclosure:'Selective',boardSeat:false,exclusivity:false,allowBoardBlock:true},
    ...endRound,
  ];
}

describe('D1/D2 luck decomposition', () => {
  it('D1: expected copy outcomes reproduce F2 expected values and zero event effect', () => {
    const analysis=analyzeLuck(run(f2(2),601));
    expect(analysis.ventures.PulseNode).toEqual({actual:10.9,expected:14.2,baseline:14.2,eventEffect:0,diceEffect:-3.3});
    expect(analysis.corporates.Aryavarta).toEqual({actual:19.6,expected:16.8,baseline:16.8,eventEffect:0,diceEffect:2.8});
    expect(analysis.corporates.Nexus).toEqual({actual:7.7,expected:8.6,baseline:8.6,eventEffect:0,diceEffect:-0.9});
  });

  it('D2: Demand boom contribution is isolated from the neutral-event design baseline', () => {
    const actions=f2(2).filter(action=>action.type!=='RECORD_COPY_SLIP'&&action.type!=='RESOLVE_COPY');
    // F1 has no copy attempt and uses Demand boom in Round 3.
    const r3=actions.findIndex(action=>action.type==='SET_EVENT'&&action.event==='Funding winter');
    actions[r3]={type:'SET_EVENT',event:'Demand boom'};
    const analysis=analyzeLuck(run(actions,602));
    expect(analysis.ventures.PulseNode).toMatchObject({actual:27.4,baseline:23,eventEffect:4.4,diceEffect:0});
    expect(analysis.corporates.Aryavarta).toMatchObject({actual:20.6,baseline:19,eventEffect:1.6,diceEffect:0});
    expect(analysis.corporates.Nexus).toMatchObject({actual:12.2,baseline:11,eventEffect:1.2,diceEffect:0});
  });
});
