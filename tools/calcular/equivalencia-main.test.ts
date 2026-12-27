/**
 * D-140 e D-141: o resultado do exemplo de bancos sai idêntico ao da main.
 *
 * O arquivo `equivalencia/resultado-main-b459541.json` é o que o comando da main,
 * no commit b459541, gravou para `tools/calcular/exemplo-ddm-sintetico.json`, sem
 * edição. Para reproduzir, sem rede, a partir da raiz do repositório (CÓPIA é uma
 * pasta vazia fora do repositório):
 *
 *   git archive b459541 | tar -x -C CÓPIA
 *   cp -a node_modules CÓPIA/node_modules
 *   (cd CÓPIA && bun run calcular tools/calcular/exemplo-ddm-sintetico.json)
 *   cp CÓPIA/analises/<o arquivo gravado> tools/calcular/equivalencia/resultado-main-b459541.json
 *
 * O `cp -a` e não um link para o `node_modules` daqui: os pacotes do workspace são
 * links relativos, e com o link a cópia rodaria o `packages/dominio` deste checkout,
 * e não o da main. O arquivo foi conferido contra uma cópia isolada assim, e só
 * `calculado_em` mudou.
 *
 * sha256 do arquivo: a6a8760103848ab86b933970dc98fd621f4fffd7a94e411e0f2d455aa60dca1c
 *
 * Fora de git, a integridade da cópia sai não verificável, e por isso ela não entra
 * na comparação. "Idêntico" é o da D-141, item 7: igual campo a campo, menos
 * `calculado_em`, `data_do_calculo` e `integridade`, que mudam a cada execução. As
 * três versões mudam por causa do RF-505 e da versão do playbook, e não são
 * ignoradas: o teste afirma o valor da main e o desta versão em cada uma.
 *
 * A lista de itens de cada camada em `cobertura_por_camada` também fica fora da
 * comparação campo a campo (D-144, item 7): item novo de conhecimento muda a lista sem
 * mudar conta. Para ela o teste afirma que todo item que a main listava continua na
 * mesma camada, com o mesmo tipo e o mesmo campo, e na mesma ordem entre si. A única
 * exceção é o campo do M-016, que mudou de nome com a D-145.
 *
 * Desde a D-145 (item 10) bancos medem a retenção pelo capital principal. No exemplo ele é
 * igual ao PL, então o ajuste é zero e a conta dá os mesmos números da main. O que muda no
 * arquivo está escrito nas tabelas abaixo, uma linha por diferença, com o valor dos dois
 * lados: os dois nomes do índice, os valores que mudaram, o que só a main tem e o que só
 * esta versão tem. Diferença fora das tabelas reprova, e linha das tabelas que deixe de ser
 * diferença também.
 */
import { createHash } from 'node:crypto'
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { executarComando } from './index'

const RAIZ = resolve(import.meta.dirname, '..', '..')
const DA_MAIN = join(import.meta.dirname, 'equivalencia', 'resultado-main-b459541.json')
const SHA256_DA_MAIN = 'a6a8760103848ab86b933970dc98fd621f4fffd7a94e411e0f2d455aa60dca1c'
const ENTRADA = 'tools/calcular/exemplo-ddm-sintetico.json'

/** Mudam a cada execução, e só elas ficam fora da comparação. */
const IGNORADOS = ['calculado_em', 'data_do_calculo', 'integridade']

/** Mudam por versão (RF-505 e versão do playbook): valor da main e desta versão. */
const VERSOES: [string, unknown, unknown][] = [
  // 0.3.0 pela D-142: a engine ganhou o papel opcional de capital disponível, que
  // bancos-b3 usa desde a D-145; o arquivo da main não muda
  ['engine.versao', '0.1.0', '0.3.0'],
  ['resultado.versao_engine', '0.1.0', '0.3.0'],
  // 0.10.0 pela D-145, 0.11.0 pela D-146, 0.11.1 pela D-148
  ['playbook.versao', '0.8.0', '0.11.1'],
]

/**
 * Os nomes que mudaram com a D-145, da main para esta versão: a premissa do índice e o nome
 * dela em cada ano do resultado. O valor é o mesmo, e a comparação é campo a campo.
 */
const NOMES_TROCADOS: Record<string, string> = {
  basileia_alvo: 'indice_capital_principal_projetado',
  basileia_alvo_aplicada: 'indice_capital_principal_aplicado',
}

