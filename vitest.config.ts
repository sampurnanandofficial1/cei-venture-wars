import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { environment: 'node', coverage: { provider: 'v8', include: ['src/engine/**/*.ts'], reporter: ['text', 'lcov'], thresholds: { lines: 95 } } } });
