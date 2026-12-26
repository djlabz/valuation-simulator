import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

// writeSync, closeSync e unlinkSync com falha ligável, para exercitar a escrita
// e o fechamento que quebram depois da abertura exclusiva, e a limpeza que também
// quebra; desligadas, chamam o original
const falhaNaEscrita = vi.hoisted(() => ({ ligada: false }))
const falhaNoFechamento = vi.hoisted(() => ({ ligada: false }))
const falhaAoApagar = vi.hoisted(() => ({ ligada: false }))
// escrita curta: o writeSync grava no máximo estes bytes por chamada e devolve a contagem,
// sem lançar, como faz com disco cheio ou limite de tamanho. null desliga, zero não avança
const escritaCurta = vi.hoisted(() => ({ bytes: null as number | null }))
vi.mock('node:fs', async (importOriginal) => {
  const original = await importOriginal<typeof import('node:fs')>()
  return {
    ...original,
    writeSync: (...args: Parameters<typeof original.writeSync>) => {
      if (falhaNaEscrita.ligada) {
        throw Object.assign(new Error('disco cheio'), { code: 'ENOSPC' })
      }
      if (escritaCurta.bytes !== null) {
        const [fd, dados, inicio] = args as unknown as [number, Uint8Array, number | undefined]
        const de = inicio ?? 0
        const quantos = Math.min(escritaCurta.bytes, dados.length - de)
        return quantos === 0 ? 0 : original.writeSync(fd, dados, de, quantos)
      }
      return original.writeSync(...args)
    },
    closeSync: (...args: Parameters<typeof original.closeSync>) => {
      if (falhaNoFechamento.ligada) {
        // fecha de verdade, para o teste não vazar descritor, e falha como o EIO do fechamento
        original.closeSync(...args)
        throw Object.assign(new Error('erro de E/S'), { code: 'EIO' })
      }
      return original.closeSync(...args)
    },
    unlinkSync: (...args: Parameters<typeof original.unlinkSync>) => {
      if (falhaAoApagar.ligada) {
        throw Object.assign(new Error('sem permissão'), { code: 'EACCES' })
      }
      return original.unlinkSync(...args)
    },
  }
})
import { LIMITES_DECLARADOS_DE_BANCOS } from '@valuation/dominio'
import {
  primeiroValor,
  textoSemProbabilidade,
  textoSemValorDePremissa,
  textoSemValorNemProbabilidade,
} from '../../packages/conhecimento/src/comum'
import { BASE_E_NAO_EMPRESA, MENSAGENS_DE_CONHECIMENTO, SITUACOES } from './cobertura'
import {
  MENSAGEM_DE_ATIVO_COM_PLAYBOOK,
  NATUREZA_DO_LEVANTAMENTO,
  SEM_PLAYBOOK,
  SITUACOES_DOS_ITENS_GERAIS,
  SITUACOES_DO_LEVANTAMENTO,
} from './levantamento'
import { AVISO_BLOQUEANTES, ErroDeGravacao, NATUREZA, carimbo, gravarResultado, nomeDoArquivo } from './resultado'

const pastas: string[] = []
afterEach(() => {
  for (const pasta of pastas.splice(0)) rmSync(pasta, { recursive: true, force: true })
})

/** Os gatilhos de RP-001 da seção 2 do CLAUDE.md, com e sem acento. */
const GATILHOS_RP_001 = [
  /recomenda/i,
  /sugest/i,
  /oportunidade/i,
  /compra/i,
  /vend[ae]/i,
  /alvo/i,
  /target/i,
  /score/i,
  /\bnota\b/i,
  /rating/i,
  /sem[áa]foro/i,
  /favorito/i,
  /justo/i,
  /teto/i,
]

describe('RP-001, RP-004, os textos fixos do resultado', () => {
  for (const [nome, texto] of [
    ['natureza', NATUREZA],
    ['aviso das BLOQUEANTES', AVISO_BLOQUEANTES],
  ] as const) {
    it(`${nome} passa pelo filtro valorativo e pelo de valor de premissa`, () => {
      expect(textoSemValorDePremissa(nome, 'RP-004').safeParse(texto).success).toBe(true)
    })

    it(`${nome} não carrega gatilho de RP-001, nem em negação`, () => {
      for (const gatilho of GATILHOS_RP_001) expect(texto, String(gatilho)).not.toMatch(gatilho)
    })
  }
})

