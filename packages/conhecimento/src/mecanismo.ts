import { z } from 'zod'
import { escopoGeral, refinarEscopo, textoSemValorNemProbabilidade } from './comum'

/**
 * Mecanismo de cálculo (RF-125, D-120).
 *
 * Explica o efeito de uma premissa, ou de uma parte do modelo, no resultado. Não
 * é heurística de leitura: não aponta documento, não tem severidade nem confiança
 * e não gera alerta (RF-106, RF-116). Por isso não tem nenhum desses campos, e o
 * strictObject recusa quem tentar trazê-los.
 *
 * Declara a lista de playbooks (D-120) ou o escopo geral (D-135), um dos dois.
 * Com a lista, aponta a premissa pelo nome, em `campo_relacionado`. Com o escopo
 * geral, aponta pelo conceito, em `conceito_relacionado`, que cada playbook
 * declara na premissa que o representa. A forma mora em `refinarEscopo`.
 *
 * Todo campo de texto passa pelo filtro valorativo, pelo de valor de premissa e
 * pelo de probabilidade (D-125), sem exceção por `fonte`, porque o mecanismo não
 * tem `fonte` (D-120). O id, os ids de playbook e o conceito também, de propósito:
 * são texto, e a exceção a um filtro precisa ser dita no diff (D-062), não
 * presumida. `escopo` é literal e não tem texto livre para filtrar.
 *
 * O que o schema não faz sozinho, porque exige ler os playbooks, mora em
 * `validarMecanismosContraPlaybooks`: com a lista, cada playbook existe, e `modelo`
 * e `campo_relacionado` valem em todos eles; com o escopo geral, o item vale em
 * pelo menos um playbook.
 */
const [refinamento, opcoes] = refinarEscopo('RF-125')

export const Mecanismo = z
  .strictObject(
    {
      id: textoSemValorNemProbabilidade('id', 'RF-125'),
      // lista e não um só, porque o mesmo mecanismo pode valer para mais de um
      // setor, e uma cópia por playbook divergiria com o tempo (D-120). Opcional
      // desde a D-135: a obrigação de declarar lista ou escopo mora no refine
      playbooks: z
        .array(textoSemValorNemProbabilidade('playbooks', 'RF-125'), {
          error: 'RF-125: playbooks é lista de ids de playbook',
        })
        .min(1, { error: 'RF-125: playbooks precisa de pelo menos um id de playbook' })
        .optional(),
      escopo: escopoGeral('RF-125').optional(),
      modelo: textoSemValorNemProbabilidade('modelo', 'RF-125').optional(),
      campo_relacionado: textoSemValorNemProbabilidade('campo_relacionado', 'RF-125').optional(),
      conceito_relacionado: textoSemValorNemProbabilidade(
        'conceito_relacionado',
        'RF-125',
      ).optional(),
      texto: textoSemValorNemProbabilidade('texto', 'RF-125'),
    },
    {
      error:
        'RF-125, D-120, D-135: mecanismo declara id, texto e playbooks ou escopo, e pode ' +
        'declarar modelo e campo_relacionado ou conceito_relacionado. Não aponta documento ' +
        'nem tem severidade, confiança ou fonte, porque não é heurística de leitura e não ' +
        'gera alerta (RF-106, RF-116)',
    },
  )
  .superRefine(refinamento, opcoes)

export type Mecanismo = z.infer<typeof Mecanismo>
