import { describe, expect, it } from 'vitest';
import { createGame, reduce, type GameAction, DEFAULT_ADVANCED_CONFIG } from '../../src/engine';
import { exportSession, importSession, saveSession, loadSession } from '../../src/state/persistence';

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() { return values.size; },
    clear() { values.clear(); },
    getItem(key: string) { return values.get(key) ?? null; },
    key(index: number) { return [...values.keys()][index] ?? null; },
    removeItem(key: string) { values.delete(key); },
    setItem(key: string, value: string) { values.set(key, value); },
  };
}

describe('Advanced persistence compatibility', () => {
  it('round-trips Advanced config and replayed supply-contract purchases through export/import', () => {
    let state = createGame(701, 'Advanced persistence', 'advanced-persistence', DEFAULT_ADVANCED_CONFIG);
    const actions: GameAction[] = [
      { type: 'SET_EVENT', event: 'Funding winter' },
      { type: 'SIGN_VC', venture: 'LeafPak' },
      { type: 'BUY_SUPPLY_CONTRACT', venture: 'LeafPak', need: 'Manufacturing' },
    ];
    state = actions.reduce(reduce, state);
    const imported = importSession(JSON.stringify(exportSession(state)));
    expect(imported.mode).toBe('Advanced');
    expect(imported.advancedConfig).toEqual(DEFAULT_ADVANCED_CONFIG);
    expect(imported.supplyContracts).toEqual(state.supplyContracts);
    expect(imported.ventures.LeafPak.tokens).toBe(state.ventures.LeafPak.tokens);
  });

  it('persists Advanced config in local saves and still loads legacy Classic saves', () => {
    const storage = memoryStorage();
    let state = createGame(702, 'Saved Advanced', 'saved-advanced', DEFAULT_ADVANCED_CONFIG);
    state = reduce(state, { type: 'SET_EVENT', event: 'Funding winter' });
    saveSession(state, storage);
    const loaded = loadSession(state.sessionId, storage);
    expect(loaded?.advancedConfig).toEqual(DEFAULT_ADVANCED_CONFIG);
    expect(loaded?.mode).toBe('Advanced');

    const classic = createGame(703, 'Legacy Classic', 'legacy-classic');
    storage.setItem('sws:session:legacy-classic', JSON.stringify({
      schemaVersion: 1, seed: classic.seed, tableName: classic.tableName,
      sessionId: classic.sessionId, actions: [],
    }));
    expect(loadSession('legacy-classic', storage)?.mode).toBe('Classic');
  });
});
