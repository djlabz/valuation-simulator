import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import {
  Playbook as EsquemaDePlaybook,
  PAPEIS_DA_ENGINE,
  PAPEIS_OPCIONAIS_DA_ENGINE,
} from '@valuation/conhecimento'
import {
  AnoDoResultado,
  EntradaDdm,
  AnoDoResultadoComCapitalDisponivel,
  EntradaDdmComCapitalDisponivel,
  PAPEIS_DE_ENTRADA_DDM,
  PAPEIS_DE_RESULTADO_DDM,
  PAPEIS_OPCIONAIS_DE_ENTRADA_DDM,
  PAPEIS_OPCIONAIS_DE_RESULTADO_DDM,
  executarDdm,
  executarDdmSeguradoras,
} from '@valuation/dominio'
import { afterEach, describe, expect, it } from 'vitest'
import { z } from 'zod'
import { calcularDdm, conferirConversaoDaEntradaDdm } from '../../packages/dominio/src/engines/ddm'
import {
  BANCO_TRES_ANOS,
  BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL,
} from '../../packages/dominio/src/engines/ddm.fixtures'
import { SEGURADORA_SINTETICA } from '../../packages/dominio/src/engines/ddm-seguradoras.fixtures'
import { carregarConhecimento } from './cobertura'
import { ErroDeEntrada, type Playbook, carregarPlaybook } from './entrada'
import { executarComando } from './index'
import { traducaoDaDdm, traducaoDeBancos } from './mapa'

const RAIZ = resolve(import.meta.dirname, '..', '..')
const EXEMPLO = join(import.meta.dirname, 'exemplo-ddm-sintetico.json')
const AGORA = new Date('2026-12-20T12:00:00Z')
const bancos = (): Playbook => carregarPlaybook(carregarConhecimento(RAIZ).playbooks, 'bancos-b3')

const pastas: string[] = []
afterEach(() => {
  for (const pasta of pastas.splice(0)) rmSync(pasta, { recursive: true, force: true })
})

function raizTemporaria(): string {
  const raiz = mkdtempSync(join(tmpdir(), 'mapa-'))
  pastas.push(raiz)
  cpSync(join(RAIZ, 'conhecimento'), join(raiz, 'conhecimento'), { recursive: true })
  const premissas = 'docs/premissas-de-interpretacao-ddm.md'
  mkdirSync(dirname(join(raiz, premissas)), { recursive: true })
  copyFileSync(join(RAIZ, premissas), join(raiz, premissas))
  return raiz
}

function exemplo(): Record<string, any> {
  return JSON.parse(readFileSync(EXEMPLO, 'utf8'))
}

/** O erro que a tradução lança, como o comando o reportaria: ErroDeEntrada ou ZodError. */
function erroDe(acao: () => unknown): { caminho: string; mensagem: string }[] {
  try {
    acao()
  } catch (erro) {
    if (erro instanceof ErroDeEntrada) return erro.problemas
    if (erro instanceof z.ZodError) {
      return erro.issues.map((i) => ({ caminho: i.path.map(String).join('.'), mensagem: i.message }))
    }
    if (erro instanceof TypeError || erro instanceof RangeError) return [{ caminho: '(calculo)', mensagem: erro.message }]
    throw erro
  }
  throw new Error('esperava erro, e passou')
}

describe('D-141, a lista fechada de papéis do conhecimento é a da engine', () => {
  it('os mesmos papéis, na mesma ordem, e só a ddm tem mapa', () => {
    expect(Object.keys(PAPEIS_DA_ENGINE)).toEqual(['ddm'])
    expect([...PAPEIS_DA_ENGINE.ddm.entrada]).toEqual([...PAPEIS_DE_ENTRADA_DDM])
    expect([...PAPEIS_DA_ENGINE.ddm.resultado]).toEqual([...PAPEIS_DE_RESULTADO_DDM])
  })

  it('cada papel é chave da engine: os de entrada na entrada, os de resultado em cada ano', () => {
    for (const papel of PAPEIS_DE_ENTRADA_DDM) expect(Object.keys(EntradaDdm.shape)).toContain(papel)
    for (const papel of PAPEIS_DE_RESULTADO_DDM) expect(Object.keys(AnoDoResultado.shape)).toContain(papel)
  })
})

/**
 * As mensagens de erro de bancos-b3 saem iguais às da main (D-141, item 5). Os
 * valores esperados foram copiados da saída do comando da main, no commit b459541,
 * rodado numa cópia isolada (ver equivalencia-main.test.ts) sobre estas mesmas
 * variações do exemplo, em 20/12/2026. As dez últimas são de campo que não é papel:
 * o rótulo dele também passa pela tradução, e não pode sair vazio nem trocado.
 *
 * Desde a D-145 o índice se chama `indice_capital_principal_projetado`, e não
 * `basileia_alvo`. Nos cinco casos dele a mensagem é a da main com o nome trocado; os outros
 * saem iguais aos da main sem troca nenhuma.
 */
