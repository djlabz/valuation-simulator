#!/usr/bin/env bun
/**
 * Comando de cálculo do modo repositório (D-118, D-122, D-123, RF-1001).
 *
 *   bun run calcular <arquivo de entrada>
 *
 * Lê o arquivo de entrada, valida conhecimento/ inteira, confere playbook e
 * modelo, monta a cobertura por camada (RF-126, D-139), monta a entrada da engine,
 * roda o ponto único validado, lê as premissas BLOQUEANTES em aberto, confere a
 * integridade do repositório e grava o resultado em analises/, sem sobrescrever.
 *
 * Exit 0: resultado gravado. Exit 1: erro de entrada, de conhecimento, de premissa,
 * de regra dura, de leitura das premissas de interpretação ou de gravação, com JSON
 * no stderr e nada gravado. Exit 2: uso errado.
 *
 * Este arquivo e os módulos ao lado fazem I/O e leem o relógio de propósito: a
 * pureza é da engine (RF-501), e o comando é quem fala com o disco e com o git.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { isAbsolute, join, relative, resolve } from 'node:path'
import {
  ErroDePremissa,
  ErroDeRegraDura,
  R_102,
  R_103,
  R_104,
  R_105,
  R_106,
  VERSAO_ENGINE_DDM,
  executarDdm,
} from '@valuation/dominio'
import { z } from 'zod'
import { ErroDeLeituraDePremissas, bloqueantesAbertas } from './bloqueantes'
import {
  ErroDeConhecimento,
  FUSO_DO_CALCULO,
  MENSAGENS_DE_CONHECIMENTO,
  type ProblemaDeConhecimento,
  carregarConhecimento,
  conferirRestricaoDeModelo,
  dataDoCalculo,
  montarCobertura,
} from './cobertura'
import { Cabecalho, ErroDeEntrada, type Problema, carregarPlaybook, montarEntrada } from './entrada'
import { verificarIntegridade } from './integridade'
import { traducaoDeBancos } from './mapa'
import {
  AVISO_BLOQUEANTES,
  ErroDeGravacao,
  FORMATO,
  NATUREZA,
  type ResultadoDoComando,
  esquemaDoResultadoPara,
  gravarResultado,
  nomeDoArquivo,
} from './resultado'

/**
 * Pares playbook e modelo que o comando sabe rodar. A ddm de bancos roda por
 * executarDdm, e só por ele (D-121, D-124), com a tradução pelo mapa
 * campos_da_engine do playbook (D-140, D-141). A fcff_por_concessao fica fora até
 * existir regra de tradução entre o playbook de transmissão e a entrada da engine,
 * e o ponto único dela (D-123).
 */
const IMPLEMENTACOES = {
  'bancos-b3': {
    ddm: {
      engine: 'ddm' as const,
      versao_engine: VERSAO_ENGINE_DDM,
      traduzir: traducaoDeBancos,
      executar: executarDdm,
      // a ordem em que executarDdm roda: R-104 e R-105 antes da engine, as outras três depois
      regras_duras_executadas: [R_104, R_105, R_102, R_103, R_106],
      arquivo_premissas: 'docs/premissas-de-interpretacao-ddm.md',
    },
  },
} as const

export type ErroDoComando =
  | { erro: 'uso'; mensagem: string }
  | { erro: 'entrada'; problemas: Problema[] }
  | { erro: 'conhecimento'; mensagem: string; problemas: ProblemaDeConhecimento[] }
  | { erro: 'premissa'; campo: string; mensagem: string }
  | { erro: 'regra_dura'; regra: string; mensagem: string; motivo: string }
  | { erro: 'calculo'; mensagem: string }
  | { erro: 'premissas_de_interpretacao'; mensagem: string }
  | { erro: 'gravacao'; mensagem: string }

export type Saida =
  | { ok: true; arquivo: string; resultado: ResultadoDoComando }
  | { ok: false; erro: ErroDoComando }

function falha(erro: ErroDoComando): Saida {
  return { ok: false, erro }
}

function caminhoParaExibir(raiz: string, arquivo: string): string {
  const rel = relative(raiz, arquivo)
  return rel.startsWith('..') || isAbsolute(rel) ? arquivo : rel
}

