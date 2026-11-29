// PROTECTED FILE: holds the unit-test configuration. Agents must ask before changing it.
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // A suite that only passes because a test was focused or skipped is not passing.
    allowOnly: false,
    passWithNoTests: false,
  },
})