describe('D-141, os erros de bancos-b3 saem com os nomes do playbook, iguais aos da main', () => {
  const ondeEncontrar = (campo: string) =>
    bancos().inputs_obrigatorios.find((i) => i.campo === campo)?.onde_encontrar as string
  const premissaAusente =
    'RF-401: premissa obrigatória não preenchida. O cálculo fica bloqueado, e o comando não preenche premissa (RP-003)'
  const CASOS: [string, (e: Record<string, any>) => void, () => unknown][] = [
    ['rwa_atual zero', (e) => (e.fatos.rwa_atual.valor = '0'), () => ({
      erro: 'entrada',
      problemas: [{ caminho: 'rwa_atual', mensagem: 'rwa_atual: esperava valor maior que zero, recebi "0"' }],
    })],
    ['rwa_atual que não é decimal', (e) => (e.fatos.rwa_atual.valor = 'abc'), () => ({
      erro: 'calculo',
      mensagem:
        'campo "rwa_atual (Money<\'BRL\'>)": esperava texto decimal no formato [sinal]digitos[.digitos], recebeu texto "abc"',
    })],
    ['rwa_atual em number', (e) => (e.fatos.rwa_atual.valor = 800), () => ({
      erro: 'entrada',
      problemas: [
        { caminho: 'fatos.rwa_atual.valor', mensagem: 'rwa_atual: esperava texto decimal entre aspas, nunca number (D-045)' },
      ],
    })],
    ['rwa_atual ausente', (e) => delete e.fatos.rwa_atual, () => ({
      erro: 'entrada',
      problemas: [
        { caminho: 'fatos.rwa_atual', mensagem: `RF-302, RF-304: fato ausente. Onde encontrar: ${ondeEncontrar('rwa_atual')}` },
      ],
    })],
    ['crescimento_rwa com tamanho errado', (e) => (e.premissas_do_usuario.crescimento_rwa = ['0.05', '0.08']), () => ({
      erro: 'entrada',
      problemas: [
        {
          caminho: 'crescimento_rwa',
          mensagem:
            'D-114, D-116: crescimento_rwa tem 2 valores e o horizonte tem 3 anos. É um valor por ano, e a engine não completa nem corta a lista',
        },
      ],
    })],
    ['crescimento_rwa com índice que não é decimal', (e) => (e.premissas_do_usuario.crescimento_rwa = ['0.05', 'x', '0.06']), () => ({
      erro: 'calculo',
      mensagem: 'campo "crescimento_rwa[1]": esperava texto decimal no formato [sinal]digitos[.digitos], recebeu texto "x"',
    })],
    ['crescimento_rwa com number', (e) => (e.premissas_do_usuario.crescimento_rwa = ['0.05', 0.08, '0.06']), () => ({
      erro: 'entrada',
      problemas: [
        {
          caminho: 'premissas_do_usuario.crescimento_rwa.1',
          mensagem: 'crescimento_rwa: esperava texto decimal entre aspas, nunca number (D-045)',
        },
      ],
    })],
    ['indice_capital_principal_projetado com índice que não é decimal', (e) => (e.premissas_do_usuario.indice_capital_principal_projetado = ['0.11', '0.12', '1,2']), () => ({
      erro: 'calculo',
      mensagem: 'campo "indice_capital_principal_projetado[2]": esperava texto decimal no formato [sinal]digitos[.digitos], recebeu texto "1,2"',
    })],
    ['indice_capital_principal_projetado com tamanho errado', (e) => (e.premissas_do_usuario.indice_capital_principal_projetado = ['0.11']), () => ({
      erro: 'entrada',
      problemas: [
        {
          caminho: 'indice_capital_principal_projetado',
          mensagem:
            'D-114, D-116: indice_capital_principal_projetado tem 1 valores e o horizonte tem 3 anos. É um valor por ano, e a engine não completa nem corta a lista',
        },
      ],
    })],
    ['indice_capital_principal_projetado ausente', (e) => delete e.premissas_do_usuario.indice_capital_principal_projetado, () => ({
      erro: 'entrada',
      problemas: [{ caminho: 'premissas_do_usuario.indice_capital_principal_projetado', mensagem: premissaAusente }],
    })],
    ['indice_capital_principal_projetado no grupo errado', (e) => {
      e.fatos.indice_capital_principal_projetado = e.premissas_do_usuario.indice_capital_principal_projetado
      delete e.premissas_do_usuario.indice_capital_principal_projetado
    }, () => ({
      erro: 'entrada',
      problemas: [
        { caminho: 'fatos.indice_capital_principal_projetado', mensagem: 'D-123: o campo está no grupo errado, ele vai em premissas_do_usuario' },
        { caminho: 'premissas_do_usuario.indice_capital_principal_projetado', mensagem: premissaAusente },
      ],
    })],
    ['patrimonio_liquido_inicial em number', (e) => { e.fatos.patrimonio_liquido_inicial.valor = 100 }, () => ({
      erro: 'entrada',
      problemas: [{ caminho: 'fatos.patrimonio_liquido_inicial.valor', mensagem: 'patrimonio_liquido_inicial: esperava texto decimal entre aspas, nunca number (D-045)' }],
    })],
    ['roe_projetado_por_ano com number', (e) => { e.premissas_do_usuario.roe_projetado_por_ano = [0.15, '0.17', '0.12'] }, () => ({
      erro: 'entrada',
      problemas: [{ caminho: 'premissas_do_usuario.roe_projetado_por_ano.0', mensagem: 'roe_projetado_por_ano: esperava texto decimal entre aspas, nunca number (D-045)' }],
    })],
    ['indice_capital_principal_projetado com number', (e) => { e.premissas_do_usuario.indice_capital_principal_projetado = ['0.11', 0.12, '0.12'] }, () => ({
      erro: 'entrada',
      problemas: [{ caminho: 'premissas_do_usuario.indice_capital_principal_projetado.1', mensagem: 'indice_capital_principal_projetado: esperava texto decimal entre aspas, nunca number (D-045)' }],
    })],
    ['custo_capital_proprio_ke em number', (e) => { e.premissas_do_usuario.custo_capital_proprio_ke = 0.13 }, () => ({
      erro: 'entrada',
      problemas: [{ caminho: 'premissas_do_usuario.custo_capital_proprio_ke', mensagem: 'custo_capital_proprio_ke: esperava texto decimal entre aspas, nunca number (D-045)' }],
    })],
    ['crescimento_perpetuidade em number', (e) => { e.premissas_do_usuario.crescimento_perpetuidade = 0.04 }, () => ({
      erro: 'entrada',
      problemas: [{ caminho: 'premissas_do_usuario.crescimento_perpetuidade', mensagem: 'crescimento_perpetuidade: esperava texto decimal entre aspas, nunca number (D-045)' }],
    })],
    ['roe_sustentavel_projetado em number', (e) => { e.premissas_do_usuario.roe_sustentavel_projetado = 0.14 }, () => ({
      erro: 'entrada',
      problemas: [{ caminho: 'premissas_do_usuario.roe_sustentavel_projetado', mensagem: 'roe_sustentavel_projetado: esperava texto decimal entre aspas, nunca number (D-045)' }],
    })],
    ['custo_capital_proprio_ke que não é decimal', (e) => { e.premissas_do_usuario.custo_capital_proprio_ke = 'abc' }, () => ({
      erro: 'calculo',
      mensagem: 'campo "custo_capital_proprio_ke": esperava texto decimal no formato [sinal]digitos[.digitos], recebeu texto "abc"',
    })],
    ['crescimento_perpetuidade que não é decimal', (e) => { e.premissas_do_usuario.crescimento_perpetuidade = 'abc' }, () => ({
      erro: 'calculo',
      mensagem: 'campo "crescimento_perpetuidade": esperava texto decimal no formato [sinal]digitos[.digitos], recebeu texto "abc"',
    })],
    ['roe_sustentavel_projetado que não é decimal', (e) => { e.premissas_do_usuario.roe_sustentavel_projetado = 'abc' }, () => ({
      erro: 'calculo',
      mensagem: 'campo "roe_sustentavel_projetado": esperava texto decimal no formato [sinal]digitos[.digitos], recebeu texto "abc"',
    })],
    ['roe_projetado_por_ano com índice que não é decimal', (e) => { e.premissas_do_usuario.roe_projetado_por_ano = ['0.15', 'abc', '0.12'] }, () => ({
      erro: 'calculo',
      mensagem: 'campo "roe_projetado_por_ano[1]": esperava texto decimal no formato [sinal]digitos[.digitos], recebeu texto "abc"',
    })],
    // R-104 antes da conversão dos decimais, como na main: com Ke -1, um mais Ke é
    // zero, e a mensagem tem que ser a da regra dura, com o motivo, e não a da conversão
    ['custo_capital_proprio_ke -1, que a R-104 recusa antes da conversão', (e) => { e.premissas_do_usuario.custo_capital_proprio_ke = '-1' }, () => ({
      erro: 'regra_dura',
      regra: 'R-104',
      mensagem:
        'R-104: Crescimento da perpetuidade precisa ser menor que o custo de capital próprio: crescimento 0.04, custo de capital próprio -1',
      motivo:
        'o valor terminal é o dividendo do primeiro ano da perpetuidade dividido por Ke menos g; com g igual a Ke o denominador é zero, e com g maior o valor terminal troca de sinal',
    })],
  ]

  for (const [nome, alterar, esperado] of CASOS) {
    it(nome, () => {
      const raiz = raizTemporaria()
      const e = exemplo()
      alterar(e)
      const arquivo = join(raiz, 'entrada.json')
      writeFileSync(arquivo, JSON.stringify(e))
      const saida = executarComando({ raiz, arquivoDeEntrada: arquivo, agora: AGORA })
      expect(saida.ok).toBe(false)
      if (saida.ok) return
      expect(saida.erro).toEqual(esperado())
      // e nenhum nome da engine vaza para quem informou os nomes do playbook
      const texto = JSON.stringify(saida.erro)
      for (const papel of [...PAPEIS_DE_ENTRADA_DDM, ...PAPEIS_DE_RESULTADO_DDM]) expect(texto).not.toContain(papel)
      expect(readdirSync(raiz)).not.toContain('analises')
    })
  }
})