/** Caminhos que existem nos dois lados com outro valor (D-145): o da main e o desta versão. */
const VALORES_TROCADOS: [string, unknown, unknown][] = [
  ['formato', 'resultado-modo-repositorio/2', 'resultado-modo-repositorio/3'],
  // o exemplo ganhou os dois fatos e o nome novo do índice; esta versão é o sha256 dele
  [
    'entrada.sha256',
    '6dccb002a6e00a4752152f6701a761faff4fe76e3d83c3fff986b7088adcdbdd',
    'cab086e79ff44ccb186fa087c7a44e0a171af6ab28900ed08f7cbc0228accaec',
  ],
  ['regras_duras_executadas.1', 'R-102', 'R-105'],
  ['regras_duras_executadas.2', 'R-103', 'R-102'],
  [
    'premissas_de_interpretacao.bloqueantes_abertas.0.titulo',
    'O PL faz o papel do capital regulatório',
    'O ajuste entre o PL e o capital principal fica constante em reais no horizonte',
  ],
  [
    'premissas_de_interpretacao.bloqueantes_abertas.0.estado',
    'ABERTA.',
    'CONVENÇÃO, declarada na D-145, item 1, no molde da S1 de `seguradoras-b3` (D-140, item 4).',
  ],
]

/** Só na main: as três premissas que saíram da seção BLOQUEANTE (D-145 item 5). */
const SO_NA_MAIN: [string, unknown][] = [
  ['premissas_de_interpretacao.bloqueantes_abertas.1.id', 'A3'],
  ['premissas_de_interpretacao.bloqueantes_abertas.1.titulo', 'O capital exigido incide sobre o RWA do fim do ano'],
  [
    'premissas_de_interpretacao.bloqueantes_abertas.1.estado',
    'ABERTA. A norma e os documentos foram abertos (D-129), e a pergunta sobre a conta da engine continua sem resposta. Mesma questão da N11 do arquivo da fcff (consolidação, contradição 7), que fala em RWA médio do período.',
  ],
  ['premissas_de_interpretacao.bloqueantes_abertas.2.id', 'A4'],
  [
    'premissas_de_interpretacao.bloqueantes_abertas.2.titulo',
    'As faixas de retenção da Res. CMN 4.958 não são modeladas',
  ],
  [
    'premissas_de_interpretacao.bloqueantes_abertas.2.estado',
    'ABERTA. A norma foi lida (D-129), e a pergunta sobre a engine continua sem resposta. Mesma questão da N12 do arquivo da fcff (consolidação, seção 10).',
  ],
  ['premissas_de_interpretacao.bloqueantes_abertas.3.id', 'A5'],
  [
    'premissas_de_interpretacao.bloqueantes_abertas.3.titulo',
    'Capital Complementar e Nível II aliviam a retenção, e não estão no modelo',
  ],
  [
    'premissas_de_interpretacao.bloqueantes_abertas.3.estado',
    'ABERTA. Os documentos foram abertos (D-129), e a pergunta sobre a engine continua sem resposta. Mesma questão da N10 do arquivo da fcff (consolidação, contradição 6, Res. CMN 5.007/2022).',
  ],
]

const SINTETICO = {
  documento: 'exemplo sintético do repositório, não é documento de companhia',
  pagina: 'não se aplica, exemplo sintético',
}

