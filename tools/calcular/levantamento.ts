#!/usr/bin/env bun
/**
 * Levantamento geral para ativo sem playbook (RF-203, D-136, D-139).
 *
 *   bun run levantamento <ativo>
 *
 * Não calcula, e não recebe playbook nem modelo. Valida conhecimento/ inteira,
 * confere que a base não liga o ticker a nenhum playbook, e grava em analises/,
 * sem sobrescrever, o que a base tem de escopo geral: os mecanismos de cálculo e
 * as heurísticas de escopo geral, com o conceito e o modelo que cada um declara,
 * os playbooks que existem, e as notas de ativo e os eventos vigentes do ticker.
 * Não sai valor de premissa nem resultado de engine.
 *
 * O comando não classifica ativo (seção 1 do CLAUDE.md: classificação é do agente
 * e dos playbooks, com confirmação do usuário). A falta de playbook é declarada
 * por quem pede, e o arquivo gravado diz isso. O que o comando confere é só o que
 * a base registra: ticker citado em deteccao.exemplos de um playbook, ou com nota
 * de ativo ligada a um playbook, é recusado.
 *
 * Exit 0: levantamento gravado. Exit 1: base reprovada, ativo que a base liga a um
 * playbook, ou erro de gravação, com JSON no stderr e nada gravado. Exit 2: uso
 * errado.
 */
import { resolve } from 'node:path'
import { Playbook as EsquemaDePlaybook, itensDeEscopoGeral, notasDoAtivo } from '@valuation/conhecimento'
import { z } from 'zod'
import {
  BASE_E_NAO_EMPRESA,
  DataDoCalculo,
  ErroDeConhecimento,
  FUSO_DO_CALCULO,
  MENSAGENS_DE_CONHECIMENTO,
  type ProblemaDeConhecimento,
  type TextosDeCamada,
  camadasDoAtivo,
  carregarConhecimento,
  conferirCopiados,
  conferirTickersDaBase,
  copiadoDaBase,
  dataDoCalculo,
  esquemaDeCamada,
} from './cobertura'
import { Ativo } from './entrada'
import { verificarIntegridade } from './integridade'
import { ErroDeGravacao, Integridade, carimbo, gravarResultado } from './resultado'

export const FORMATO_DO_LEVANTAMENTO = 'levantamento-geral-modo-repositorio/1'

/**
 * O que o arquivo é, em vocabulário factual (RP-004) e sem os gatilhos de RP-001,
 * inclusive na negação. Há teste passando a frase pelos filtros.
 */
export const NATUREZA_DO_LEVANTAMENTO =
  'Levantamento do que a base de conhecimento tem de escopo geral, para um ativo que quem ' +
  'pediu declarou não ter playbook. Não é cálculo: não traz valor de premissa nem resultado de ' +
  'engine, e não indica ação sobre o ativo.'

/**
 * A informação de que nenhum playbook cobre o ativo (D-136), dita com a origem
 * dela: é declaração de quem pediu, e o comando diz o pouco que conferiu.
 */
export const SEM_PLAYBOOK =
  'Nenhum playbook da base foi aplicado a este ativo, e sem playbook não há cálculo (RF-203). ' +
  'Quem pediu o levantamento declarou que o ativo não tem playbook. O comando não classifica ' +
  'ativo: conferiu só que o ticker não está entre os exemplos de detecção de nenhum playbook e ' +
  'que nenhum registro da base o liga a um playbook.'

export const SITUACOES_DOS_ITENS_GERAIS = {
  com_itens:
    'Os itens listados são os mecanismos de cálculo e as heurísticas de escopo geral da base, ' +
    'com o conceito e o modelo que cada um declara. Sem playbook não há premissa a que ligar o ' +
    'item, e por isso sai o conceito, e não um campo. O modelo que um item declara diz em qual ' +
    'modelo aquele item vale, e não aponta modelo para este ativo.',
  vazia:
    'A base não tem mecanismo de cálculo nem heurística de escopo geral. Isso descreve a base ' +
    'de conhecimento, e não a empresa.',
} as const