/**
 * A ordem das regras no executarDdm, aprovada na abertura da D-145, vista pelo comando: erro
 * que não envolve os campos novos nem o índice sai com a mesma mensagem de antes, também
 * quando os campos novos estão errados junto. Com a R-105 antes da conversão, por exemplo, o
 * RWA que não é decimal passaria a sair pelo índice.
 */
describe('D-145, os campos novos errados não mudam a mensagem dos erros que já existiam', () => {
  const ERROS: [string, (e: Record<string, any>) => void][] = [
    ['crescimento da perpetuidade maior que o Ke', (e) => { e.premissas_do_usuario.crescimento_perpetuidade = '0.2' }],
    ['Ke -1', (e) => { e.premissas_do_usuario.custo_capital_proprio_ke = '-1' }],
    ['Ke -1.5 com crescimento -2, que só a conversão recusa', (e) => {
      e.premissas_do_usuario.custo_capital_proprio_ke = '-1.5'
      e.premissas_do_usuario.crescimento_perpetuidade = '-2'
    }],
    ['crescimento da perpetuidade que não é decimal', (e) => { e.premissas_do_usuario.crescimento_perpetuidade = 'abc' }],
    ['ROE que não é decimal', (e) => { e.premissas_do_usuario.roe_projetado_por_ano = ['0.15', 'abc', '0.12'] }],
    ['RWA que não é decimal', (e) => { e.fatos.rwa_atual.valor = 'abc' }],
    ['RWA zero', (e) => { e.fatos.rwa_atual.valor = '0' }],
    ['PL que não é decimal', (e) => { e.fatos.patrimonio_liquido_inicial.valor = 'abc' }],
    ['crescimento do RWA que não é decimal', (e) => { e.premissas_do_usuario.crescimento_rwa = ['0.05', 'x', '0.06'] }],
    ['crescimento do RWA com tamanho errado', (e) => { e.premissas_do_usuario.crescimento_rwa = ['0.05'] }],
    ['tesouraria igual ao total', (e) => { e.fatos.acoes_ex_tesouraria.valor.quantidade_tesouraria = '1000' }],
  ]
  const NOVOS_ERRADOS: [string, (e: Record<string, any>) => void][] = [
    ['índice abaixo da exigência', (e) => { e.premissas_do_usuario.indice_capital_principal_projetado = ['0.07', '0.12', '0.12'] }],
    ['exigência abaixo do mínimo', (e) => { e.fatos.exigencia_capital_principal.valor = '0.035' }],
    ['exigência que não é decimal', (e) => { e.fatos.exigencia_capital_principal.valor = 'x' }],
  ]

  const erroDoComando = (raiz: string, ...mudancas: ((e: Record<string, any>) => void)[]) => {
    const e = exemplo()
    for (const mudar of mudancas) mudar(e)
    const arquivo = join(raiz, 'entrada.json')
    writeFileSync(arquivo, JSON.stringify(e))
    const saida = executarComando({ raiz, arquivoDeEntrada: arquivo, agora: AGORA })
    if (saida.ok) throw new Error('esperava erro, e calculou')
    return saida.erro
  }

  for (const [nome, errar] of ERROS) {
    it(nome, () => {
      const raiz = raizTemporaria()
      const sozinho = erroDoComando(raiz, errar)
      for (const [novo, errarNovo] of NOVOS_ERRADOS) {
        expect(erroDoComando(raiz, errar, errarNovo), novo).toEqual(sozinho)
      }
      expect(readdirSync(raiz)).not.toContain('analises')
    })
  }

  it('cada campo novo errado, sozinho, é recusado pelo erro dele', () => {
    const raiz = raizTemporaria()
    expect(NOVOS_ERRADOS.map(([, errarNovo]) => {
      const erro = erroDoComando(raiz, errarNovo)
      return erro.erro === 'regra_dura' ? erro.regra : erro.erro
    })).toEqual(['R-105', 'R-105', 'calculo'])
  })
})

