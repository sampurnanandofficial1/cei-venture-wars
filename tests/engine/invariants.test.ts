import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { createGame, reduce, replay, score, undo, type GameAction } from '../../src/engine';
const ventureIds = ['VoltMind','LeafPak','FasalEye','PulseNode'] as const;
describe('engine invariants and determinism', () => {
  it('replays a log exactly and undo removes only the final action', () => {
    const actions: GameAction[] = [ {type:'SET_EVENT',event:'Funding winter'}, {type:'SIGN_VC',venture:'VoltMind'}, {type:'OPEN_SHARK_PHASE'}, {type:'RESOLVE_BURN'} ];
    const state = actions.reduce(reduce, createGame(987));
    expect(replay(987, state.log)).toEqual(state);
    expect(undo(state)).toEqual(replay(987, actions.slice(0,-1)));
  });
  it('uses deterministic event order for the same seed', () => {
    expect(createGame(123).eventDeck).toEqual(createGame(123).eventDeck);
    expect(createGame(123).eventDeck).toHaveLength(6);
  });
  it('maintains token conservation apart from venture burn and the VC desk', () => {
    fc.assert(fc.property(fc.integer({min:0,max:0xffffffff}), seed => {
      const s = createGame(seed);
      const total = Object.values(s.ventures).reduce((n,v)=>n+v.tokens,0)+Object.values(s.corporates).reduce((n,c)=>n+c.tokens,0)+s.vcTokens;
      expect(total).toBe(2*4+8*2+18); return true;
    }), {numRuns:100});
  });
  it('keeps all initial Tech values nonnegative and founders at 100%', () => {
    fc.assert(fc.property(fc.integer(), seed => {
      const s = createGame(seed);
      for (const id of ventureIds) { expect(s.ventures[id].tech).toBeGreaterThanOrEqual(0); expect(s.ventures[id].founderOwnership).toBe(100); } return true;
    }), {numRuns:100});
  });
  it('rejects an out-of-range die roll and preserves state', () => {
    const s = [{type:'SET_EVENT',event:'Funding winter'},{type:'SIGN_EQUITY',venture:'PulseNode',corporate:'Aryavarta',tokens:3,stake:20,disclosure:'Full',boardSeat:false,exclusivity:false},{type:'OPEN_SHARK_PHASE'},{type:'RECORD_COPY_SLIP',corporate:'Aryavarta',venture:'PulseNode'}] as GameAction[];
    const state = s.reduce(reduce,createGame(5));
    expect(()=>reduce(state,{type:'RESOLVE_COPY',attemptIndex:0,roll:7})).toThrow(/die roll must be from 1 to 6/);
    expect(state.copyAttempts[0]?.resolved).toBe(false);
  });
  it('score is stable across repeated calculation', () => {
    const state = createGame(42);
    expect(score(state)).toEqual(score(state));
  });
});