/** As frases das camadas do ativo no levantamento, que não tem playbook nem cálculo. */
export const SITUACOES_DO_LEVANTAMENTO = {
  nota_de_ativo: {
    com_itens:
      'Consultada pelo ticker informado. Os itens listados são os registros de característica ' +
      'estrutural (RF-109) que a base liga a esse ticker sem declarar playbook.',
    vazia:
      'Consultada pelo ticker informado, e veio vazia: a base não tem registro de característica ' +
      `estrutural (RF-109) ligado a esse ticker. ${BASE_E_NAO_EMPRESA}`,
  },
  evento: {
    com_itens:
      'Consultada pelo ticker informado. Os itens listados são os eventos que a base liga a esse ' +
      'ticker e que estão vigentes na data do levantamento. Evento vencido não aparece (RF-110).',
    vazia:
      'Consultada pelo ticker informado, e veio vazia: a base não tem evento vigente ligado a ' +
      `esse ticker na data do levantamento. Evento vencido não aparece (RF-110). ${BASE_E_NAO_EMPRESA}`,
  },
} as const satisfies { nota_de_ativo: TextosDeCamada; evento: TextosDeCamada }

const ItemGeral = z.strictObject({
  tipo: z.enum(['mecanismo', 'heuristica']),
  id: copiadoDaBase('id copiado da base'),
  conceito: copiadoDaBase('conceito copiado da base').nullable(),
  modelo: copiadoDaBase('modelo copiado da base').nullable(),
})

/**
 * Schema do arquivo de levantamento. Não tem campo de fato, de premissa nem de
 * resultado de engine, e é estrito: chave a mais é recusada (D-136, não sai número).
 */
export const LevantamentoGeral = z.strictObject({
  formato: z.literal(FORMATO_DO_LEVANTAMENTO),
  natureza: z.literal(NATUREZA_DO_LEVANTAMENTO),
  levantado_em: z.string(),
  data_do_levantamento: DataDoCalculo,
  integridade: Integridade,
  ativo: Ativo,
  playbook_do_ativo: z.strictObject({
    situacao: z.literal(SEM_PLAYBOOK),
    // em ordem alfabética (RP-002)
    playbooks_da_base: z.array(copiadoDaBase('id de playbook copiado da base')),
  }),
  itens_de_escopo_geral: z
    .strictObject({ situacao: z.string(), itens: z.array(ItemGeral) })
    .superRefine((lido, ctx) => {
      const esperada =
        lido.itens.length > 0 ? SITUACOES_DOS_ITENS_GERAIS.com_itens : SITUACOES_DOS_ITENS_GERAIS.vazia
      if (lido.situacao !== esperada) {
        ctx.addIssue({
          code: 'custom',
          path: ['situacao'],
          message: 'RF-203: a situação dos itens de escopo geral não corresponde ao que a lista traz',
        })
      }
    }),
  camadas_do_ativo: z.tuple([
    esquemaDeCamada('nota_de_ativo', SITUACOES_DO_LEVANTAMENTO.nota_de_ativo),
    esquemaDeCamada('evento', SITUACOES_DO_LEVANTAMENTO.evento),
  ]),
})

export type LevantamentoGeral = z.infer<typeof LevantamentoGeral>

export type ErroDoLevantamento =
  | { erro: 'uso'; mensagem: string }
  | { erro: 'conhecimento'; mensagem: string; problemas: ProblemaDeConhecimento[] }
  | { erro: 'ativo_com_playbook'; mensagem: string; ligacoes: string[] }
  | { erro: 'gravacao'; mensagem: string }

export type SaidaDoLevantamento =
  | { ok: true; arquivo: string; levantamento: LevantamentoGeral }
  | { ok: false; erro: ErroDoLevantamento }

const USO = 'uso: bun run levantamento <ativo>, com o ticker na forma da B3, como BBAS3'

export const MENSAGEM_DE_ATIVO_COM_PLAYBOOK =
  'RF-203, D-139: a base liga este ticker a um playbook, e o levantamento geral é só para ' +
  'ativo sem playbook'

export function nomeDoLevantamento(agora: Date, ativo: string): string {
  return `${carimbo(agora)}-levantamento-geral-${ativo}.levantamento.json`
}

