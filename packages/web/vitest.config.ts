import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'mock-static-assets',
      resolveId(id) {
        if (/\.(png|svg|jpg|jpeg|gif|webp)$/.test(id)) return id
      },
      load(id) {
        if (/\.(png|svg|jpg|jpeg|gif|webp)$/.test(id)) return 'export default "mock"'
      },
    },
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    server: {
      deps: { inline: ['@testing-library/react'] },
    },
  },
})
