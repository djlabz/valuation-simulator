# valuation-simulator

Executa cálculos de valuation de ações da B3 de forma determinística e auditável, aplicando
a metodologia correta para cada setor sob premissas escolhidas integralmente pelo usuário. O
objetivo é uma aplicação desktop; hoje o projeto se usa pelo repositório clonado, o modo
repositório (D-118).

**O sistema não recomenda investimentos.** Ele faz o levantamento: identifica o que existe
nos documentos, explica por que aquilo afeta o cálculo, mostra escala de referência,
decompõe premissas em partes observáveis e calcula cenários alternativos. A escolha das
premissas e a leitura do resultado permanecem com o usuário.

## Estado

O estado do projeto, a etapa concluída e a seguinte ficam no `AGENTS.md`, e a versão corrente
dos requisitos fica no cabeçalho do `docs/REQUISITOS-valuation-simulator.md`. Este arquivo não
repete nenhum dos dois, para não envelhecer.

## Como usar

Instalação, primeiro uso, os atalhos do `package.json`, o fluxo de um vídeo e o de um cálculo
estão no `GUIA-DE-USO.md`, que diz também qual dos três modos de uso (D-118) existe hoje. Se
quem vai operar o cálculo é o seu agente, aponte para ele o `GUIA-AGENTE-OPERADOR.md`.

## Como funciona

Roda local, não embute LLM e não pede chave de API. Hoje existe o modo repositório: quem
clona o repositório opera com o agente que já usa (Claude Code, Codex, Copilot ou
equivalente), seguindo o `GUIA-AGENTE-OPERADOR.md`, e o cálculo passa por um comando do
projeto. O objetivo é o app expor um servidor MCP ao qual o usuário conecta o agente que já
usa (Claude Code, Codex, Antigravity ou equivalente), sem clonar o repositório. O agente
classifica, extrai dado com procedência e contextualiza. As engines calculam, os playbooks
decidem metodologia, o usuário decide as premissas.

Setores da v1: Transmissão de Energia, Bancos, Commodities. Mercado B3, moeda BRL.

## Stack

Em uso hoje: Bun workspaces, TypeScript, Zod, `yaml`, Vitest com mutation testing pelo
Stryker, e `decimal.js`. Python, via uv, só na ferramenta de ingestão de vídeo (D-092, D-102).

Planejada, pela seção 4 dos requisitos: Elysia com Eden, SQLite via Drizzle, React com Vite e
TanStack Query, Electron.

Toda aritmética financeira em `decimal.js`.

## Documentação

| Arquivo | Papel |
|---|---|
| `docs/REQUISITOS-valuation-simulator.md` | Fonte de verdade. Vence qualquer outro documento |
| `CLAUDE.md` | Constituição do agente: invariantes, casos de fronteira, conduta |
| `AGENTS.md` | Estado do projeto, mapa de pastas, ordem de trabalho, questões abertas |
| `DECISOES.md` | Log numerado de decisões |
| `PROTOCOLO-ETAPA.md` | Ciclo obrigatório de etapa |
| `GUIA-DE-USO.md` | Como usar o repositório clonado: instalação, atalhos, fluxo de vídeo e de cálculo |
| `GUIA-AGENTE-OPERADOR.md` | Guia do agente que opera o cálculo no modo repositório |