describe('D-141, D-145, o resultado sai com os nomes do playbook, chave por chave', () => {
  const traduzido = () =>
    traducaoDeBancos(bancos()).paraOResultado(executarDdm(BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL).resultado)
  const doAno = () => Object.keys((traduzido()['anos'] as object[])[0] as object)

  it('as chaves de cada ano são as da main, na ordem da main, com o nome novo do índice e as duas chaves a mais', () => {
    const daMain = JSON.parse(
      readFileSync(join(import.meta.dirname, 'equivalencia', 'resultado-main-b459541.json'), 'utf8'),
    ) as { resultado: { anos: object[] } }
    const chavesDaMain = Object.keys(daMain.resultado.anos[0] as object)
    expect(chavesDaMain).toContain('basileia_alvo_aplicada')
    const esperado = chavesDaMain.flatMap((chave) => {
      if (chave === 'basileia_alvo_aplicada') return ['indice_capital_principal_aplicado', 'ajuste_capital_principal_aplicado']
      if (chave === 'pl_fim') return [chave, 'capital_principal_fim']
      return [chave]
    })
    expect(doAno()).toEqual(esperado)
    expect(doAno()).toHaveLength(chavesDaMain.length + 2)
  })

  it('nenhum papel da engine sobra no resultado traduzido', () => {
    const texto = JSON.stringify(traduzido())
    for (const papel of [
      ...PAPEIS_DE_ENTRADA_DDM,
      ...PAPEIS_DE_RESULTADO_DDM,
      ...PAPEIS_OPCIONAIS_DE_ENTRADA_DDM,
      ...PAPEIS_OPCIONAIS_DE_RESULTADO_DDM,
    ]) {
      expect(texto, papel).not.toContain(papel)
    }
  })
})

