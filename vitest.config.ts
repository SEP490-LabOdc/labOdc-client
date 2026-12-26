import path from 'path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Dates are read as Vietnam local time; fix the zone for every worker.
process.env.TZ = 'Asia/Ho_Chi_Minh'

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    define: {
        global: 'window',
    },
    test: {
        environment: 'jsdom',
        // Only app tests: .claude/hooks/guard.test.mjs runs with `node --test`.
        include: ['src/**/*.test.{ts,tsx}'],
        setupFiles: ['./src/test/setup.ts'],
        env: {
            // Mock address. No test may reach a real backend.
            VITE_API_URL: 'http://api.labodc.test',
            TZ: 'Asia/Ho_Chi_Minh',
        },
    },
})
