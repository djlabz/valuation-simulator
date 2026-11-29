import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // tools/calcular entra porque o comando de cálculo é proteção (D-122, D-123);
    // tools/ingest é Python e fica fora (D-092). tools/guia-de-uso.test.ts mantém o
    // GUIA-DE-USO.md igual aos atalhos do package.json (D-128)
    include: ['packages/*/src/**/*.test.ts', 'tools/calcular/**/*.test.ts', 'tools/guia-de-uso.test.ts'],
    environment: 'node',
  },
})