/**
 * Um playbook sintético com outros nomes, só em memória e sem conteúdo de
 * conhecimento: os campos do bancos-b3 trocados por nomes de teste, que são
 * prefixo uns dos outros de propósito. Uma tradução por troca de texto confundiria
 * `alvo` com `alvo_aplicada`, e `cresc` com `cresc_base`.
 */
function sintetico(): Playbook {
  const pb = structuredClone(bancos())
  const troca: Record<string, string> = { rwa_atual: 'base', crescimento_rwa: 'cresc', indice_capital_principal_projetado: 'alvo' }
  for (const i of pb.inputs_obrigatorios) i.campo = troca[i.campo] ?? i.campo
  for (const p of pb.premissas_do_usuario) p.campo = troca[p.campo] ?? p.campo
  pb.campos_da_engine = {
    ddm: {
      entrada: { base_exigencia_inicial: 'base', crescimento_base_exigencia: 'cresc', alvo_capital: 'alvo' },
      resultado: {
        base_exigencia_fim: 'base_fim',
        crescimento_base_exigencia_aplicado: 'cresc_base',
        alvo_capital_aplicado: 'alvo_aplicada',
      },
    },
  }
  return pb
}

function entradaSintetica(): Record<string, unknown> {
  const { base_exigencia_inicial, crescimento_base_exigencia, alvo_capital, ...resto } = structuredClone(
    BANCO_TRES_ANOS,
  ) as unknown as Record<string, unknown>
  return { ...resto, base: base_exigencia_inicial, cresc: crescimento_base_exigencia, alvo: alvo_capital }
}

describe('D-141, a tradução vale para qualquer mapa, pelo campo', () => {
  it('a entrada com os outros nomes chega à engine igual à fixture', () => {
    expect(traducaoDaDdm(sintetico()).paraAEngine(entradaSintetica())).toEqual(BANCO_TRES_ANOS)
  })

  it('o resultado sai com os outros nomes, na ordem da engine', () => {
    // o playbook sintético não tem o grupo do capital disponível, então a porta é a sem ele
    const r = traducaoDaDdm(sintetico()).paraOResultado(calcularDdm(BANCO_TRES_ANOS))
    const ano = (r['anos'] as Record<string, unknown>[])[0] as Record<string, unknown>
    expect(Object.keys(ano).slice(0, 6)).toEqual(['ano', 'roe_aplicado', 'cresc_base', 'alvo_aplicada', 'pl_inicio', 'base_fim'])
    expect(ano['alvo_aplicada']).toBe('0.11')
    expect(ano['base_fim']).toBe('840')
  })

  it('o erro da lista sai com o nome do mapa, e o rótulo com índice também', () => {
    const t = traducaoDaDdm(sintetico())
    const curta = { ...entradaSintetica(), alvo: ['0.11'] }
    expect(erroDe(() => t.paraAEngine(curta))).toEqual([
      {
        caminho: 'alvo',
        mensagem:
          'D-114, D-116: alvo tem 1 valores e o horizonte tem 3 anos. É um valor por ano, e a engine não completa nem corta a lista',
      },
    ])
    // a conversão é a da porta sem capital disponível, com os nomes do mapa
    const comIndice = { ...entradaSintetica(), cresc: ['0.05', 'x', '0.06'] }
    expect(erroDe(() => conferirConversaoDaEntradaDdm(t.paraAEngine(comIndice), t.nomesDaEntrada))).toEqual([
      {
        caminho: '(calculo)',
        mensagem: 'campo "cresc[1]": esperava texto decimal no formato [sinal]digitos[.digitos], recebeu texto "x"',
      },
    ])
    const zero = { ...entradaSintetica(), base: '0' }
    expect(erroDe(() => t.paraAEngine(zero))).toEqual([
      { caminho: 'base', mensagem: 'base: esperava valor maior que zero, recebi "0"' },
    ])
  })
})

