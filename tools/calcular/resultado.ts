import { closeSync, mkdirSync, openSync, unlinkSync, writeSync } from 'node:fs'
import { join } from 'node:path'
import { LimiteDeclarado } from '@valuation/dominio'
import { z } from 'zod'
import { CoberturaPorCamada, DataDoCalculo } from './cobertura'
import { Ativo, Procedencia, type Playbook, gruposDoPlaybook } from './entrada'
import type { LevantamentoGeral } from './levantamento'
import { traducaoDeBancos } from './mapa'

/**
 * O arquivo de resultado do comando de cálculo (D-123).
 *
 * Não é o snapshot do RF-801: não tem cotação congelada nem a emenda de
 * procedência. Carrega o que a D-118 e a D-123 pedem para quem lê o arquivo sem o
 * agente na frente: o que o número é, se o código mudou, e quais premissas de
 * interpretação deixam o resultado sem confiança.
 */

/**
 * O que o número é, em vocabulário factual (RP-004). Escrita sem os gatilhos de
 * RP-001, inclusive na negação: impresso fora de contexto, um "não é preço-alvo"
 * ainda leva a palavra. Há teste passando a frase pelo filtro valorativo e pela
 * lista de gatilhos.
 */
export const NATUREZA =
  'Número que a engine calculou a partir dos fatos com procedência e das premissas ' +
  'informadas pelo usuário. Muda quando qualquer premissa muda, e não indica ação sobre o ativo.'

export const AVISO_BLOQUEANTES =
  'O resultado não é confiável enquanto houver premissa BLOQUEANTE aberta (D-105).'

/**
 * Versão 2 desde a D-139: o resultado ganhou `ativo`, `data_do_calculo` e
 * `cobertura_por_camada`. Versão 3 desde a D-145: ganhou `limites_declarados`, obrigatório.
 * Arquivo de versão anterior não passa por este schema.
 */
export const FORMATO = 'resultado-modo-repositorio/3'

const fato = <T extends z.ZodType>(valor: T) => z.strictObject({ valor, procedencia: Procedencia })

const Bloqueante = z.strictObject({ id: z.string(), titulo: z.string(), estado: z.string() })

export const Integridade = z.strictObject({
  repositorio_git: z.boolean(),
  commit: z.string().nullable(),
  commit_em_branch_remota: z.boolean().nullable(),
  codigo_ou_conhecimento_modificado: z.boolean().nullable(),
  arquivos_modificados: z.array(z.string()),
  arquivos_com_alteracao_escondida: z.array(z.string()),
  arquivos_com_conteudo_diferente_do_commit: z.array(z.string()),
  marcacoes: z.array(z.string()),
})

/**
 * Schema do arquivo de resultado, montado para o playbook do cálculo (D-141). Os
 * valores de fato e de premissa já passaram pelo schema da engine na entrada, e
 * aqui o schema da engine é reaplicado campo a campo, nos nomes do playbook, para o
 * arquivo não aceitar nada que a engine não aceitaria. A divisão entre fato e
 * premissa é a do playbook, a mesma que a montagem da entrada usa.
 */
export function esquemaDoResultadoDoComando(partes: {
  formaDaEntrada: Record<string, z.ZodType>
  camposDeFato: readonly string[]
  esquemaDoResultado: z.ZodType
}) {
  const { formaDaEntrada, camposDeFato, esquemaDoResultado } = partes
  const ehFato = (campo: string) => camposDeFato.includes(campo)
  return z.strictObject({
    formato: z.literal(FORMATO),
    natureza: z.literal(NATUREZA),
    calculado_em: z.string(),
    // D-139: a data contra a qual a validade do evento foi comparada (RF-110)
    data_do_calculo: DataDoCalculo,
    entrada: z.strictObject({ arquivo: z.string(), sha256: z.string().regex(/^[0-9a-f]{64}$/) }),
    integridade: Integridade,
    // D-139: o ticker como o arquivo de entrada informou, ou null quando não informou
    ativo: Ativo.nullable(),
    playbook: z.strictObject({ id: z.string(), versao: z.string() }),
    modelo: z.literal('ddm'),
    // RF-126: o que cada camada de conhecimento trouxe para este cálculo
    cobertura_por_camada: CoberturaPorCamada,
    engine: z.strictObject({ nome: z.literal('ddm'), versao: z.string() }),
    regras_duras_executadas: z.array(z.string()).min(1),
    premissas_de_interpretacao: z.strictObject({
      arquivo: z.string(),
      aviso: z.literal(AVISO_BLOQUEANTES),
      bloqueantes_abertas: z.array(Bloqueante),
    }),
    fatos: z.strictObject(
      Object.fromEntries(
        Object.entries(formaDaEntrada)
          .filter(([campo]) => ehFato(campo))
          .map(([campo, esquema]) => [campo, fato(esquema)]),
      ),
    ),
    premissas_do_usuario: z.strictObject({
      origem: z.literal('informado pelo usuário'),
      valores: z.strictObject(
        Object.fromEntries(Object.entries(formaDaEntrada).filter(([campo]) => !ehFato(campo))),
      ),
    }),
    // RF-509, D-145: o que a conta não conferiu, ao lado do número. Lista vazia é recusada:
    // diria que nada ficou de fora
    limites_declarados: z.array(LimiteDeclarado).min(1),
    resultado: esquemaDoResultado,
  })
}

