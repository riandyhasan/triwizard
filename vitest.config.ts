// Test runner config, kept separate from vite.config.ts on purpose: the app's
// TanStack Start / Nitro / devtools plugins break under Vitest (React CJS
// "module is not defined" + a hung server on exit). Tests only need path
// aliases and .env.
import 'dotenv/config'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
    passWithNoTests: true,
    // Integration tests share one Postgres; run files serially.
    fileParallelism: false,
  },
})
