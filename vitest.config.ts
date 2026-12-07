import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Tests for the community area (src/area). The older libraries are tested with plain
 * `node --test` (`*.test.ts`, run by `npm test`); these are `*.spec.ts(x)` because
 * they need a DOM and JSX, which Node's built-in runner does not give.
 */
/** The route table pulls in the home page, which imports the build-time changelog feed. Tests need not. */
const emptyFeed: Plugin = {
  name: 'empty-release-feed',
  resolveId: (id) => (id === 'virtual:release-feed' ? '\0empty-feed' : undefined),
  load: (id) => (id === '\0empty-feed' ? 'export default []; export const allReleases = [];' : undefined),
};

export default defineConfig({
  plugins: [react(), emptyFeed],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.spec.{ts,tsx}'],
    restoreMocks: true,
  },
});