export function executarComando(parametros: {
  raiz: string
  arquivoDeEntrada: string
  agora: Date
}): Saida {
  const { raiz, agora } = parametros
  const arquivo = resolve(parametros.arquivoDeEntrada)

  let bytes: Buffer
  try {
    bytes = readFileSync(arquivo)
  } catch {
    return falha({ erro: 'uso', mensagem: `não consegui ler ${parametros.arquivoDeEntrada}` })
  }
  const sha256 = createHash('sha256').update(bytes).digest('hex')

  let bruto: unknown
  try {
    bruto = JSON.parse(bytes.toString('utf8'))
  } catch (erro) {
    return falha({
      erro: 'entrada',
      problemas: [{ caminho: '(arquivo)', mensagem: `JSON inválido: ${(erro as Error).message}` }],
    })
  }

  const cabecalho = Cabecalho.safeParse(bruto)
  if (!cabecalho.success) {
    return falha({
      erro: 'entrada',
      problemas: cabecalho.error.issues.map((i) => ({
        caminho: i.path.map(String).join('.') || '(arquivo)',
        mensagem: i.message,
      })),
    })
  }
  const { playbook: idPlaybook, modelo, ativo } = cabecalho.data

  try {
    // RF-101, D-139: a base inteira é validada antes de qualquer leitura dela. Se
    // algo reprova, nada é calculado: item malformado sumiria da cobertura em
    // silêncio, e a camada sairia menor do que a base diz
    const conhecimento = carregarConhecimento(raiz)
    const playbook = carregarPlaybook(conhecimento.playbooks, idPlaybook)
    if (!playbook.modelos_habilitados.includes(modelo)) {
      return falha({
        erro: 'entrada',
        problemas: [
          {
            caminho: 'modelo',
            mensagem:
              `RF-206: o modelo "${modelo}" não está entre os habilitados no playbook ` +
              `${idPlaybook}: ${playbook.modelos_habilitados.join(', ')}`,
          },
        ],
      })
    }
    // RF-126: a cobertura sai antes do cálculo. Identificador da base que os
    // filtros recusam aborta aqui, sem número calculado (D-139)
    const data = dataDoCalculo(agora)
    const { cobertura, notas } = montarCobertura({ conhecimento, playbook, modelo, ativo, data })
    // RF-109, RF-206: nota do ativo que restringe os modelos vale no cálculo
    if (ativo !== undefined) conferirRestricaoDeModelo(notas, modelo, ativo)

    const doPlaybook = (IMPLEMENTACOES as Record<string, Record<string, (typeof IMPLEMENTACOES)['bancos-b3']['ddm']>>)[
      idPlaybook
    ]
    const implementacao = doPlaybook?.[modelo]
    if (implementacao === undefined) {
      return falha({
        erro: 'entrada',
        problemas: [
          {
            caminho: 'modelo',
            mensagem:
              `D-123: o comando ainda não calcula "${modelo}" para o playbook ${idPlaybook}. ` +
              'Hoje ele roda só a ddm de bancos-b3',
          },
        ],
      })
    }

    // D-141: a forma da entrada da engine com os nomes do playbook. Playbook sem
    // o mapa, ou com mapa que não serve à engine, para aqui
    const traducao = implementacao.traduzir(playbook)
    const montada = montarEntrada(bruto, playbook, traducao.formaDaEntrada)

    // As BLOQUEANTES antes do cálculo: se o arquivo de premissas não puder ser
    // lido, nada é calculado e nada é gravado (falha fechada, D-123)
    let textoPremissas: string
    try {
      textoPremissas = readFileSync(join(raiz, implementacao.arquivo_premissas), 'utf8')
    } catch (erro) {
      throw new ErroDeLeituraDePremissas(
        implementacao.arquivo_premissas,
        `não consegui ler o arquivo (${(erro as NodeJS.ErrnoException).code ?? 'erro de leitura'})`,
      )
    }
    const abertas = bloqueantesAbertas(textoPremissas, implementacao.arquivo_premissas)

    const { resultado: daEngine, limites_declarados } = implementacao.executar(
      traducao.paraAEngine(montada.entrada),
      traducao.nomesDaEntrada,
    )
    const integridade = verificarIntegridade(raiz)

    const resultado = esquemaDoResultadoPara(playbook).parse({
      formato: FORMATO,
      natureza: NATUREZA,
      calculado_em: agora.toISOString(),
      data_do_calculo: { data, fuso: FUSO_DO_CALCULO },
      entrada: { arquivo: caminhoParaExibir(raiz, arquivo), sha256 },
      integridade,
      ativo: ativo ?? null,
      playbook: { id: playbook.id, versao: playbook.versao },
      modelo,
      cobertura_por_camada: cobertura,
      engine: { nome: implementacao.engine, versao: implementacao.versao_engine },
      regras_duras_executadas: [...implementacao.regras_duras_executadas],
      premissas_de_interpretacao: {
        arquivo: implementacao.arquivo_premissas,
        aviso: AVISO_BLOQUEANTES,
        bloqueantes_abertas: abertas,
      },
      fatos: montada.fatos,
      premissas_do_usuario: { origem: 'informado pelo usuário', valores: montada.premissas_do_usuario },
      limites_declarados,
      resultado: traducao.paraOResultado(daEngine),
    })
    const caminho = gravarResultado(raiz, nomeDoArquivo(agora, idPlaybook, modelo, sha256), resultado)
    return { ok: true, arquivo: caminho, resultado }
  } catch (erro) {
    if (erro instanceof ErroDeEntrada) return falha({ erro: 'entrada', problemas: erro.problemas })
    if (erro instanceof ErroDeConhecimento) {
      return falha({
        erro: 'conhecimento',
        mensagem: MENSAGENS_DE_CONHECIMENTO[erro.origem],
        problemas: erro.problemas,
      })
    }
    if (erro instanceof z.ZodError) {
      return falha({
        erro: 'entrada',
        problemas: erro.issues.map((i) => ({
          caminho: i.path.map(String).join('.') || '(entrada)',
          mensagem: i.message,
        })),
      })
    }
    if (erro instanceof ErroDeRegraDura) {
      return falha({ erro: 'regra_dura', regra: erro.regra, mensagem: erro.message, motivo: erro.motivo })
    }
    if (erro instanceof ErroDePremissa) {
      return falha({ erro: 'premissa', campo: erro.campo, mensagem: erro.message })
    }
    if (erro instanceof ErroDeLeituraDePremissas) {
      return falha({ erro: 'premissas_de_interpretacao', mensagem: erro.message })
    }
    if (erro instanceof ErroDeGravacao) return falha({ erro: 'gravacao', mensagem: erro.message })
    if (erro instanceof RangeError || erro instanceof TypeError) {
      // aritmética recusada pelos tipos de dinheiro: divisor zero, texto que não é decimal
      return falha({ erro: 'calculo', mensagem: erro.message })
    }
    throw erro
  }
}