describe('RP-001, RP-004, RP-006, RP-007, os textos fixos da cobertura e do levantamento (RF-126, RF-203)', () => {
  const grupo = (prefixo: string, textos: Record<string, string>) =>
    Object.entries(textos).map(([nome, texto]) => [`${prefixo}, ${nome}`, texto] as const)
  const TEXTOS = [
    ...grupo('camada geral', SITUACOES.geral),
    ...grupo('camada de playbook', SITUACOES.playbook),
    ...grupo('camada de ativo', SITUACOES.nota_de_ativo),
    ...grupo('camada de evento', SITUACOES.evento),
    ...grupo('levantamento, camada de ativo', SITUACOES_DO_LEVANTAMENTO.nota_de_ativo),
    ...grupo('levantamento, camada de evento', SITUACOES_DO_LEVANTAMENTO.evento),
    ...grupo('levantamento, itens gerais', SITUACOES_DOS_ITENS_GERAIS),
    ['levantamento, natureza', NATUREZA_DO_LEVANTAMENTO],
    ['levantamento, sem playbook', SEM_PLAYBOOK],
    ['base e não empresa', BASE_E_NAO_EMPRESA],
    ['erro de conhecimento, validação', MENSAGENS_DE_CONHECIMENTO.validacao],
    ['erro de conhecimento, leitura', MENSAGENS_DE_CONHECIMENTO.leitura],
    ['erro de ativo com playbook', MENSAGEM_DE_ATIVO_COM_PLAYBOOK],
  ] as const

  it('a lista cobre todas as frases: dez do cálculo e as do levantamento', () => {
    expect(TEXTOS).toHaveLength(22)
    expect(new Set(TEXTOS.map(([, t]) => t)).size).toBe(21) // a de ativo não informado é uma só, nas duas camadas
  })

  for (const [nome, texto] of TEXTOS) {
    it(`${nome}: passa pelos três filtros de texto`, () => {
      expect(textoSemValorNemProbabilidade(nome, 'RP-004').safeParse(texto).error?.issues ?? []).toEqual([])
    })

    it(`${nome}: não carrega gatilho de RP-001, nem em negação`, () => {
      for (const gatilho of GATILHOS_RP_001) expect(texto, String(gatilho)).not.toMatch(gatilho)
    })
  }

  it('toda frase de camada vazia diz que descreve a base, e não a empresa', () => {
    const vazias = [
      SITUACOES.geral.vazia,
      SITUACOES.playbook.vazia,
      SITUACOES.nota_de_ativo.vazia,
      SITUACOES.evento.vazia,
      SITUACOES_DO_LEVANTAMENTO.nota_de_ativo.vazia,
      SITUACOES_DO_LEVANTAMENTO.evento.vazia,
    ]
    for (const frase of vazias) expect(frase.endsWith(BASE_E_NAO_EMPRESA)).toBe(true)
    expect(SITUACOES_DOS_ITENS_GERAIS.vazia).toContain('descreve a base de conhecimento, e não a empresa')
  })

  it('a frase dos itens gerais diz que o modelo de um item não é modelo para o ativo (RF-205)', () => {
    // o levantamento lista item com modelo: ddm ao lado de um ticker sem playbook. Sem a
    // frase, o arquivo se lê como o sistema apontando modelo para o ativo, fora da lista
    // habilitada de qualquer playbook
    expect(SITUACOES_DOS_ITENS_GERAIS.com_itens).toContain(
      'O modelo que um item declara diz em qual modelo aquele item vale, e não aponta modelo para este ativo.',
    )
  })

  it('as frases que dizem o que o arquivo é carregam cada uma das suas afirmações (RP-001, RF-203, D-136)', () => {
    // Classificação de sobreviventes do Stryker em tools/calcular/ (D-139): os filtros
    // aprovavam frase vazia, então qualquer pedaço destas frases podia sumir sem teste
    // reprovar. São as que todo arquivo gravado carrega para quem o lê sem o agente
    const afirmacoes: [string, string[]][] = [
      [NATUREZA, ['a engine calculou a partir dos fatos com procedência', 'não indica ação sobre o ativo']],
      [
        NATUREZA_DO_LEVANTAMENTO,
        ['o que a base de conhecimento tem de escopo geral', 'Não é cálculo', 'não indica ação sobre o ativo'],
      ],
      [
        SEM_PLAYBOOK,
        [
          'sem playbook não há cálculo (RF-203)',
          'declarou que o ativo não tem playbook',
          'O comando não classifica ativo',
          'nenhum registro da base o liga a um playbook',
        ],
      ],
      [SITUACOES.nota_de_ativo.nao_consultada, ['isso não diz se a base tem ou não tem registro']],
    ]
    for (const [frase, partes] of afirmacoes) for (const parte of partes) expect(frase).toContain(parte)
  })

  it('camada não consultada não usa a palavra vazia, e a consultada vazia não se confunde com ela', () => {
    for (const nome of ['nota_de_ativo', 'evento'] as const) {
      expect(SITUACOES[nome].nao_consultada).toMatch(/^Não consultada: /)
      expect(SITUACOES[nome].nao_consultada).not.toMatch(/vazia/)
      expect(SITUACOES[nome].vazia).toMatch(/^Consultada pelo ticker informado, e veio vazia: /)
    }
  })
})

