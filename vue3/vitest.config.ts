import {fileURLToPath, URL} from 'node:url'
import {defineConfig} from 'vitest/config'
import vue from '@vitejs/plugin-vue'

// separate, minimal config for unit tests (the main vite.config.ts pulls in PWA/vuetify build plugins that are not needed here)
export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    test: {
        environment: 'jsdom',
        include: ['src/**/*.{test,spec}.ts'],
        coverage: {
            provider: 'v8',
            include: ['src/utils/**', 'src/stores/**', 'src/composables/**'],
            reportsDirectory: './coverage',
        },
    },
})
