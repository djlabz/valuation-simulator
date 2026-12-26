/**
 * Porta pública do @valuation/dominio.
 *
 * Engines e validadores moram no mesmo pacote de propósito: compartilham os tipos
 * de dinheiro e versionam juntos. Duas engines, fcff_por_concessao e ddm; os
 * validadores da ddm rodam por um ponto único por playbook: executarDdm para
 * bancos-b3 (D-121, D-145) e executarDdmSeguradoras para seguradoras-b3 (D-142). A
 * forma da entrada amarra cada um ao seu caminho, e os dois usam a porta com capital
 * disponível; calcularDdm, a porta sem ele, está sem consumidor de produção (D-145).
 *
 * A porta exporta o caminho validado, e não a engine crua (D-124): calcularDdm,
 * calcularDdmComCapitalDisponivel e calcularFcffPorConcessao ficam de fora, para nenhum consumidor da porta, o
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
  AnoDoResultadoComCapitalDisponivel,
  BaseNominalOuReal,
  ComposicaoDaUnit,
  EntradaDdm,
  EntradaDdmComCapitalDisponivel,
  ErroDeNomesDaDdm,
  type NomesDaEntradaDdm,
  type NomesDoResultadoDdm,
  PAPEIS_DE_ENTRADA_DDM,
  PAPEIS_DE_RESULTADO_DDM,
  PAPEIS_OPCIONAIS_DE_ENTRADA_DDM,
  PAPEIS_OPCIONAIS_DE_RESULTADO_DDM,
  type PapelDeEntradaDdm,
  type PapelDeResultadoDdm,
  PerpetuidadeDoResultado,
  ResultadoDdm,
  ResultadoDdmComCapitalDisponivel,
  VERSAO_ENGINE_DDM,
  chavesDoAnoDdm,
  esquemaDeEntradaDdm,
  esquemaDeResultadoDdm,
} from './engines/ddm'
export {
  EntradaDdmBancos,
  ExigenciaCapitalPrincipal,
  LIMITES_DECLARADOS_DE_BANCOS,
  ResultadoDdmBancos,
  executarDdm,
} from './validadores/executar-ddm'
export {
  EntradaDdmSeguradoras,
  LIMITES_DECLARADOS_DE_SEGURADORAS,
  ResultadoDdmSeguradoras,
  executarDdmSeguradoras,
} from './validadores/executar-ddm-seguradoras'
export { LimiteDeclarado } from './validadores/limite-declarado'
export { R_104, R_304, validarCrescimentoMenorQueKe } from './validadores/crescimento-menor-que-ke'
export { R_105, validarExigenciaCapitalPrincipal } from './validadores/exigencia-capital-principal'
export {
  R_106,
  validarCapitalPrincipalDepoisDoDividendo,
} from './validadores/capital-principal-depois-do-dividendo'
export { R_102, R_306, validarRetencaoRegulatoria } from './validadores/retencao-regulatoria'
export { R_103, R_305, validarSpreadROEKe } from './validadores/spread-roe-ke'
export { R_301, validarSolvenciaMinima } from './validadores/solvencia-minima'
export {
  CoberturaDasProvisoesTecnicas,
  R_302,
  validarCoberturaDasProvisoes,
} from './validadores/cobertura-das-provisoes'
export { R_303, validarCapitalDepoisDoDividendo } from './validadores/capital-depois-do-dividendo'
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
