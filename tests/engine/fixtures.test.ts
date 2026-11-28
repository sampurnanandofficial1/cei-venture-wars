import { describe, expect, it } from 'vitest';
import { createGame, reduce, score, type GameAction, type GameState } from '../../src/engine';
function run(actions: GameAction[], seed = 44): GameState { return actions.reduce(reduce, createGame(seed)); }
const begin = (name: string): GameAction[] => [{ type: 'SET_EVENT', event: name as never }];
const signVC = (venture: 'PulseNode'|'VoltMind'|'LeafPak'|'FasalEye'): GameAction => ({ type: 'SIGN_VC', venture });
const equity = (venture: 'PulseNode'|'VoltMind'|'LeafPak'|'FasalEye', corporate: 'Aryavarta'|'Nexus', tokens: number, stake: number, disclosure: 'Full'|'Selective', boardSeat = false, allowBoardBlock = true): GameAction => ({ type: 'SIGN_EQUITY', venture, corporate, tokens, stake, disclosure, boardSeat, exclusivity: false, allowBoardBlock });
const finishRound = (): GameAction[] => [{ type: 'OPEN_SHARK_PHASE' }, { type: 'RESOLVE_BURN' }];
const next = (): GameAction[] => [{ type: 'NEXT_ROUND' }];
const finishGame = (): GameAction[] => [{ type: 'OPEN_SHARK_PHASE' }, { type: 'RESOLVE_BURN' }];
function baseMoves(copy?: number): GameAction[] {
  return [
    ...begin('Court backs patent holders'), signVC('PulseNode'), ...finishRound(), ...next(),
    ...begin('Board shake-up'), equity('PulseNode','Aryavarta',3,20,'Full',true),
    ...(copy === undefined ? [] : [{ type: 'OPEN_SHARK_PHASE' } as GameAction, { type: 'RECORD_COPY_SLIP', corporate:'Aryavarta', venture:'PulseNode' } as GameAction, { type:'RESOLVE_COPY', attemptIndex:0, roll:copy } as GameAction]),
    ...(copy === undefined ? finishRound() : [{ type:'RESOLVE_BURN' } as GameAction]), ...next(),
    ...begin('Funding winter'), equity('PulseNode','Nexus',3,15,'Selective',false,true),
    ...finishGame(),
  ];
}
describe('Classic worked examples', () => {
  it('F1: base moves', () => {
    const s = run(baseMoves()); const r = score(s);
    expect(r.ventures.PulseNode).toMatchObject({ tech:10, multiplier:4, value:40, founderOwnership:55, founderScore:23 });
    expect(r.corporates.Aryavarta.total).toBe(19);
    expect(r.corporates.Nexus.total).toBe(11);
    expect(r.vcValue).toBe(4);
  });
  it('F2: successful Round 2 copy preserves Full learning for that round', () => {
    const s = run(baseMoves(2)); const r = score(s);
    expect(r.ventures.PulseNode).toMatchObject({ tech:6, multiplier:3, value:18, founderScore:10.9 });
    expect(r.corporates.Aryavarta.total).toBe(19.6);
    expect(r.corporates.Aryavarta.learning).toBe(5);
    expect(r.corporates.Nexus.total).toBe(7.7);
    expect(r.vcValue).toBe(1.8);
  });
  it('F3: failed copy costs two points but leaves Tech intact', () => {
    const s = run(baseMoves(5)); const r = score(s);
    expect(r.ventures.PulseNode).toMatchObject({ tech:10, multiplier:3, value:30, founderScore:17.5 });
    expect(r.corporates.Aryavarta.total).toBe(14);
    expect(r.corporates.Nexus.total).toBe(9.5);
  });
  it('F4: Distribution Agreement meets Marketing and raises multiplier', () => {
    const actions: GameAction[] = [ ...begin('Funding winter'), { type:'SIGN_DISTRIBUTION', venture:'FasalEye' }, ...finishRound(), ...next(), ...begin('Hot market'), ...finishRound(), ...next(), ...begin('Funding winter'), ...finishRound() ];
    const r = score(run(actions));
    expect(r.ventures.FasalEye).toMatchObject({ tech:6, multiplier:2, value:12, founderScore:12 });
    expect(r.corporates.Nexus.revenueShare).toBe(1.2);
  });
  it('F5: learning follows each round disclosure history', () => {
    const actions: GameAction[] = [ ...begin('Funding winter'), equity('VoltMind','Aryavarta',2,10,'Selective'), ...finishRound(), ...next(), ...begin('Hot market'), equity('VoltMind','Aryavarta',2,10,'Full'), ...finishRound(), ...next(), ...begin('Demand boom'), ...finishRound() ];
    expect(score(run(actions)).corporates.Aryavarta.learning).toBe(5);
  });
  it('F6: VC desk refuses a second deal for the same venture in one round', () => {
    const s = run([...begin('Funding winter'), signVC('VoltMind')]);
    expect(() => reduce(s, signVC('VoltMind'))).toThrow(/already taken a VC deal this round/);
  });
  it('F7: board-seat holder may allow or block the other corporate deal', () => {
    const s = run([...begin('Funding winter'), equity('PulseNode','Aryavarta',3,20,'Full',true), ...finishRound(), ...next(), ...begin('Hot market')]);
    const blocked = reduce(s, equity('PulseNode','Nexus',3,15,'Selective',false,false));
    expect(blocked.deals.at(-1)?.blocked).toBe(true);
    expect(blocked.ventures.PulseNode.equityTies.Nexus).toBeUndefined();
    const allowed = reduce(s, equity('PulseNode','Nexus',3,15,'Selective',false,true));
    expect(allowed.ventures.PulseNode.equityTies.Nexus).toBeDefined();
  });
});
