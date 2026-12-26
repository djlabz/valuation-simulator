import { z } from 'zod'
import {
  EntradaDdmComCapitalDisponivel,
  type NomesDaEntradaDdm,
  ResultadoDdmComCapitalDisponivel,
  calcularDdmComCapitalDisponivel,
  conferirConversaoDaEntradaDdmComCapitalDisponivel,
} from '../engines/ddm'
import { validarCapitalPrincipalDepoisDoDividendo } from './capital-principal-depois-do-dividendo'
import { validarCrescimentoMenorQueKe } from './crescimento-menor-que-ke'
import { validarExigenciaCapitalPrincipal } from './exigencia-capital-principal'
import { LimiteDeclarado } from './limite-declarado'
import { validarRetencaoRegulatoria } from './retencao-regulatoria'
import { validarSpreadROEKe } from './spread-roe-ke'

/**
 * A exigência de capital principal da data-base, em fração do RWA: o mínimo da Resolução CMN
 * 4.958/2021 mais os adicionais do banco (D-145 item 3). É fato com procedência, e a engine
 * não a consome: quem a consome são a R-105 e a R-106. Ausente, bloqueia, e nenhum valor é
 * assumido (RP-003).
 */
export const ExigenciaCapitalPrincipal = z.string({
  error: 'exigencia_capital_principal: esperava texto decimal entre aspas, nunca number (D-045)',
})

/**
 * RF-502, a entrada do ponto único de bancos-b3: a da engine com capital disponível, que em
 * bancos é o capital principal, mais a exigência, que sai antes da engine (D-145). Objeto
 * estrito: a entrada de seguradoras, com a cobertura das provisões, não passa aqui.
 */
export const EntradaDdmBancos = EntradaDdmComCapitalDisponivel.safeExtend({
  exigencia_capital_principal: ExigenciaCapitalPrincipal,
})

/**
 * Os três limites que todo resultado de bancos-b3 leva (D-145 item 6, RF-509). O texto é
 * fixo e não depende da entrada: não é juízo sobre o banco, é o que esta conta não faz. O
 * arquivo de premissas da ddm lista os mesmos três.
 *
 * A lista e cada registro são congelados, como os de seguradoras: `readonly` só vale no
 * tipo, e quem importasse a lista trocaria o texto de todo resultado seguinte do processo. O
 * resultado leva cópias, que são de quem chamou.
 */
export const LIMITES_DECLARADOS_DE_BANCOS: readonly Readonly<LimiteDeclarado>[] = Object.freeze([
  Object.freeze({
    id: 'nivel_1_e_basileia_total',
    texto:
      'A conta confere só o capital principal. As exigências de Nível I e de Patrimônio de ' +
      'Referência não foram conferidas. Capital principal usado para cumpri-las não conta para o ' +
      'adicional, e a restrição a dividendos pode começar antes do que esta conferência mostra ' +
      '(Resolução CMN 4.958/2021, art. 9º).',
  }),
  Object.freeze({
    id: 'exigencia_constante',
    texto:
      'A exigência de capital principal da data-base foi mantida em todos os anos do horizonte. Os ' +
      'adicionais podem mudar, e o cálculo não projeta a mudança.',
  }),
  Object.freeze({
    id: 'perpetuidade_sem_rwa',
    texto:
      'Depois do horizonte não há RWA projetado. A exigência de capital principal foi conferida em ' +
      'cada ano do horizonte e não foi conferida na perpetuidade.',
  }),
])

/** RF-502, a saída do ponto único de bancos-b3. */
export const ResultadoDdmBancos = z.strictObject({
  resultado: ResultadoDdmComCapitalDisponivel,
  limites_declarados: z.array(LimiteDeclarado),
})

export type ResultadoDdmBancos = z.infer<typeof ResultadoDdmBancos>

/**
 * Ponto único da ddm para bancos-b3 (D-121, D-145): validadores de entrada, engine com
 * capital disponível, guardas de saída, com lista fixa. Função pura, como a engine. Não
 * recebe opção de pular regra nem de escolher a lista (RF-508).
 *
 * A ordem:
 * 1. schema de entrada, para estrutura quebrada (lista de tamanho errado, number em campo
 *    financeiro) falhar como estrutura e não como regra dura;
 * 2. R-104, crescimento da perpetuidade menor que o Ke;
 * 3. conversão dos decimais, com o rótulo de cada campo;
 * 4. R-105, índice de capital principal de pelo menos a exigência em todo ano;
 * 5. engine;
 * 6. R-102, dividendo até o lucro menos a retenção;
 * 7. R-103, mesma base na entrada e no resultado;
 * 8. R-106, capital principal depois do dividendo de pelo menos a exigência vezes o RWA.
 *
 * Por que a ordem difere da de seguradoras, que roda a R-301 e a R-303 na frente (D-145,
 * decisão do curador na abertura). As regras novas entram depois das que bancos já tinha, de
 * cada lado da engine: a R-105 depois da R-104 e da conversão, a R-106 depois da R-102 e da
 * R-103. Assim, erro que não envolve os campos novos nem o índice sai com a mesma mensagem de
 * antes, mesmo quando os campos novos também estão errados. Com a R-105 na frente, a entrada
 * com um RWA que não é decimal e um índice baixo passaria a sair pelo índice, e não pelo RWA. A
 * R-104 continua antes da conversão, que calcula um mais Ke e exige que seja positivo: com Ke
 * "-1" a recusa tem que ser a da regra, com os valores e o motivo (RF-507).
 *
 * `nomes` é o mapa de entrada do playbook (D-141) e só muda o rótulo das mensagens de
 * conversão. Sem ele, o rótulo é o nome do papel.
 */
export function executarDdm(entradaBruta: unknown, nomes: NomesDaEntradaDdm = {}): ResultadoDdmBancos {
  const { exigencia_capital_principal: exigencia, ...entrada } = EntradaDdmBancos.parse(entradaBruta)
  validarCrescimentoMenorQueKe(entrada)
  conferirConversaoDaEntradaDdmComCapitalDisponivel(entrada, nomes)
  validarExigenciaCapitalPrincipal(entrada, exigencia)
  const resultado = calcularDdmComCapitalDisponivel(entrada)
  validarRetencaoRegulatoria(resultado)
  validarSpreadROEKe(entrada, resultado)
  validarCapitalPrincipalDepoisDoDividendo(resultado, exigencia)
  return { resultado, limites_declarados: LIMITES_DECLARADOS_DE_BANCOS.map((l) => ({ ...l })) }
}
