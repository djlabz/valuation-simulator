import {
  ErroDeNomesDaDdm,
  ExigenciaCapitalPrincipal,
  type NomesDaEntradaDdm,
  type NomesDoResultadoDdm,
  PAPEIS_DE_ENTRADA_DDM,
  PAPEIS_OPCIONAIS_DE_ENTRADA_DDM,
  PAPEIS_OPCIONAIS_DE_RESULTADO_DDM,
  type ResultadoDdm,
  chavesDoAnoDdm,
  esquemaDeEntradaDdm,
  esquemaDeResultadoDdm,
} from '@valuation/dominio'
import type { z } from 'zod'
import { ErroDeEntrada, type Playbook } from './entrada'

/**
 * A tradução entre os nomes do playbook e os nomes pelo papel da engine ddm (D-140,
 * D-141), pelo mapa `campos_da_engine` do playbook.
 *
 * A tradução é pelo campo, nunca por troca de texto (D-141, item 5): o schema de
 * entrada é montado pela engine com o nome de cada campo do playbook, e as chaves,
 * os caminhos de erro e as mensagens já nascem com esses nomes. A entrada vai para
 * a engine com as chaves trocadas uma a uma, e o resultado volta com as chaves de
 * cada ano trocadas uma a uma, na ordem da engine.
 *
 * O grupo opcional do capital disponível (D-142) entra pela presença dos nomes dele
 * no mapa: com os três, a entrada exige o campo do playbook que faz o papel e cada
 * ano do resultado ganha as duas chaves; sem nenhum, tudo é como na D-141. O mapa
 * com parte do grupo é recusado aqui também, e não só no schema do playbook.
 *
 * O ponto único de um playbook pode pedir campo que a engine não consome. Em bancos-b3 é a
 * exigência de capital principal, e quem a soma à tradução é `traducaoDeBancos` (D-145).
 *
 * Nada aqui escolhe valor: campo ausente continua ausente e reprova onde reprovava
 * (RF-401, RP-003).
 */
export interface TraducaoDaDdm {
  /** A forma da entrada da engine, com as chaves e as mensagens pelos nomes do playbook. */
  formaDaEntrada: Record<string, z.ZodType>
  /** Valida a entrada pelos nomes do playbook e troca as chaves pelos papéis. */
  paraAEngine(entradaPeloPlaybook: Record<string, unknown>): Record<string, unknown>
  /**
   * O mapa de entrada, para o executarDdm rotular a conversão dos decimais com os
   * nomes do playbook, depois do R-104 (D-141, item 5).
   */
  nomesDaEntrada: NomesDaEntradaDdm
  /**
   * O resultado da engine com as chaves de cada ano pelos nomes do playbook. Serve
   * às duas portas da engine: o da porta com capital disponível tem as chaves do
   * outro e mais duas.
   */
  paraOResultado(resultado: ResultadoDdm): Record<string, unknown>
  /** O schema do resultado da engine pelos nomes do playbook. */
  esquemaDoResultado: z.ZodType
}

function problemaDoPlaybook(playbook: Playbook, mensagem: string): ErroDeEntrada {
  return new ErroDeEntrada([{ caminho: 'playbook', mensagem: `playbook ${playbook.id}: ${mensagem}` }])
}

/**
 * Monta a tradução pelo mapa da ddm. Sem o mapa, ou com um mapa que dá o mesmo nome
 * a dois campos da engine, recusa: o comando não calcula e não grava (D-141, item 4).
 */
