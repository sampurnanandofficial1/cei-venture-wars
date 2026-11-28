import { createGame, reduce } from './reducer';
import type { GameAction, GameState } from './types';
import type { AdvancedConfig } from './advanced';
export function replay(seed: number, actions: readonly GameAction[], tableName = 'Table A', sessionId = `sws-${seed}`, advancedConfig?: AdvancedConfig): GameState {
  return actions.reduce((state, action) => reduce(state, action), createGame(seed, tableName, sessionId, advancedConfig));
}
export function undo(state: GameState): GameState {
  return replay(state.seed, state.log.slice(0, -1), state.tableName, state.sessionId, state.advancedConfig);
}
