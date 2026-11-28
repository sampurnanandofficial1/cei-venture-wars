import { describe, expect, it } from 'vitest';
import { guidedDemoResult, guidedDemoState, GUIDED_DEMO_ACTIONS } from '../../src/engine';

describe('guided demo', () => {
  it('replays the full three-round teaching script and reaches the F2 PulseNode score', () => {
    const { state, scores, pulseNodeFounderScore } = guidedDemoResult();
    expect(state.round).toBe(3);
    expect(state.currentEvent).toBe('Funding winter');
    expect(state.copyAttempts).toMatchObject([{ corporate: 'Aryavarta', venture: 'PulseNode', round: 2, threshold: 3, roll: 2, success: true }]);
    expect(state.ventures.LeafPak.shortfalls.length).toBeGreaterThan(0);
    expect(state.ventures.FasalEye.distributionAgreement).toBe(true);
    expect(state.ventures.VoltMind.vcStake).toBe(10);
    expect(state.ventures.VoltMind.equityTies.Aryavarta?.disclosure).toBe('Selective');
    expect(pulseNodeFounderScore).toBe(10.9);
    expect(scores.corporates.Aryavarta.total).toBe(19.6);
    expect(scores.corporates.Nexus.total).toBe(7.7);
  });

  it('can reconstruct each intermediate step deterministically', () => {
    expect(guidedDemoState(0).log).toHaveLength(0);
    expect(guidedDemoState(GUIDED_DEMO_ACTIONS.length).log).toEqual([...GUIDED_DEMO_ACTIONS]);
    expect(guidedDemoState(8).round).toBe(2);
  });
});
