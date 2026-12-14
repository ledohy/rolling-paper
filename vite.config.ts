import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/domain/**', 'src/services/**', 'src/data/**', 'src/features/**', 'src/lib/**'],
      exclude: ['**/*.test.*', 'src/data/firestore/**', 'src/lib/firebase.ts', 'src/data/index.ts'],
      reporter: ['text-summary', 'html'],
    },
  },
})
