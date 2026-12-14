import { defineConfig } from 'vitest/config'

// 보안 규칙 테스트: Firestore 에뮬레이터가 떠 있어야 한다 (npm run test:rules)
export default defineConfig({
  test: {
    include: ['tests/rules/**/*.test.ts'],
    environment: 'node',
    testTimeout: 20000,
    hookTimeout: 30000,
    fileParallelism: false,
  },
})