/** Só nesta versão (D-145): regras, os dois fatos, os três limites e as duas chaves de cada ano. */
const SO_NESTA: [string, unknown][] = [
  ['regras_duras_executadas.3', 'R-103'],
  ['regras_duras_executadas.4', 'R-106'],
  ['fatos.capital_principal_atual.valor', '100'],
  ['fatos.capital_principal_atual.procedencia.documento', SINTETICO.documento],
  ['fatos.capital_principal_atual.procedencia.pagina', SINTETICO.pagina],
  [
    'fatos.capital_principal_atual.procedencia.trecho_original',
    'não se aplica, valor sintético igual ao do patrimônio líquido deste exemplo',
  ],
  ['fatos.exigencia_capital_principal.valor', '0.08'],
  ['fatos.exigencia_capital_principal.procedencia.documento', SINTETICO.documento],
  ['fatos.exigencia_capital_principal.procedencia.pagina', SINTETICO.pagina],
  ['fatos.exigencia_capital_principal.procedencia.trecho_original', 'não se aplica, valor sintético'],
  ['limites_declarados.0.id', 'nivel_1_e_basileia_total'],
  [
    'limites_declarados.0.texto',
    'A conta confere só o capital principal. As exigências de Nível I e de Patrimônio de Referência não foram conferidas. Capital principal usado para cumpri-las não conta para o adicional, e a restrição a dividendos pode começar antes do que esta conferência mostra (Resolução CMN 4.958/2021, art. 9º).',
  ],
  ['limites_declarados.1.id', 'exigencia_constante'],
  [
    'limites_declarados.1.texto',
    'A exigência de capital principal da data-base foi mantida em todos os anos do horizonte. Os adicionais podem mudar, e o cálculo não projeta a mudança.',
  ],
  ['limites_declarados.2.id', 'perpetuidade_sem_rwa'],
  [
    'limites_declarados.2.texto',
    'Depois do horizonte não há RWA projetado. A exigência de capital principal foi conferida em cada ano do horizonte e não foi conferida na perpetuidade.',
  ],
  // com o capital principal igual ao PL, o ajuste é zero e o capital principal do fim é o PL
  // do fim, que é o capital exigido do ano
  ['resultado.anos.0.ajuste_capital_principal_aplicado', '0'],
  ['resultado.anos.0.capital_principal_fim', '92.4'],
  ['resultado.anos.1.ajuste_capital_principal_aplicado', '0'],
  ['resultado.anos.1.capital_principal_fim', '108.864'],
  ['resultado.anos.2.ajuste_capital_principal_aplicado', '0'],
  ['resultado.anos.2.capital_principal_fim', '115.39584'],
]

/**
 * A lista de itens de cada camada, e só ela: o nome, a consulta e a situação da camada
 * continuam na comparação campo a campo (D-144, item 7).
 */
const ITENS_DE_CAMADA = /^cobertura_por_camada\.\d+\.itens(\.|$)/

type Item = { tipo: string; id: string; campo: string | null }
type Camada = { camada: string; itens: Item[] }

/** O caminho da main com os nomes desta versão, trocados segmento a segmento. */
const comNomesNovos = (caminho: string) =>
  caminho
    .split('.')
    .map((parte) => NOMES_TROCADOS[parte] ?? parte)
    .join('.')

const camadasDe = (r: unknown) => (r as { cobertura_por_camada: Camada[] }).cobertura_por_camada

/**
 * Os itens que a main listava e que não estão iguais nesta versão: sumiram, ou trocaram de
 * tipo ou de campo, com o item dos dois lados.
 */
function itensQueMudaram(main: Camada[], nesta: Camada[]) {
  return main.flatMap((camada, i) =>
    camada.itens.flatMap((naMain) => {
      const agora = nesta[i]?.itens.filter((item) => item.id === naMain.id) ?? []
      const igual = agora.length === 1 && JSON.stringify(agora[0]) === JSON.stringify(naMain)
      return igual ? [] : [{ camada: camada.camada, naMain, nesta: agora }]
    }),
  )
}

const pastas: string[] = []
afterAll(() => {
  for (const pasta of pastas.splice(0)) rmSync(pasta, { recursive: true, force: true })
})

/**
 * Raiz temporária com o que o comando lê, e a entrada no mesmo caminho relativo que
 * a main usou, para `entrada.arquivo` sair igual.
 */
function raizTemporaria(): string {
  const raiz = mkdtempSync(join(tmpdir(), 'equivalencia-'))
  pastas.push(raiz)
  cpSync(join(RAIZ, 'conhecimento'), join(raiz, 'conhecimento'), { recursive: true })
  for (const arquivo of ['docs/premissas-de-interpretacao-ddm.md', ENTRADA]) {
    mkdirSync(dirname(join(raiz, arquivo)), { recursive: true })
    copyFileSync(join(RAIZ, arquivo), join(raiz, arquivo))
  }
  return raiz
}

/** Cada folha do JSON, pelo caminho, com o valor. Lista e objeto vazios contam como folha. */
function folhas(valor: unknown, caminho = ''): Map<string, unknown> {
  const saida = new Map<string, unknown>()
  const ehObjeto = typeof valor === 'object' && valor !== null
  const filhos = ehObjeto ? Object.entries(valor as Record<string, unknown>) : []
  if (!ehObjeto || filhos.length === 0) {
    saida.set(caminho, valor)
    return saida
  }
  for (const [chave, filho] of filhos) {
    for (const [c, v] of folhas(filho, caminho === '' ? chave : `${caminho}.${chave}`)) saida.set(c, v)
  }
  return saida
}

