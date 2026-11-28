export interface RandomResult { value: number; state: number }
export function nextRandom(state: number): RandomResult {
  let t = (state + 0x6D2B79F5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, state: (state + 0x6D2B79F5) >>> 0 };
}
export function randomInt(state: number, min: number, max: number): RandomResult {
  const r = nextRandom(state);
  return { value: min + Math.floor(r.value * (max - min + 1)), state: r.state };
}
export function shuffle<T>(items: readonly T[], seed: number): { items: T[]; state: number } {
  const result = [...items];
  let state = seed >>> 0;
  for (let i = result.length - 1; i > 0; i -= 1) {
    const r = randomInt(state, 0, i);
    state = r.state;
    [result[i]!, result[r.value]!] = [result[r.value]!, result[i]!];
  }
  return { items: result, state };
}