describe('RP-001, RP-004, RP-007, os textos dos limites declarados de bancos (RF-509, D-145)', () => {
  it('são três', () => {
    expect(LIMITES_DECLARADOS_DE_BANCOS).toHaveLength(3)
  })

  for (const { id, texto } of LIMITES_DECLARADOS_DE_BANCOS) {
    it(`${id}: passa pelo filtro valorativo e pelo de probabilidade`, () => {
      expect(textoSemProbabilidade(id, 'RP-004').safeParse(texto).error?.issues ?? []).toEqual([])
    })

    it(`${id}: não carrega gatilho de RP-001, nem em negação`, () => {
      for (const gatilho of GATILHOS_RP_001) expect(texto, String(gatilho)).not.toMatch(gatilho)
    })
  }

  it('do filtro de valor de premissa, só o número da resolução cai, e ele não é premissa', () => {
    // o limite não é item de conhecimento, e o filtro de valor não vale para ele: "4.958" é
    // o número da Resolução CMN, que a expressão do filtro lê como decimal. O teste registra
    // que é só isso, para um valor de premissa que entrasse no texto reprovar aqui
    expect(LIMITES_DECLARADOS_DE_BANCOS.map(({ id, texto }) => [id, primeiroValor(texto)])).toEqual([
      ['nivel_1_e_basileia_total', { nome: 'número decimal', trecho: '4.958' }],
      ['exigencia_constante', null],
      ['perpetuidade_sem_rwa', null],
    ])
    const semAResolucao = (LIMITES_DECLARADOS_DE_BANCOS[0]?.texto ?? '').replace('4.958/2021', '')
    expect(primeiroValor(semAResolucao)).toBeNull()
  })
})

