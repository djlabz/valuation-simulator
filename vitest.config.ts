import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // tools/calcular entra porque o comando de cálculo é proteção (D-122, D-123);
    // tools/ingest é Python e fica fora (D-092)
    include: ['packages/*/src/**/*.test.ts', 'tools/calcular/**/*.test.ts'],
    environment: 'node',
  },
})
