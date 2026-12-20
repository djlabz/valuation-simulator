/**
 * Porta pública do @valuation/conhecimento.
 *
 * Aqui mora o schema dos cinco tipos de item e a validação que o CLI usa. O
 * loader que lê a pasta no boot e monta o conhecimento em memória é do Passo 4 e
 * ainda não existe.
 */
export {
  ativosQuaseIguais,
  eventosVigentesDoAtivo,
  itensDeEscopoGeral,
  notasDoAtivo,
} from './cobertura'
export type { AtivoQuaseIgual, EventoVigente, ItemDeEscopoGeral, NotaDoAtivo } from './cobertura'
export { Confianca, FaixaReferencia, textoSemValorNemProbabilidade } from './comum'
export { Evento } from './evento'
export { Heuristica, HeuristicaEmArquivo, SeveridadeHeuristica } from './heuristica'
export { Mecanismo } from './mecanismo'
export { Nota } from './nota'
export {
  CamposDaEngine,
  HorizonteProjecao,
  InputObrigatorio,
  ModoGranularidade,
  MultiploBloqueado,
  PAPEIS_DA_ENGINE,
  PAPEIS_OPCIONAIS_DA_ENGINE,
  Playbook,
  PremissaDoUsuario,
  TIPOS_DE_PREMISSA,
  RegraDura,
  SeveridadeMultiplo,
} from './playbook'
export {
  itensQueSeAplicam,
  PASTAS_VALIDAS,
  tipoPeloCaminho,
  validarArquivo,
  validarCamposRelacionados,
  validarConceitosDePlaybooks,
  validarHeuristicasContraPlaybooks,
  validarMecanismosContraPlaybooks,
  validarNotasContraPlaybooks,
  validarPasta,
} from './validar'
export type { DocumentoLido, ItemAplicavel, Problema, Resultado, TipoItem } from './validar'
