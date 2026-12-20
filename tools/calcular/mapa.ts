import {
  ErroDeNomesDaDdm,
  type NomesDaEntradaDdm,
  type NomesDoResultadoDdm,
  PAPEIS_DE_ENTRADA_DDM,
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
  /** O resultado da engine com as chaves de cada ano pelos nomes do playbook. */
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