export type ResultadoDoComando = z.infer<ReturnType<typeof esquemaDoResultadoDoComando>>

/**
 * O schema do arquivo de resultado da ddm de bancos, pelo mapa do playbook (D-141). É o único
 * par que o comando roda (D-123), e a tradução é a dele, com a exigência em `fatos` (D-145).
 */
export function esquemaDoResultadoPara(playbook: Playbook) {
  const traducao = traducaoDeBancos(playbook)
  return esquemaDoResultadoDoComando({
    formaDaEntrada: traducao.formaDaEntrada,
    camposDeFato: gruposDoPlaybook(playbook, Object.keys(traducao.formaDaEntrada)).camposDeFato,
    esquemaDoResultado: traducao.esquemaDoResultado,
  })
}

function doisDigitos(n: number): string {
  return String(n).padStart(2, '0')
}

/** AAAAMMDD-HHMMSS em UTC, para o nome não depender do fuso de quem roda. */
export function carimbo(agora: Date): string {
  return (
    `${agora.getUTCFullYear()}${doisDigitos(agora.getUTCMonth() + 1)}${doisDigitos(agora.getUTCDate())}` +
    `-${doisDigitos(agora.getUTCHours())}${doisDigitos(agora.getUTCMinutes())}${doisDigitos(agora.getUTCSeconds())}`
  )
}

export function nomeDoArquivo(agora: Date, playbook: string, modelo: string, sha256: string): string {
  return `${carimbo(agora)}-${playbook}-${modelo}-${sha256.slice(0, 8)}.resultado.json`
}

export class ErroDeGravacao extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeGravacao'
  }
}

/**
 * Grava em analises/, em modo exclusivo: se o arquivo já existe, falha em vez de
 * sobrescrever (RF-804). Devolve o caminho relativo à raiz. Serve ao resultado do
 * cálculo e ao levantamento geral (D-139), e quem chama já passou o objeto pelo
 * schema dele.
 */
export function gravarResultado(
  raiz: string,
  nome: string,
  resultado: ResultadoDoComando | LevantamentoGeral,
): string {
  const pasta = join(raiz, 'analises')
  const codigo = (erro: unknown) => (erro as NodeJS.ErrnoException).code ?? 'erro de disco'
  try {
    mkdirSync(pasta, { recursive: true })
  } catch (erro) {
    throw new ErroDeGravacao(`não consegui criar a pasta analises/ (${codigo(erro)})`)
  }
  const relativo = join('analises', nome)
  const absoluto = join(raiz, relativo)
  let fd: number
  try {
    fd = openSync(absoluto, 'wx')
  } catch (erro) {
    if (codigo(erro) === 'EEXIST') {
      throw new ErroDeGravacao(`RF-804: ${relativo} já existe, e o comando não sobrescreve resultado`)
    }
    throw new ErroDeGravacao(`não consegui criar ${relativo} (${codigo(erro)})`)
  }
  // O arquivo foi criado por esta execução, pela abertura exclusiva acima, e
  // ficaria vazio ou pela metade: apaga só ele (revisão da PR #19). Falha ao
  // fechar ou ao apagar não troca o ErroDeGravacao por exceção crua, e a mensagem
  // diz se o arquivo foi apagado ou ficou incompleto (revisão da PR #20)
  const falhar = (etapa: 'a escrita' | 'o fechamento', erro: unknown): never => {
    if (etapa === 'a escrita') {
      try {
        closeSync(fd)
      } catch {
        // o fechamento que falha aqui não muda nada: o arquivo vai ser apagado
      }
    }
    let falhaAoApagar: unknown = null
    try {
      unlinkSync(absoluto)
    } catch (e) {
      falhaAoApagar = e
    }
    throw new ErroDeGravacao(
      falhaAoApagar === null
        ? `${etapa} de ${relativo} falhou, e o arquivo foi apagado (${codigo(erro)})`
        : `${etapa} de ${relativo} falhou, e o arquivo ficou incompleto em ${relativo}, sem ser apagado ` +
            `(${codigo(erro)}; ao apagar, ${codigo(falhaAoApagar)})`,
    )
  }
  // writeSync pode gravar menos bytes do que recebeu sem lançar, por disco cheio ou
  // limite de tamanho, e o arquivo ficaria pela metade com o comando dizendo que
  // gravou. Escreve até o fim, e escrita que não avança vira falha, com a limpeza
  // de sempre (revisão da PR #35)
  const conteudo = Buffer.from(`${JSON.stringify(resultado, null, 2)}\n`, 'utf8')
  try {
    let escritos = 0
    while (escritos < conteudo.length) {
      const agora = writeSync(fd, conteudo, escritos)
      if (agora <= 0) throw Object.assign(new Error('escrita sem avanço'), { code: 'ESCRITA_INCOMPLETA' })
      escritos += agora
    }
  } catch (erro) {
    falhar('a escrita', erro)
  }
  try {
    closeSync(fd)
  } catch (erro) {
    falhar('o fechamento', erro)
  }
  return relativo
}