export function traducaoDaDdm(playbook: Playbook): TraducaoDaDdm {
  const mapa = playbook.campos_da_engine?.ddm
  if (mapa === undefined) {
    throw problemaDoPlaybook(
      playbook,
      'D-140, D-141: habilita a ddm e não diz, em campos_da_engine, qual campo seu faz cada ' +
        'papel da engine. Sem o mapa o comando não calcula',
    )
  }
  const nomesDaEntrada: NomesDaEntradaDdm = mapa.entrada
  const nomesDoResultado: NomesDoResultadoDdm = mapa.resultado

  // D-142: o grupo opcional entra inteiro ou não entra. O schema do playbook já
  // recusa o mapa pela metade; a conferência se repete aqui porque quem monta a
  // entrada e o resultado é este módulo, e um grupo só de entrada calcularia com o
  // capital disponível e esconderia as duas chaves dele no resultado
  const doGrupo = [
    ...PAPEIS_OPCIONAIS_DE_ENTRADA_DDM.map((papel) => [`entrada.${papel}`, nomesDaEntrada[papel]] as const),
    ...PAPEIS_OPCIONAIS_DE_RESULTADO_DDM.map((papel) => [`resultado.${papel}`, nomesDoResultado[papel]] as const),
  ]
  const presentes = doGrupo.filter(([, nome]) => nome !== undefined).map(([papel]) => papel)
  if (presentes.length > 0 && presentes.length < doGrupo.length) {
    throw problemaDoPlaybook(
      playbook,
      'D-142: o grupo opcional da engine ddm entra inteiro ou não entra no mapa. São ' +
        `${doGrupo.map(([papel]) => papel).join(', ')}, e o mapa traz só ${presentes.join(', ')}`,
    )
  }

  let esquemaDeEntrada: ReturnType<typeof esquemaDeEntradaDdm>
  let chavesDoAno: [string, string][]
  let esquemaDoResultado: z.ZodType
  try {
    esquemaDeEntrada = esquemaDeEntradaDdm(nomesDaEntrada)
    chavesDoAno = chavesDoAnoDdm(nomesDoResultado)
    esquemaDoResultado = esquemaDeResultadoDdm(nomesDoResultado)
  } catch (erro) {
    if (erro instanceof ErroDeNomesDaDdm) throw problemaDoPlaybook(playbook, erro.message)
    throw erro
  }

  // de nome do playbook para papel; campo que não é papel fica com o nome que tem
  const papelDoNome = new Map<string, string>(
    PAPEIS_DE_ENTRADA_DDM.map((papel) => [nomesDaEntrada[papel] ?? papel, papel]),
  )
  // papel opcional só entra na tradução quando o mapa lhe dá nome (D-142)
  for (const papel of PAPEIS_OPCIONAIS_DE_ENTRADA_DDM) {
    const nome = nomesDaEntrada[papel]
    if (nome !== undefined) papelDoNome.set(nome, papel)
  }

  return {
    formaDaEntrada: esquemaDeEntrada.shape as Record<string, z.ZodType>,
    paraAEngine(entradaPeloPlaybook) {
      // o schema com os nomes do playbook: estrutura, tamanho das listas e valores
      // positivos, com o caminho e a mensagem pelo nome do playbook
      const validada = esquemaDeEntrada.parse(entradaPeloPlaybook) as Record<string, unknown>
      const pelosPapeis: Record<string, unknown> = {}
      for (const [chave, valor] of Object.entries(validada)) {
        pelosPapeis[papelDoNome.get(chave) ?? chave] = valor
      }
      // os decimais são convertidos pelo executarDdm, depois do R-104, com o
      // rótulo pelo nome do playbook (nomesDaEntrada)
      return pelosPapeis
    },
    nomesDaEntrada,
    paraOResultado(resultado) {
      return {
        ...resultado,
        anos: resultado.anos.map((ano) => {
          const doAno = ano as Record<string, unknown>
          return Object.fromEntries(chavesDoAno.map(([campo, chave]) => [chave, doAno[campo]]))
        }),
      }
    },
    esquemaDoResultado,
  }
}

/**
 * O campo do ponto único de bancos-b3 que a engine não consome (D-145). Não é papel do mapa:
 * tem o mesmo nome no playbook e no ponto único, como a cobertura das provisões em
 * seguradoras.
 */
const EXIGENCIA = 'exigencia_capital_principal'

/**
 * A tradução da ddm para bancos-b3 (D-145): a do mapa, mais a exigência de capital principal.
 * A exigência entra na forma da entrada, então o arquivo de entrada a pede como fato com
 * procedência e o resultado a registra em `fatos`; quem a tira antes da engine é o
 * executarDdm, depois de conferir a R-105.
 *
 * Recusa dois mapas que o schema do playbook deixa passar. Sem o grupo do capital
 * disponível, a retenção não teria contra que capital ser medida. E com um papel da engine
 * apontado para a exigência, o mesmo campo alimentaria a engine e a regra que a confere.
 */
export function traducaoDeBancos(playbook: Playbook): TraducaoDaDdm {
  const daEngine = traducaoDaDdm(playbook)
  if (daEngine.nomesDaEntrada.capital_disponivel_inicial === undefined) {
    throw problemaDoPlaybook(
      playbook,
      'D-145: o mapa da ddm não declara o grupo do capital disponível, e em bancos a retenção é ' +
        'medida contra o capital principal. Sem o grupo o comando não calcula',
    )
  }
  if (Object.hasOwn(daEngine.formaDaEntrada, EXIGENCIA)) {
    throw problemaDoPlaybook(
      playbook,
      `D-145: o mapa da ddm aponta um papel da engine para ${EXIGENCIA}, que a engine não consome. ` +
        'Quem a consome são a R-105 e a R-106',
    )
  }
  return {
    ...daEngine,
    formaDaEntrada: { ...daEngine.formaDaEntrada, [EXIGENCIA]: ExigenciaCapitalPrincipal },
    paraAEngine({ [EXIGENCIA]: exigencia, ...daConta }) {
      // sai daqui ao lado dos papéis, para o ponto único, e não para a engine
      return { ...daEngine.paraAEngine(daConta), [EXIGENCIA]: exigencia }
    },
  }
}
