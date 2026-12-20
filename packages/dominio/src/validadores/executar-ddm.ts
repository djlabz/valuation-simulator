import {
  EntradaDdm,
  type NomesDaEntradaDdm,
  type ResultadoDdm,
  calcularDdm,
  conferirConversaoDaEntradaDdm,
} from '../engines/ddm'
import { validarCrescimentoMenorQueKe } from './crescimento-menor-que-ke'
import { validarRetencaoRegulatoria } from './retencao-regulatoria'
import { validarSpreadROEKe } from './spread-roe-ke'

/**
 * Ponto único da ddm (D-121): validadores de entrada, engine, guardas de saída,
 * nessa ordem. Função pura, como a engine.
 *
 * Primeiro o schema de entrada, para estrutura quebrada (lista de tamanho errado,
 * number em campo financeiro) falhar como estrutura e não como regra dura. Depois
 * o R-104, antes da engine. Depois a conversão dos decimais, com o rótulo de cada
 * campo. Depois a engine. Depois R-102 e R-103 sobre o resultado, antes de ele ser
 * devolvido. Nenhuma falha é contornável por parâmetro (RF-508): a função não
 * recebe opção de pular regra.
 *
 * `nomes` é o mapa de entrada do playbook (D-141), e só muda o rótulo das mensagens
 * de conversão: o valor que não é decimal sai com o nome do campo do playbook. A
 * conversão roda depois do R-104, para a regra dura vir antes, como na versão
 * 0.1.0. Sem `nomes`, o rótulo é o nome do papel.
 */
export function executarDdm(entradaBruta: unknown, nomes: NomesDaEntradaDdm = {}): ResultadoDdm {
  const entrada = EntradaDdm.parse(entradaBruta)
  validarCrescimentoMenorQueKe(entrada)
  conferirConversaoDaEntradaDdm(entrada, nomes)
  const resultado = calcularDdm(entrada)
  validarRetencaoRegulatoria(resultado)
  validarSpreadROEKe(entrada, resultado)
  return resultado
}