function daBranch(): Record<string, unknown> {
  const raiz = raizTemporaria()
  const saida = executarComando({
    raiz,
    arquivoDeEntrada: join(raiz, ENTRADA),
    agora: new Date('2026-12-20T13:55:31.428Z'),
  })
  if (!saida.ok) throw new Error(JSON.stringify(saida.erro))
  // o que vale é o arquivo gravado, lido de volta
  return JSON.parse(readFileSync(join(raiz, saida.arquivo), 'utf8'))
}

const daMainInteiro = () => JSON.parse(readFileSync(DA_MAIN, 'utf8')) as Record<string, unknown>

describe('D-140, D-141, D-145: o resultado do exemplo de bancos é o da main, com o que a D-145 mudou', () => {
  // o cálculo desta versão roda uma vez, no primeiro teste que o pede, e não na coleta: se ele
  // falhar, quem reprova é cada teste, com o erro do comando, e não o arquivo inteiro
  let calculado: Record<string, unknown> | undefined
  const inteiro = () => (calculado ??= daBranch())
  const main = folhas(daMainInteiro())
  const caminhos = (tabela: readonly (readonly [string, ...unknown[]])[]) => new Set(tabela.map(([c]) => c))
  const ignorado = (caminho: string) =>
    IGNORADOS.some((i) => caminho === i || caminho.startsWith(`${i}.`)) || ITENS_DE_CAMADA.test(caminho)

  it('o arquivo da main é o que foi gravado, pelo sha256', () => {
    expect(createHash('sha256').update(readFileSync(DA_MAIN)).digest('hex')).toBe(SHA256_DA_MAIN)
  })

  it('campo a campo, igual ao da main, menos os ignorados, os itens de camada e as tabelas acima', () => {
    const branch = folhas(inteiro())
    const mudados = new Set([...caminhos(VERSOES), ...caminhos(VALORES_TROCADOS)])
    const soNaMain = caminhos(SO_NA_MAIN)
    const soNesta = caminhos(SO_NESTA)
    const daMain = [...main.keys()].filter((c) => !ignorado(c) && !mudados.has(c) && !soNaMain.has(c))
    const desta = [...branch.keys()].filter((c) => !ignorado(c) && !mudados.has(c) && !soNesta.has(c))
    // os mesmos caminhos, na mesma ordem, com os dois nomes do índice trocados: nenhum campo
    // some, nenhum aparece, e as chaves de cada ano saem na ordem da main
    expect(desta).toEqual(daMain.map(comNomesNovos))
    for (const caminho of daMain) {
      expect(branch.get(comNomesNovos(caminho)), caminho).toEqual(main.get(caminho))
    }
    // a comparação passou por tudo, e não por uma lista vazia: o arquivo da main não muda.
    // São os 137 de antes da D-145 menos as 6 linhas de VALORES_TROCADOS e as 9 de SO_NA_MAIN
    expect(daMain).toHaveLength(122)
    expect(daMain).toContain('resultado.anos.0.basileia_alvo_aplicada')
    expect(daMain).toContain('resultado.anos.2.rwa_fim')
    expect(daMain).toContain('fatos.rwa_atual.valor')
    expect(daMain).toContain('premissas_do_usuario.valores.crescimento_rwa.2')
    expect(daMain).toContain('premissas_do_usuario.valores.basileia_alvo.2')
    expect(daMain).toContain('cobertura_por_camada.0.camada')
    expect(daMain).toContain('cobertura_por_camada.0.situacao')
  })

  it('o bloco resultado é o da main, menos a versão da engine, o nome do índice e as duas chaves de cada ano', () => {
    const branch = folhas(inteiro())
    const doBloco = (tabela: readonly (readonly [string, ...unknown[]])[]) =>
      tabela.map(([c]) => c).filter((c) => c.startsWith('resultado.'))
    expect(doBloco(VERSOES)).toEqual(['resultado.versao_engine'])
    expect(doBloco(VALORES_TROCADOS)).toEqual([])
    expect(doBloco(SO_NA_MAIN)).toEqual([])
    expect(doBloco(SO_NESTA)).toHaveLength(6)
    expect([...main.keys()].filter((c) => c.startsWith('resultado.'))).toHaveLength(71)
    // os números que o usuário lê primeiro, pelo nome
    for (const caminho of ['resultado.valor_do_patrimonio', 'resultado.valor_por_acao', 'resultado.valor_por_unit']) {
      expect(main.has(caminho), caminho).toBe(true)
      expect(branch.get(caminho), caminho).toBe(main.get(caminho))
    }
  })

  it('cada diferença das tabelas: o valor da main e o desta versão', () => {
    const branch = folhas(inteiro())
    for (const [caminho, naMain, nesta] of [...VERSOES, ...VALORES_TROCADOS]) {
      expect(main.get(caminho), `main ${caminho}`).toBe(naMain)
      expect(branch.get(caminho), `branch ${caminho}`).toBe(nesta)
      expect(nesta, caminho).not.toBe(naMain)
    }
    for (const [caminho, naMain] of SO_NA_MAIN) {
      expect(main.get(caminho), `main ${caminho}`).toBe(naMain)
      expect(branch.has(caminho), `branch ${caminho}`).toBe(false)
    }
    for (const [caminho, nesta] of SO_NESTA) {
      expect(main.has(caminho), `main ${caminho}`).toBe(false)
      expect(branch.get(caminho), `branch ${caminho}`).toBe(nesta)
    }
    // os dois nomes do índice: o da main não sobra aqui, e o daqui não existia lá
    for (const [antigo, novo] of Object.entries(NOMES_TROCADOS)) {
      const com = (folhasDe: Map<string, unknown>, nome: string) =>
        [...folhasDe.keys()].filter((c) => c.split('.').includes(nome)).length
      expect([com(main, antigo), com(branch, novo)], antigo).toEqual([3, 3])
      expect([com(main, novo), com(branch, antigo)], novo).toEqual([0, 0])
    }
  })

  it('todo item de conhecimento que a main listava continua, com o mesmo tipo e campo, e só o M-016 muda de campo (D-144, D-145)', () => {
    const naMain = camadasDe(daMainInteiro())
    const nesta = camadasDe(inteiro())
    expect(nesta.map((c) => c.camada)).toEqual(naMain.map((c) => c.camada))
    // o M-016, com o campo dos dois lados, e nenhum outro
    expect(itensQueMudaram(naMain, nesta)).toEqual([
      {
        camada: 'playbook',
        naMain: { tipo: 'mecanismo', id: 'M-016', campo: 'basileia_alvo' },
        nesta: [{ tipo: 'mecanismo', id: 'M-016', campo: 'indice_capital_principal_projetado' }],
      },
    ])
    // na mesma ordem entre si, sem repetição
    for (const [i, camada] of naMain.entries()) {
      const ids = camada.itens.map((item) => item.id)
      expect(nesta[i]?.itens.map((item) => item.id).filter((id) => ids.includes(id)), camada.camada).toEqual(ids)
    }
    // a main listava 14 itens gerais e 9 do playbook: a comparação não passou por listas vazias
    expect(naMain.map((c) => c.itens.length)).toEqual([14, 9, 0, 0])
  })

  it('a conferência dos itens acusa qualquer outro item que mude de campo, de tipo, suma ou repita', () => {
    const naMain = camadasDe(daMainInteiro())
    const acusados = (mexer: (itens: Item[], i: number) => void, camada: number, id: string) => {
      const nesta = structuredClone(camadasDe(inteiro()))
      const itens = (nesta[camada] as Camada).itens
      mexer(itens, itens.findIndex((item) => item.id === id))
      return itensQueMudaram(naMain, nesta).map((m) => m.naMain.id)
    }
    for (const [i, camada] of naMain.entries()) {
      for (const { id } of camada.itens) {
        const esperado = id === 'M-016' ? ['M-016'] : i === 0 ? [id, 'M-016'] : [id, 'M-016'].sort()
        expect(acusados((itens, j) => { itens[j]!.campo = 'outro_campo' }, i, id), `${id}, campo`).toEqual(esperado)
        expect(acusados((itens, j) => { itens[j]!.tipo = 'outro_tipo' }, i, id), `${id}, tipo`).toEqual(esperado)
        expect(acusados((itens, j) => { itens.splice(j, 1) }, i, id), `${id}, sumiu`).toEqual(esperado)
        expect(acusados((itens, j) => { itens.push({ ...itens[j]! }) }, i, id), `${id}, repetido`).toEqual(esperado)
      }
    }
  })

  it('os ignorados existem nos dois lados, e a raiz do arquivo só ganhou os limites declarados', () => {
    const naMain = daMainInteiro()
    for (const campo of IGNORADOS) {
      expect(Object.hasOwn(naMain, campo), campo).toBe(true)
      expect(Object.hasOwn(inteiro(), campo), campo).toBe(true)
    }
    const raizDaMain = Object.keys(naMain)
    expect(raizDaMain.at(-1)).toBe('resultado')
    expect(Object.keys(inteiro())).toEqual([...raizDaMain.slice(0, -1), 'limites_declarados', 'resultado'])
  })
})