/** As linhas do resumo no terminal sobre o ativo e as camadas. Só formata o que está no resultado. */
export function linhasDaCobertura(
  ativo: string | null,
  data: string,
  camadas: readonly { camada: string; consultada: boolean; situacao: string; itens: readonly unknown[] }[],
): string[] {
  return [
    `ativo: ${ativo ?? 'não informado'}`,
    `cobertura por camada, na data ${data} do horário de Brasília:`,
    ...camadas.map((c) =>
      c.consultada
        ? `  ${c.camada}, itens: ${c.itens.length}. ${c.situacao}`
        : `  ${c.camada}. ${c.situacao}`,
    ),
  ]
}

/** As linhas do resumo no terminal sobre os limites declarados (RF-509, D-145), com o texto inteiro. */
export function linhasDosLimites(limites: readonly { id: string; texto: string }[]): string[] {
  return [
    'limites declarados, o que a conta não conferiu ou não modelou:',
    ...limites.map((l) => `  ${l.id}. ${l.texto}`),
  ]
}

function main(argumentos: string[]): number {
  if (argumentos.length !== 1) {
    console.error(JSON.stringify({ erro: 'uso', mensagem: 'uso: bun run calcular <arquivo de entrada>' }))
    return 2
  }
  const raiz = resolve(import.meta.dirname, '..', '..')
  const saida = executarComando({ raiz, arquivoDeEntrada: argumentos[0] as string, agora: new Date() })
  if (!saida.ok) {
    console.error(JSON.stringify(saida.erro, null, 2))
    return saida.erro.erro === 'uso' ? 2 : 1
  }
  const r = saida.resultado
  console.log(`resultado gravado em ${saida.arquivo}`)
  console.log(`commit: ${r.integridade.commit ?? 'não verificável'}`)
  for (const marcacao of r.integridade.marcacoes) console.log(`marcação: ${marcacao}`)
  for (const linha of linhasDaCobertura(r.ativo, r.data_do_calculo.data, r.cobertura_por_camada)) {
    console.log(linha)
  }
  console.log(`premissas de interpretação: ${r.premissas_de_interpretacao.arquivo}`)
  console.log(r.premissas_de_interpretacao.aviso)
  for (const p of r.premissas_de_interpretacao.bloqueantes_abertas) {
    console.log(`  BLOQUEANTE ${p.id}. ${p.titulo} Estado: ${p.estado}`)
  }
  for (const linha of linhasDosLimites(r.limites_declarados)) console.log(linha)
  return 0
}

if (import.meta.main) process.exit(main(process.argv.slice(2)))