describe('D-141, item 4, o que o comando recusa antes de calcular', () => {
  it('playbook que habilita a ddm sem o mapa', () => {
    const pb = bancos()
    delete pb.campos_da_engine
    expect(erroDe(() => traducaoDaDdm(pb))).toEqual([
      {
        caminho: 'playbook',
        mensagem:
          'playbook bancos-b3: D-140, D-141: habilita a ddm e não diz, em campos_da_engine, qual campo seu ' +
          'faz cada papel da engine. Sem o mapa o comando não calcula',
      },
    ])
  })

  it('pelo comando: playbook sem o mapa passa na validação da base, e o comando não calcula nem grava', () => {
    const raiz = raizTemporaria()
    const caminho = join(raiz, 'conhecimento', 'playbooks', 'bancos-b3.yaml')
    const texto = readFileSync(caminho, 'utf8')
    const inicio = texto.indexOf('# qual campo deste playbook faz cada papel')
    const fim = texto.indexOf('fonte: ')
    expect(inicio).toBeGreaterThan(-1)
    writeFileSync(caminho, texto.slice(0, inicio) + texto.slice(fim))
    const saida = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: AGORA })
    expect(saida.ok).toBe(false)
    if (saida.ok) return
    expect(saida.erro.erro).toBe('entrada')
    expect(JSON.stringify(saida.erro)).toContain('D-140, D-141: habilita a ddm e não diz')
    expect(readdirSync(raiz)).not.toContain('analises')
  })

  it('mapa que faz um campo do playbook alimentar dois campos da engine', () => {
    const pb = bancos()
    ;(pb.campos_da_engine?.ddm?.entrada as Record<string, string>)['alvo_capital'] = 'patrimonio_liquido_inicial'
    expect(erroDe(() => traducaoDaDdm(pb))).toEqual([
      {
        caminho: 'playbook',
        mensagem:
          'playbook bancos-b3: D-141: o nome patrimonio_liquido_inicial seria dado a dois campos da engine ' +
          'ddm, e cada campo do playbook alimenta um campo só da engine',
      },
    ])
  })

  it('nome de resultado igual a outra chave do ano', () => {
    const pb = bancos()
    ;(pb.campos_da_engine?.ddm?.resultado as Record<string, string>)['alvo_capital_aplicado'] = 'lucro'
    expect(erroDe(() => traducaoDaDdm(pb))).toEqual([
      {
        caminho: 'playbook',
        mensagem:
          'playbook bancos-b3: D-141: o nome lucro seria dado a duas chaves de cada ano do resultado da engine ddm',
      },
    ])
  })
})

describe('D-142, a lista do grupo opcional do conhecimento é a da engine', () => {
  it('os mesmos papéis opcionais, na mesma ordem', () => {
    expect(Object.keys(PAPEIS_OPCIONAIS_DA_ENGINE)).toEqual(['ddm'])
    expect([...PAPEIS_OPCIONAIS_DA_ENGINE.ddm.entrada]).toEqual([...PAPEIS_OPCIONAIS_DE_ENTRADA_DDM])
    expect([...PAPEIS_OPCIONAIS_DA_ENGINE.ddm.resultado]).toEqual([...PAPEIS_OPCIONAIS_DE_RESULTADO_DDM])
  })

  it('cada papel opcional é chave da porta com capital disponível, e não é chave da porta de bancos', () => {
    for (const papel of PAPEIS_OPCIONAIS_DE_ENTRADA_DDM) {
      expect(Object.keys(EntradaDdmComCapitalDisponivel.shape)).toContain(papel)
      expect(Object.keys(EntradaDdm.shape)).not.toContain(papel)
    }
    for (const papel of PAPEIS_OPCIONAIS_DE_RESULTADO_DDM) {
      expect(Object.keys(AnoDoResultadoComCapitalDisponivel.shape)).toContain(papel)
      expect(Object.keys(AnoDoResultado.shape)).not.toContain(papel)
    }
  })
})

/**
 * O playbook sintético de cima com o grupo opcional, só em memória: um input a mais,
 * `cap`, que faz o papel do capital disponível, e dois nomes de resultado. `cap` é
 * prefixo de `cap_fim` de propósito, como os outros nomes daqui.
 */
function sinteticoComCapital(): Playbook {
  const pb = sintetico()
  pb.inputs_obrigatorios.push({ campo: 'cap', onde_encontrar: 'texto de teste' })
  const mapa = pb.campos_da_engine?.ddm as {
    entrada: Record<string, string>
    resultado: Record<string, string>
  }
  mapa.entrada['capital_disponivel_inicial'] = 'cap'
  mapa.resultado['ajuste_capital_disponivel_aplicado'] = 'ajuste_cap'
  mapa.resultado['capital_disponivel_fim'] = 'cap_fim'
  return pb
}

/** A fixture sintética de seguradoras (conta de cabeça no arquivo dela) pelos nomes do mapa de cima. */
function entradaSinteticaComCapital(): Record<string, unknown> {
  const { base_exigencia_inicial, crescimento_base_exigencia, alvo_capital, capital_disponivel_inicial, ...resto } =
    structuredClone(SEGURADORA_SINTETICA) as unknown as Record<string, unknown>
  return {
    ...resto,
    base: base_exigencia_inicial,
    cresc: crescimento_base_exigencia,
    alvo: alvo_capital,
    cap: capital_disponivel_inicial,
  }
}

