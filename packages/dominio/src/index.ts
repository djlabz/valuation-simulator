/**
 * Porta pública do @valuation/dominio.
 *
 * Engines e validadores moram no mesmo pacote de propósito: compartilham os tipos
 * de dinheiro e versionam juntos. Duas engines, fcff_por_concessao e ddm; os
 * validadores da ddm rodam pelo ponto único executarDdm (D-121).
 *
 * A porta exporta o caminho validado, e não a engine crua (D-124): calcularDdm e
 * calcularFcffPorConcessao ficam de fora, para nenhum consumidor da porta, o
 * comando de cálculo hoje e o servidor MCP depois, ter um caminho que pula regra
 * dura (RF-507, RF-508). Os esquemas com outros nomes (D-141) não calculam:
 * servem ao comando para dizer o erro de estrutura com o nome do playbook; a
 * conversão dos decimais com esses nomes roda dentro do executarDdm, depois do
 * R-104. A fcff fica sem entrada pública de cálculo até existir o
 * ponto único dela, com R-001, R-002 e R-003. Os testes importam as engines pelo
 * caminho relativo.
 */
export { ErroDePremissa, ErroDeRegraDura } from './erros'
export {
  AcoesExTesouraria,
  AnoDoResultado,
  BaseNominalOuReal,
  ComposicaoDaUnit,
  EntradaDdm,
  ErroDeNomesDaDdm,
  type NomesDaEntradaDdm,
  type NomesDoResultadoDdm,
  PAPEIS_DE_ENTRADA_DDM,
  PAPEIS_DE_RESULTADO_DDM,
  type PapelDeEntradaDdm,
  type PapelDeResultadoDdm,
  PerpetuidadeDoResultado,
  ResultadoDdm,
  VERSAO_ENGINE_DDM,
  chavesDoAnoDdm,
  esquemaDeEntradaDdm,
  esquemaDeResultadoDdm,
} from './engines/ddm'
export { executarDdm } from './validadores/executar-ddm'
export { R_104, validarCrescimentoMenorQueKe } from './validadores/crescimento-menor-que-ke'
export { R_102, validarRetencaoRegulatoria } from './validadores/retencao-regulatoria'
export { R_103, validarSpreadROEKe } from './validadores/spread-roe-ke'
export { porConvergencia } from './atalhos/convergencia'
export {
  ConcessaoDeEntrada,
  ConcessaoDoResultado,
  EntradaFcffPorConcessao,
  IndiceDeReajuste,
  PeriodoDoResultado,
  ReducaoContratual,
  ResultadoFcffPorConcessao,
  VERSAO_ENGINE,
} from './engines/fcff-por-concessao'
