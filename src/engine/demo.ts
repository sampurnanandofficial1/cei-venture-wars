import { createGame, reduce } from './reducer';
import { score } from './score';
import type { GameAction, GameState } from './types';

export const GUIDED_DEMO_SEED = 20261128;

export const GUIDED_DEMO_ACTIONS: readonly GameAction[] = [
  { type: 'SET_EVENT', event: 'Court backs patent holders' },
  { type: 'SIGN_VC', venture: 'PulseNode' },
  { type: 'SIGN_VC', venture: 'VoltMind' },
  { type: 'SIGN_EQUITY', venture: 'VoltMind', corporate: 'Aryavarta', tokens: 2, stake: 10, disclosure: 'Selective', boardSeat: false, exclusivity: false },
  { type: 'SIGN_DISTRIBUTION', venture: 'FasalEye' },
  { type: 'OPEN_SHARK_PHASE' },
  { type: 'RESOLVE_BURN' },
  { type: 'NEXT_ROUND' },
  { type: 'SET_EVENT', event: 'Board shake-up' },
  { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Aryavarta', tokens: 3, stake: 20, disclosure: 'Full', boardSeat: true, exclusivity: false },
  { type: 'OPEN_SHARK_PHASE' },
  { type: 'RECORD_COPY_SLIP', corporate: 'Aryavarta', venture: 'PulseNode' },
  { type: 'RESOLVE_COPY', attemptIndex: 0, roll: 2 },
  { type: 'RESOLVE_BURN' },
  { type: 'NEXT_ROUND' },
  { type: 'SET_EVENT', event: 'Funding winter' },
  { type: 'SIGN_EQUITY', venture: 'PulseNode', corporate: 'Nexus', tokens: 3, stake: 15, disclosure: 'Selective', boardSeat: false, exclusivity: false, allowBoardBlock: true },
  { type: 'OPEN_SHARK_PHASE' },
  { type: 'RESOLVE_BURN' },
];

export const GUIDED_DEMO_CAPTIONS: readonly string[] = [
  'Round 1 · Court backs patent holders. Independent VC capital joins PulseNode.',
  'VoltMind takes VC funding before a Selective manufacturing tie with Aryavarta.',
  'FasalEye secures distribution without giving up equity.',
  'LeafPak has no new funding; its runway is tested at burn.',
  'Round 2 · Board shake-up reveals both corporate objectives.',
  'Aryavarta signs PulseNode for 3 tokens, 20%, Full disclosure and a board seat.',
  'The copy threshold is 3. The Round 2 die roll is 2: the copy succeeds.',
  'Round 3 · Funding winter. Nexus signs PulseNode for 3 tokens and 15%.',
  'Debrief · The F2 PulseNode founder score is 10.9.',
];

export function guidedDemoState(step = GUIDED_DEMO_ACTIONS.length): GameState {
  const bounded = Math.max(0, Math.min(step, GUIDED_DEMO_ACTIONS.length));
  return GUIDED_DEMO_ACTIONS.slice(0, bounded).reduce(
    (state, action) => reduce(state, action),
    createGame(GUIDED_DEMO_SEED, 'Guided demo'),
  );
}

export function guidedDemoResult() {
  const state = guidedDemoState();
  return { state, scores: score(state), pulseNodeFounderScore: score(state).ventures.PulseNode.founderScore };
}