describe('D-142, a tradução com o grupo opcional do capital disponível', () => {
  it('a entrada com os nomes do mapa chega à engine igual à fixture, com o papel opcional', () => {
    const pelosPapeis = traducaoDaDdm(sinteticoComCapital()).paraAEngine(entradaSinteticaComCapital())
    expect(pelosPapeis).toEqual(SEGURADORA_SINTETICA)
    expect(pelosPapeis['capital_disponivel_inicial']).toBe('900')
  })

  it('a forma da entrada ganha o campo do playbook que faz o papel, e só com o grupo', () => {
    expect(Object.keys(traducaoDaDdm(sinteticoComCapital()).formaDaEntrada)).toContain('cap')
    expect(Object.keys(traducaoDaDdm(sintetico()).formaDaEntrada)).not.toContain('cap')
    expect(Object.keys(traducaoDaDdm(sintetico()).formaDaEntrada)).not.toContain('capital_disponivel_inicial')
  })

  it('sem o campo do capital disponível a entrada reprova, e com ele num mapa sem o grupo também', () => {
    const t = traducaoDaDdm(sinteticoComCapital())
    const { cap: _, ...semCap } = entradaSinteticaComCapital()
    expect(erroDe(() => t.paraAEngine(semCap)).map((e) => e.caminho)).toEqual(['cap'])
    // o mapa sem o grupo monta a entrada estrita de bancos, que não conhece a chave
    const semGrupo = traducaoDaDdm(sintetico())
    expect(erroDe(() => semGrupo.paraAEngine(entradaSinteticaComCapital())).length).toBeGreaterThan(0)
  })

  it('o resultado sai com os dois nomes do grupo, na ordem da engine, e sem papel sobrando', () => {
    const t = traducaoDaDdm(sinteticoComCapital())
    const { resultado } = executarDdmSeguradoras(
      { ...t.paraAEngine(entradaSinteticaComCapital()), cobertura_provisoes_tecnicas: 'suficiente' },
      t.nomesDaEntrada,
    )
    const traduzido = t.paraOResultado(resultado)
    const ano = (traduzido['anos'] as Record<string, unknown>[])[0] as Record<string, unknown>
    expect(Object.keys(ano)).toEqual([
      'ano',
      'roe_aplicado',
      'cresc_base',
      'alvo_aplicada',
      'ajuste_cap',
      'pl_inicio',
      'base_fim',
      'lucro',
      'capital_exigido',
      'retencao',
      'dividendo',
      'aporte_implicito',
      'payout',
      'payout_indefinido_porque',
      'pl_fim',
      'cap_fim',
      'fator_desconto',
      'dividendo_descontado',
    ])
    // a conta de cabeça da fixture, ano 1: CMR 550, ajuste 100, PLA do fim 825
    expect(ano['base_fim']).toBe('550')
    expect(ano['ajuste_cap']).toBe('100')
    expect(ano['cap_fim']).toBe('825')
    expect(t.esquemaDoResultado.safeParse(traduzido).success).toBe(true)
    const texto = JSON.stringify(traduzido)
    for (const papel of [
      ...PAPEIS_DE_ENTRADA_DDM,
      ...PAPEIS_DE_RESULTADO_DDM,
      ...PAPEIS_OPCIONAIS_DE_ENTRADA_DDM,
      ...PAPEIS_OPCIONAIS_DE_RESULTADO_DDM,
    ]) {
      expect(texto, papel).not.toContain(papel)
    }
  })

  it('o erro de decimal do capital disponível sai com o nome do mapa', () => {
    const t = traducaoDaDdm(sinteticoComCapital())
    const quebrada = { ...entradaSinteticaComCapital(), cap: 'abc' }
    expect(
      erroDe(() =>
        executarDdmSeguradoras(
          { ...t.paraAEngine(quebrada), cobertura_provisoes_tecnicas: 'suficiente' },
          t.nomesDaEntrada,
        ),
      ),
    ).toEqual([
      {
        caminho: '(calculo)',
        mensagem: 'campo "cap (Money<\'BRL\'>)": esperava texto decimal no formato [sinal]digitos[.digitos], recebeu texto "abc"',
      },
    ])
  })

  it('mapa com parte do grupo é recusado pela tradução, qualquer que seja a parte', () => {
    const GRUPO =
      'entrada.capital_disponivel_inicial, resultado.ajuste_capital_disponivel_aplicado, ' +
      'resultado.capital_disponivel_fim'
    const casos: ['entrada' | 'resultado', string, string][] = [
      ['entrada', 'capital_disponivel_inicial', 'resultado.ajuste_capital_disponivel_aplicado, resultado.capital_disponivel_fim'],
      ['resultado', 'ajuste_capital_disponivel_aplicado', 'entrada.capital_disponivel_inicial, resultado.capital_disponivel_fim'],
      ['resultado', 'capital_disponivel_fim', 'entrada.capital_disponivel_inicial, resultado.ajuste_capital_disponivel_aplicado'],
    ]
    for (const [parte, papel, presentes] of casos) {
      const pb = sinteticoComCapital()
      delete (pb.campos_da_engine?.ddm?.[parte] as Record<string, string>)[papel]
      expect(erroDe(() => traducaoDaDdm(pb)), papel).toEqual([
        {
          caminho: 'playbook',
          mensagem:
            'playbook bancos-b3: D-142: o grupo opcional da engine ddm entra inteiro ou não entra no mapa. ' +
            `São ${GRUPO}, e o mapa traz só ${presentes}`,
        },
      ])
    }
  })
})

