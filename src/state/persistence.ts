import type { GameAction, GameState } from '../engine/types';
import { replay } from '../engine/replay';
import type { AdvancedConfig } from '../engine/advanced';
const PREFIX = 'sws:session:';
export interface SessionExport { schemaVersion: 1; seed: number; tableName: string; sessionId: string; actions: GameAction[]; advancedConfig?: AdvancedConfig }
export function saveSession(state: GameState, storage: Storage = localStorage): void {
  storage.setItem(`${PREFIX}${state.sessionId}`, JSON.stringify({ schemaVersion: 1, seed: state.seed, tableName: state.tableName, sessionId: state.sessionId, actions: state.log, ...(state.advancedConfig ? { advancedConfig: state.advancedConfig } : {}) } satisfies SessionExport));
}
export function loadSession(sessionId: string, storage: Storage = localStorage): GameState | null {
  const raw = storage.getItem(`${PREFIX}${sessionId}`); if (!raw) return null;
  const data = JSON.parse(raw) as SessionExport;
  if (data.schemaVersion !== 1 || !Array.isArray(data.actions)) throw new Error('Unsupported or corrupt session save.');
  return replay(data.seed, data.actions, data.tableName, data.sessionId, data.advancedConfig);
}
export function exportSession(state: GameState): SessionExport {
  return { schemaVersion: 1, seed: state.seed, tableName: state.tableName, sessionId: state.sessionId, actions: [...state.log], ...(state.advancedConfig ? { advancedConfig: state.advancedConfig } : {}) };
}
export function importSession(json: string): GameState {
  const data = JSON.parse(json) as SessionExport;
  if (data.schemaVersion !== 1 || !Array.isArray(data.actions) || typeof data.seed !== 'number') throw new Error('Invalid session export.');
  return replay(data.seed, data.actions, data.tableName, data.sessionId, data.advancedConfig);
}
export function listSessions(storage: Storage = localStorage): string[] {
  const ids: string[] = []; for (let i = 0; i < storage.length; i += 1) { const key = storage.key(i); if (key?.startsWith(PREFIX)) ids.push(key.slice(PREFIX.length)); } return ids;
}
