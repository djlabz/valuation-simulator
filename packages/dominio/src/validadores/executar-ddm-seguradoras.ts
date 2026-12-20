import { z } from 'zod'
import {
  EntradaDdmComCapitalDisponivel,
  type NomesDaEntradaDdm,
  ResultadoDdmComCapitalDisponivel,
  calcularDdmComCapitalDisponivel,
  conferirConversaoDaEntradaDdmComCapitalDisponivel,
} from '../engines/ddm'
import { validarCapitalDepoisDoDividendo } from './capital-depois-do-dividendo'
import { CoberturaDasProvisoesTecnicas, validarCoberturaDasProvisoes } from './cobertura-das-provisoes'
import { R_304, validarCrescimentoMenorQueKe } from './crescimento-menor-que-ke'
import { R_306, validarRetencaoRegulatoria } from './retencao-regulatoria'
import { validarSolvenciaMinima } from './solvencia-minima'
import { R_305, validarSpreadROEKe } from './spread-roe-ke'

/**
 * RF-502, a entrada do ponto único de seguradoras-b3: a da engine com capital
 * disponível, mais a cobertura das provisões técnicas na data-base, que é fato e
 * não entra na engine (D-142, item 6). Objeto estrito: a entrada de bancos, sem
 * capital disponível e sem cobertura, não passa aqui.
 */
export const EntradaDdmSeguradoras = EntradaDdmComCapitalDisponivel.safeExtend({
  cobertura_provisoes_tecnicas: CoberturaDasProvisoesTecnicas,
})

/** Um limite declarado: o que o cálculo não conferiu ou não modelou, com texto fixo (RF-509). */
export const LimiteDeclarado = z.strictObject({ id: z.string(), texto: z.string() })

export type LimiteDeclarado = z.infer<typeof LimiteDeclarado>

/**
 * Os três limites que todo resultado de seguradoras-b3 leva (D-140 itens 4 e 5,
 * D-142 item 7). O texto é fixo e não depende da entrada: não é juízo sobre a
 * companhia, é o que esta conta não faz. O arquivo de premissas de seguradoras
 * lista os mesmos três.
 *
 * A lista e cada registro são congelados (revisão do PR 41). `readonly` só vale no
 * tipo: sem o congelamento, quem importasse a lista trocava o texto de um registro,
 * e todo resultado seguinte do processo saía com o limite trocado, com as seis regras
 * passando. O resultado leva cópias, que são de quem chamou.
 */
export const LIMITES_DECLARADOS_DE_SEGURADORAS: readonly Readonly<LimiteDeclarado>[] = Object.freeze([
  Object.freeze({
    id: 'cobertura_depois_do_dividendo',
    texto:
      'A cobertura das provisões técnicas depois do dividendo, nos anos do horizonte, não foi ' +
      'conferida. Ela depende dos ativos garantidores e das provisões técnicas de cada ano, que ' +
      'o cálculo não projeta (Resolução CNSP 432/2021, art. 75).',
  }),
  Object.freeze({
    id: 'medida_preventiva_da_susep',
    texto:
      'A Susep pode exigir capital acima do capital mínimo requerido e limitar dividendo por ' +
      'medida preventiva (Resolução CNSP 444/2022, art. 5º). É decisão caso a caso, e o cálculo ' +
      'não a modela.',
  }),
  Object.freeze({
    id: 'perpetuidade_sem_cmr',
    texto:
      'Depois do horizonte não há capital mínimo requerido projetado. A condição de patrimônio ' +
      'líquido ajustado de pelo menos o capital mínimo requerido foi conferida em cada ano do ' +
      'horizonte e não foi conferida na perpetuidade.',
  }),
])

/** RF-502, a saída do ponto único de seguradoras-b3. */
export const ResultadoDdmSeguradoras = z.strictObject({
  resultado: ResultadoDdmComCapitalDisponivel,
  limites_declarados: z.array(LimiteDeclarado),
})

export type ResultadoDdmSeguradoras = z.infer<typeof ResultadoDdmSeguradoras>

/**
 * Ponto único da ddm para seguradoras-b3 (D-142, item 5): validadores de entrada,
 * engine com capital disponível, guardas de saída, nessa ordem, com lista fixa.
 * Função pura, como a engine. Não recebe opção de pular regra nem de escolher a
 * lista (RF-508), e a forma da entrada amarra o caminho: sem capital disponível e
 * sem cobertura das provisões a entrada não passa do schema.
 *
 * A ordem, que é a do executarDdm de bancos:
 * 1. schema de entrada, para estrutura quebrada falhar como estrutura;
 * 2. R-301, índice de solvência de pelo menos 1 em todo ano;
 * 3. R-302, cobertura das provisões técnicas na data-base;
 * 4. R-304, crescimento da perpetuidade menor que o Ke;
 * 5. conversão dos decimais, com o rótulo de cada campo;
 * 6. engine;
 * 7. R-303, PLA depois do dividendo de pelo menos o CMR em todo ano;
 * 8. R-306, dividendo até o lucro menos a retenção;
 * 9. R-305, mesma base na entrada e no resultado.
 *
 * As regras de entrada vêm antes da conversão (revisão do PR 41). A conversão não só
 * lê os decimais: ela calcula um mais Ke e exige que seja positivo. Rodando primeiro,
 * com Ke "-1" a entrada saía com o RangeError dela, e não com a recusa da R-304, que
 * é a que diz a regra, os valores e o motivo (RF-507).
 *
 * `nomes` é o mapa de entrada do playbook (D-141) e só muda o rótulo das mensagens
 * de valor que não é decimal: o da conversão e o do índice de solvência, que a R-301
 * lê antes dela.
 */
export function executarDdmSeguradoras(
  entradaBruta: unknown,
  nomes: NomesDaEntradaDdm = {},
): ResultadoDdmSeguradoras {
  const { cobertura_provisoes_tecnicas: cobertura, ...entrada } = EntradaDdmSeguradoras.parse(entradaBruta)
  validarSolvenciaMinima(entrada, nomes.alvo_capital)
  validarCoberturaDasProvisoes(cobertura)
  validarCrescimentoMenorQueKe(entrada, R_304)
  conferirConversaoDaEntradaDdmComCapitalDisponivel(entrada, nomes)
  const resultado = calcularDdmComCapitalDisponivel(entrada)
  validarCapitalDepoisDoDividendo(resultado)
  validarRetencaoRegulatoria(resultado, R_306)
  validarSpreadROEKe(entrada, resultado, R_305)
  return { resultado, limites_declarados: LIMITES_DECLARADOS_DE_SEGURADORAS.map((l) => ({ ...l })) }
}