/**
 * A tradução de bancos-b3 (D-145): a do mapa, mais a exigência de capital principal, que o
 * ponto único consome e a engine não. Os dois mapas que ela recusa passam na validação do
 * playbook, e por isso a recusa mora aqui.
 */
describe('D-145, a tradução de bancos-b3 leva a exigência ao ponto único', () => {
  const mapaDe = (pb: Playbook) =>
    pb.campos_da_engine?.ddm as unknown as { entrada: Record<string, string>; resultado: Record<string, string> }
  const semGrupo = (): Playbook => {
    const pb = structuredClone(bancos())
    for (const papel of PAPEIS_OPCIONAIS_DE_ENTRADA_DDM) delete mapaDe(pb).entrada[papel]
    for (const papel of PAPEIS_OPCIONAIS_DE_RESULTADO_DDM) delete mapaDe(pb).resultado[papel]
    return pb
  }
  const comColisao = (): Playbook => {
    const pb = structuredClone(bancos())
    mapaDe(pb).entrada['alvo_capital'] = 'exigencia_capital_principal'
    return pb
  }

  it('a forma da entrada é a do mapa mais a exigência, e a do mapa sozinha não a tem', () => {
    const daEngine = Object.keys(traducaoDaDdm(bancos()).formaDaEntrada)
    expect(daEngine).toContain('capital_principal_atual')
    expect(daEngine).not.toContain('exigencia_capital_principal')
    expect(Object.keys(traducaoDeBancos(bancos()).formaDaEntrada)).toEqual([...daEngine, 'exigencia_capital_principal'])
  })

  it('a entrada pelos nomes do playbook chega ao ponto único com cada valor no lugar', () => {
    const e = exemplo()
    const entrada: Record<string, unknown> = { ...e.premissas_do_usuario }
    for (const [campo, fato] of Object.entries(e.fatos as Record<string, { valor: unknown }>)) entrada[campo] = fato.valor
    expect(traducaoDeBancos(bancos()).paraAEngine(entrada)).toEqual(BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL)
  })

  it('entrada sem a exigência é recusada pelo ponto único, e não assume valor (RP-003)', () => {
    const { exigencia_capital_principal: _, ...sem } = BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL
    expect(erroDe(() => executarDdm(sem)).map((p) => p.caminho)).toEqual(['exigencia_capital_principal'])
  })

  const CASOS: [string, () => Playbook, string][] = [
    [
      'mapa sem o grupo do capital disponível',
      semGrupo,
      'playbook bancos-b3: D-145: o mapa da ddm não declara o grupo do capital disponível, e em bancos a ' +
        'retenção é medida contra o capital principal. Sem o grupo o comando não calcula',
    ],
    [
      'papel da engine apontado para a exigência',
      comColisao,
      'playbook bancos-b3: D-145: o mapa da ddm aponta um papel da engine para exigencia_capital_principal, ' +
        'que a engine não consome. Quem a consome são a R-105 e a R-106',
    ],
  ]

  for (const [nome, playbookCom, mensagem] of CASOS) {
    it(`${nome}: passa na validação do playbook, e o comando recusa sem calcular nem gravar`, () => {
      expect(EsquemaDePlaybook.safeParse(playbookCom()).success).toBe(true)
      expect(erroDe(() => traducaoDeBancos(playbookCom()))).toEqual([{ caminho: 'playbook', mensagem }])
      const raiz = raizTemporaria()
      const caminho = join(raiz, 'conhecimento', 'playbooks', 'bancos-b3.yaml')
      const texto = readFileSync(caminho, 'utf8')
      const mexido =
        playbookCom === semGrupo
          ? texto.replace(
              /^ {6}(capital_disponivel_inicial|ajuste_capital_disponivel_aplicado|capital_disponivel_fim): .+\n/gm,
              '',
            )
          : texto.replace(/^ {6}alvo_capital: .+$/m, '      alvo_capital: exigencia_capital_principal')
      expect(mexido).not.toBe(texto)
      writeFileSync(caminho, mexido)
      const saida = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: AGORA })
      expect(saida).toEqual({ ok: false, erro: { erro: 'entrada', problemas: [{ caminho: 'playbook', mensagem }] } })
      expect(readdirSync(raiz)).not.toContain('analises')
    })
  }
})
