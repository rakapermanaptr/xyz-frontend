import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      restoreMocks: true,
      coverage: {
        provider: 'v8',
        reporter: ['text-summary', 'text', 'html'],
        // Gated: the layers that hold logic. UI is covered by component tests + E2E, not a number.
        include: ['src/shared/{domain,application}/**/*.ts', 'src/modules/*/{domain,application,infrastructure}/**/*.ts', 'src/api/**/*.ts'],
        exclude: ['**/*.test.*', '**/*.d.ts', '**/index.ts', '**/ports.ts', '**/*.dto.ts'],
        thresholds: {
          lines: 80,
          statements: 80,
          functions: 80,
          branches: 80,
          'src/**/domain/**': { lines: 95, statements: 95, functions: 95, branches: 90 },
          'src/**/application/**': { lines: 90, statements: 90, functions: 90, branches: 85 },
        },
      },
    },
  }),
);
