import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        globals: true, // Can use describe/it/expect without importing
        environment: 'node', // Backend projects use 'node', frontend use 'jsdom'
    },
})