export function executarLevantamento(parametros: {
  raiz: string
  ativo: string
  agora: Date
}): SaidaDoLevantamento {
  const { raiz, agora } = parametros
  const ativoLido = Ativo.safeParse(parametros.ativo)
  if (!ativoLido.success) {
    return { ok: false, erro: { erro: 'uso', mensagem: `${ativoLido.error.issues[0]?.message}. ${USO}` } }
  }
  const ativo = ativoLido.data

  try {
    const conhecimento = carregarConhecimento(raiz)
    // a base passou na validação, então cada playbook passa no schema
    const playbooks = conhecimento.playbooks.map(({ documento }) => EsquemaDePlaybook.parse(documento))
    conferirTickersDaBase(ativo, conhecimento)
    const notas = notasDoAtivo(ativo, {}, conhecimento.notas)

    const ligacoes = [
      ...playbooks
        .filter((p) => (p.deteccao.exemplos ?? []).includes(ativo))
        .map((p) => `o ticker ${ativo} está entre os exemplos de detecção do playbook ${p.id}`),
      ...notas
        .filter((n) => n.playbook !== null)
        .map((n) => `o registro ${n.id} da base liga o ticker ${ativo} ao playbook ${n.playbook}`),
    ]
    if (ligacoes.length > 0) {
      return {
        ok: false,
        erro: { erro: 'ativo_com_playbook', mensagem: MENSAGEM_DE_ATIVO_COM_PLAYBOOK, ligacoes },
      }
    }

    const data = dataDoCalculo(agora)
    const itens = itensDeEscopoGeral(conhecimento.mecanismos, conhecimento.heuristicas)
    const integridade = verificarIntegridade(raiz, 'LEVANTADO')
    const levantamento = conferirCopiados(LevantamentoGeral, {
      formato: FORMATO_DO_LEVANTAMENTO,
      natureza: NATUREZA_DO_LEVANTAMENTO,
      levantado_em: agora.toISOString(),
      data_do_levantamento: { data, fuso: FUSO_DO_CALCULO },
      integridade,
      ativo,
      playbook_do_ativo: {
        situacao: SEM_PLAYBOOK,
        playbooks_da_base: playbooks.map((p) => p.id).sort((a, b) => a.localeCompare(b)),
      },
      itens_de_escopo_geral: {
        situacao: itens.length > 0 ? SITUACOES_DOS_ITENS_GERAIS.com_itens : SITUACOES_DOS_ITENS_GERAIS.vazia,
        itens,
      },
      camadas_do_ativo: camadasDoAtivo(ativo, notas, conhecimento, data, SITUACOES_DO_LEVANTAMENTO),
    })
    const arquivo = gravarResultado(raiz, nomeDoLevantamento(agora, ativo), levantamento)
    return { ok: true, arquivo, levantamento }
  } catch (erro) {
    if (erro instanceof ErroDeConhecimento) {
      return {
        ok: false,
        erro: {
          erro: 'conhecimento',
          mensagem: MENSAGENS_DE_CONHECIMENTO[erro.origem],
          problemas: erro.problemas,
        },
      }
    }
    if (erro instanceof ErroDeGravacao) return { ok: false, erro: { erro: 'gravacao', mensagem: erro.message } }
    throw erro
  }
}

/** As linhas do resumo no terminal. Só formata o que está no levantamento. */
export function linhasDoLevantamento(arquivo: string, l: LevantamentoGeral): string[] {
  return [
    `levantamento gravado em ${arquivo}`,
    `commit: ${l.integridade.commit ?? 'não verificável'}`,
    ...l.integridade.marcacoes.map((m) => `marcação: ${m}`),
    `ativo: ${l.ativo}`,
    l.playbook_do_ativo.situacao,
    `playbooks da base: ${l.playbook_do_ativo.playbooks_da_base.join(', ') || 'nenhum'}`,
    `itens de escopo geral: ${l.itens_de_escopo_geral.itens.length}. ${l.itens_de_escopo_geral.situacao}`,
    ...l.camadas_do_ativo.map((c) => `  ${c.camada}, itens: ${c.itens.length}. ${c.situacao}`),
  ]
}

function main(argumentos: string[]): number {
  if (argumentos.length !== 1) {
    console.error(JSON.stringify({ erro: 'uso', mensagem: USO }))
    return 2
  }
  const raiz = resolve(import.meta.dirname, '..', '..')
  const saida = executarLevantamento({ raiz, ativo: argumentos[0] as string, agora: new Date() })
  if (!saida.ok) {
    console.error(JSON.stringify(saida.erro, null, 2))
    return saida.erro.erro === 'uso' ? 2 : 1
  }
  for (const linha of linhasDoLevantamento(saida.arquivo, saida.levantamento)) console.log(linha)
  return 0
}

if (import.meta.main) process.exit(main(process.argv.slice(2)))