describe('RF-804, o nome do arquivo e a gravação', () => {
  it('o carimbo é UTC, para não depender do fuso', () => {
    expect(carimbo(new Date('2026-11-28T23:59:07Z'))).toBe('20261128-235907')
  })

  it('o nome junta carimbo, playbook, modelo e o começo do hash da entrada', () => {
    expect(nomeDoArquivo(new Date('2026-11-28T01:02:03Z'), 'bancos-b3', 'ddm', 'abcdef0123456789'.padEnd(64, '0'))).toBe(
      '20261128-010203-bancos-b3-ddm-abcdef01.resultado.json',
    )
  })

  it('gravar no mesmo nome falha e não sobrescreve', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    const primeiro = { marca: 'primeiro' } as never
    const caminho = gravarResultado(raiz, 'x.resultado.json', primeiro)
    expect(caminho).toBe(join('analises', 'x.resultado.json'))
    expect(() => gravarResultado(raiz, 'x.resultado.json', { marca: 'segundo' } as never)).toThrow(ErroDeGravacao)
    expect(JSON.parse(readFileSync(join(raiz, caminho), 'utf8'))).toEqual({ marca: 'primeiro' })
    expect(readdirSync(join(raiz, 'analises'))).toEqual(['x.resultado.json'])
  })

  it('escrita que falha depois da abertura apaga o arquivo criado e não toca nos outros (revisão da PR #19)', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    gravarResultado(raiz, 'anterior.resultado.json', { marca: 'anterior' } as never)
    falhaNaEscrita.ligada = true
    try {
      expect(() => gravarResultado(raiz, 'novo.resultado.json', { marca: 'novo' } as never)).toThrow(
        /a escrita de analises\/novo.resultado.json falhou, e o arquivo foi apagado \(ENOSPC\)/,
      )
    } finally {
      falhaNaEscrita.ligada = false
    }
    expect(readdirSync(join(raiz, 'analises'))).toEqual(['anterior.resultado.json'])
    // o nome ficou livre: a próxima tentativa grava
    expect(gravarResultado(raiz, 'novo.resultado.json', { marca: 'novo' } as never)).toBe(
      join('analises', 'novo.resultado.json'),
    )
  })

  it('escrita que o sistema corta em pedaços grava o arquivo inteiro (revisão da PR #35)', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    // texto com acento: o corte cai no meio de caractere de mais de um byte
    const conteudo = { marca: 'gravação inteira', itens: ['ação', 'opção', 'não'] }
    escritaCurta.bytes = 7
    let caminho: string
    try {
      caminho = gravarResultado(raiz, 'curta.resultado.json', conteudo as never)
    } finally {
      escritaCurta.bytes = null
    }
    const gravado = readFileSync(join(raiz, caminho), 'utf8')
    expect(gravado).toBe(`${JSON.stringify(conteudo, null, 2)}\n`)
    expect(JSON.parse(gravado)).toEqual(conteudo)
  })

  it('escrita que não avança vira ErroDeGravacao e apaga o arquivo, em vez de dizer que gravou (revisão da PR #35)', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    escritaCurta.bytes = 0
    try {
      expect(() => gravarResultado(raiz, 'parada.resultado.json', { marca: 'parada' } as never)).toThrow(
        /a escrita de analises\/parada.resultado.json falhou, e o arquivo foi apagado \(ESCRITA_INCOMPLETA\)/,
      )
    } finally {
      escritaCurta.bytes = null
    }
    expect(readdirSync(join(raiz, 'analises'))).toEqual([])
  })

  it('escrita que falha e limpeza que também falha ainda é ErroDeGravacao, e diz que o arquivo ficou (revisão da PR #20)', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    falhaNaEscrita.ligada = true
    falhaAoApagar.ligada = true
    let lancado: unknown
    try {
      gravarResultado(raiz, 'x.resultado.json', {} as never)
    } catch (erro) {
      lancado = erro
    } finally {
      falhaNaEscrita.ligada = false
      falhaAoApagar.ligada = false
    }
    expect(lancado).toBeInstanceOf(ErroDeGravacao)
    expect((lancado as Error).message).toMatch(
      /a escrita de analises\/x.resultado.json falhou, e o arquivo ficou incompleto em analises\/x.resultado.json, sem ser apagado \(ENOSPC; ao apagar, EACCES\)/,
    )
    expect(readdirSync(join(raiz, 'analises'))).toEqual(['x.resultado.json'])
  })

  it('fechamento que falha no caminho feliz vira ErroDeGravacao e apaga o arquivo (revisão da PR #20)', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    falhaNoFechamento.ligada = true
    try {
      expect(() => gravarResultado(raiz, 'x.resultado.json', {} as never)).toThrow(
        /o fechamento de analises\/x.resultado.json falhou, e o arquivo foi apagado \(EIO\)/,
      )
    } finally {
      falhaNoFechamento.ligada = false
    }
    expect(readdirSync(join(raiz, 'analises'))).toEqual([])
  })

  it('fechamento que falha e limpeza que também falha diz que o arquivo ficou incompleto (revisão da PR #20)', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    falhaNoFechamento.ligada = true
    falhaAoApagar.ligada = true
    try {
      expect(() => gravarResultado(raiz, 'x.resultado.json', {} as never)).toThrow(
        /o fechamento de analises\/x.resultado.json falhou, e o arquivo ficou incompleto em analises\/x.resultado.json, sem ser apagado \(EIO; ao apagar, EACCES\)/,
      )
    } finally {
      falhaNoFechamento.ligada = false
      falhaAoApagar.ligada = false
    }
    expect(readdirSync(join(raiz, 'analises'))).toEqual(['x.resultado.json'])
  })

  it('analises/ que não pode ser pasta vira ErroDeGravacao, e não exceção crua', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    writeFileSync(join(raiz, 'analises'), 'sou um arquivo')
    expect(() => gravarResultado(raiz, 'x.resultado.json', {} as never)).toThrow(ErroDeGravacao)
  })
})
