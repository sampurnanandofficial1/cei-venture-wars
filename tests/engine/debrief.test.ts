import { describe, expect, it } from 'vitest';
import { analyzeSession, createGame, reduce, type GameAction } from '../../src/engine';

describe('session debrief analysis', () => {
  it('summarises the actual game state without mutating it', () => {
    const state = createGame(44, 'Debrief table');
    const before = JSON.stringify(state);
    const result = analyzeSession(state);
    expect(result.tableName).toBe('Debrief table');
    expect(result.ventureStories).toHaveLength(4);
    expect(result.corporateEfficiency).toHaveLength(2);
    expect(result.ecosystemValue).toBeGreaterThan(0);
    expect(result.shortfallCount).toBe(0);
    expect(JSON.stringify(state)).toBe(before);
  });

  it('includes signed deals, copy attempts and burn shortfalls in the relevant venture story', () => {
    const actions: GameAction[] = [
      { type: 'SET_EVENT', event: 'Court backs patent holders' },
      { type: 'SIGN_VC', venture: 'PulseNode' },
      { type: 'OPEN_SHARK_PHASE' },
      { type: 'RESOLVE_BURN' },
      { type: 'NEXT_ROUND' },
      { type: 'SET_EVENT', event: 'Board shake-up' },
      { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 3, stake: 20, disclosure: 'Full', boardSeat: true, exclusivity: false },
      { type: 'OPEN_SHARK_PHASE' },
      { type: 'RECORD_COPY_SLIP', corporate: 'Aryavarta', venture: 'PulseNode' },
      { type: 'RESOLVE_COPY', attemptIndex: 0, roll: 2 },
    ];
    const state = actions.reduce(reduce, createGame(44, 'F2 debrief'));
    const pulse = analyzeSession(state).ventureStories.find((story) => story.venture === 'PulseNode')!;
    expect(pulse.deals).toHaveLength(2);
    expect(pulse.copyAttempts).toMatchObject([{ threshold: 3, roll: 2, success: true }]);
    expect(pulse.tech).toBe(6);
    expect(pulse.founderOwnership).toBe(70);
  });
});
