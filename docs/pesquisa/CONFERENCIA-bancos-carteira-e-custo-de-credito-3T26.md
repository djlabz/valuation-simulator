> # Ressalva de leitura, obrigatória antes de usar qualquer coisa daqui
>
> **O que este arquivo é.** Registro de conferência de onde Banco do Brasil, Bradesco e Itaú
> publicam o saldo da carteira de crédito e o custo de crédito no 3T26 (data-base 30/09/2026),
> feita em 06/12/2026 a pedido do curador. Serve para o `onde_olhar` da heurística H-002, que a
> D-131 deixou esperando esta conferência.
>
> **Alcance: três companhias, um trimestre.** É indício para o setor, e não prova setorial. Os três
> bancos usam nomes e definições diferentes para os dois indicadores, e a seção 2 mostra onde.
>
> **Como foi lido.** Por extração de texto dos PDFs (`pdftotext -layout`, página a página), e não
> por leitura da imagem renderizada. Gráfico não foi lido como número: onde o número só existe em
> gráfico, o texto diz.
>
> **Este arquivo não é fonte de verdade nem conhecimento.** Nada daqui entra em `conhecimento/`
> por cópia. O texto da heurística é do curador.

# Conferência documental: carteira de crédito e custo de crédito, 3T26

## Documentos abertos

Arquivos que já tinham sido abertos nas conferências da D-129 e da D-130, baixados de novo em 06/12/2026. O sha256
de cada um bate com o registrado em `CONFERENCIA-bancos-bb-bradesco-3T26.md` e em
`CONFERENCIA-itau-3T26.md`. Página "PDF" é a posição no arquivo; página "impressa" é o número no
rodapé ou no topo, quando difere.

| Id | Documento | sha256 (início) |
|---|---|---|
| BB-AD | Análise do Desempenho 3T26, Banco do Brasil | `068178f8b411282b` |
| BB-AP | Apresentação de Resultado 3T26, Banco do Brasil | `cbb8b2a9b12672c2` |
| BD-RA | Relatório de Análise Econômica e Financeira 3T26, Bradesco | `bc388fd2e7c0d354` |
| BD-AP | Apresentação de resultados 3T26, Bradesco | `cf0225cf125d27c7` |
| IT-AG | Análise Gerencial da Operação 3T26, Itaú | `e823b64e03edcc11` |
| IT-AP | Apresentação de resultados 3T26, Itaú | `e88c1a7c27b3e1a6` |

**Limite de origem.** Os PDFs vieram do investidor10, que repassa os arquivos entregues à CVM, como
nas duas conferências anteriores. Não foram conferidos contra o site de RI nem contra o sistema
da CVM.

---

## 1. Onde está cada dado

| Dado | Banco do Brasil | Bradesco | Itaú |
|---|---|---|---|
| Saldo da carteira de crédito | BB-AD, PDF 54 (impressa 52), parte "Crédito", Tabela 43, "Carteira de Crédito e Carteira de Crédito Expandida"; BB-AD, PDF 13 (impressa 11), Tabela 1, linha "Carteira de Crédito Expandida"; BB-AP, PDF 5, em gráfico | BD-RA, PDF 10, "Carteira de Crédito Expandida", quadro por característica de cliente, produto e moeda; BD-RA, PDF 41, "Informações Selecionadas", linha "Carteira de Crédito Expandida"; BD-RA, PDF 42, quadro "Carteira Segregada por Modalidade", com a composição da carteira expandida; BD-AP, PDF 3 | IT-AG, PDF 3 (impressa 5), linha "Total de Operações de Crédito com Garantias Financeiras Prestadas e Títulos Privados"; IT-AG, PDF 5 (impressa 7), Sumário Executivo, quadro "Carteira de Crédito com Garantias Financeiras Prestadas e Títulos Privados"; IT-AG, PDF 19 (impressa 21), seção "Carteira de Crédito"; IT-AP, PDF 3 |
| Custo de crédito em reais | BB-AD, PDF 57 (impressa 55), parte "Qualidade do Crédito", Tabela 45, "Custo do Crédito da Carteira Expandida"; BB-AD, PDF 13, Tabela 1, linha "Custo do Crédito"; BB-AD, PDF 17 (impressa 15), Tabela 3, "Demonstração do Resultado com Realocações", linha "Custo do Crédito"; BB-AP, PDF 4, em gráfico | BD-RA, PDF 7, demonstração do resultado recorrente, linha "Despesa de PDD Expandida"; BD-RA, PDF 12, quadro "Despesa com PDD Expandida"; BD-RA, PDF 41, linha "Despesa de PDD Expandida"; BD-AP, PDF 9 | IT-AG, PDF 11 (impressa 13), seção "Custo do crédito", quadro com as três parcelas; IT-AG, PDF 4 e 5, linha "Custo do Crédito" da demonstração de resultado gerencial; IT-AP, PDF 9, em gráfico; IT-AP, PDF 25 |
| Custo de crédito sobre a carteira | BB-AP, PDF 4, em gráfico, "Despesas/Carteira (%)". O BB-AD não traz esse índice nas páginas conferidas | BD-RA, PDF 12, em gráfico, "PDD Expandida / Carteira de Crédito Expandida (Anualizado)", e no texto da página | IT-AG, PDF 11, linha "Custo do Crédito / Carteira de Crédito (*) - Anualizado (%)"; IT-AG, PDF 6 (impressa 8), no texto; IT-AP, PDF 9, em gráfico |
| Definição | BB-AD, PDF 119 (impressa 117), glossário, verbetes "Carteira de Crédito", "Carteira de Crédito Expandida" e "Custo do Crédito"; BB-AD, PDF 57, texto da página; BB-AP, PDF 4 e 15, notas de rodapé | BD-RA, PDF 12, linhas do quadro e nota (1); BD-RA, PDF 42, notas (1) e (2) do quadro por modalidade | IT-AG, PDF 29 (impressa 31), glossário; IT-AG, PDF 11, nota (*); IT-AP, PDF 9, notas |

O que os trechos dizem, copiados do documento:

- BB-AD, PDF 57: "O Custo do Crédito, que corresponde ao total das despesas de perda esperada
  (conforme a Resolução CMN nº 4.966/21), somada aos descontos concedidos e deduzidas das receitas
  com recuperação de crédito, totalizou R$ 21,2 bilhões no 3T26."
- BB-AP, PDF 4, nota (1) do índice: "Despesas de Perda Esperada - 12 Meses / Média da Carteira de
  Crédito - 12 meses."
- BB-AD, PDF 119, glossário: "Carteira de Crédito Expandida: corresponde à carteira de crédito
  acrescida das operações com títulos e valores mobiliários privados (TVM privados) e das garantias
  prestadas."
- BD-RA, PDF 42, notas do quadro "Carteira Segregada por Modalidade": "(1) Operações off-balance; e
  (2) Inclui Debêntures, CDCA (Certificado de Direitos Creditórios do Agronegócio), CRI (Certificados
  de Recebíveis Imobiliários), FIDC (Fundo de Investimento em Direitos Creditórios) e demais produtos
  com característica de crédito."
- BD-RA, PDF 12: "O custo de crédito total foi de 3,7% no 3T26". O quadro "Despesa com PDD
  Expandida" soma "Despesa de Provisão com Perdas Esperadas" e "Receitas de Recuperação de Créditos
  Baixados para Prejuízo Líquidas de Descontos Concedidos (1)", com a nota "(1) Inclui resultado
  com BNDU e outros."
- IT-AG, PDF 29: "Custo do Crédito. Composto por despesa de perda esperada, Descontos Concedidos e
  Recuperação de Créditos baixados como Prejuízo" e "Custo do Crédito sobre a Carteira de Crédito.
  É calculado por meio da divisão do Custo do Crédito pela média dos dois últimos trimestres da
  Carteira de Crédito."
- IT-AG, PDF 11, nota (*): "Saldo médio da carteira de crédito (incluindo títulos e valores
  mobiliários) e garantias financeiras prestadas."

## 2. O que muda de um banco para outro

1. **O nome.** "Custo do Crédito" é o valor em reais no BB e no Itaú. No Bradesco, o valor em reais
   se chama "Despesa com PDD Expandida", e "custo de crédito" é o índice sobre a carteira.
2. **O índice sobre a carteira não mede a mesma coisa nos três.**
   - No BB, o índice da apresentação usa só a despesa de perda esperada em 12 meses, sem descontos
     nem recuperação, sobre a carteira média de 12 meses.
   - No Bradesco, é a despesa com PDD expandida, anualizada, sobre a carteira expandida.
   - No Itaú, é o custo do crédito do trimestre, anualizado, sobre a média dos dois últimos
     trimestres da carteira.
3. **O que entra na carteira.** Nos três, a carteira de referência soma ao crédito outras
   operações, e cada banco abre de um jeito. O BB separa a carteira de crédito da carteira
   expandida, que soma TVM privados e garantias prestadas. O Bradesco abre a carteira expandida em
   carteira de crédito, avais e fianças ("Operações off-balance") e outros produtos com
   característica de crédito, como debêntures, CRI e FIDC (BD-RA, PDF 42). O Itaú inclui garantias
   financeiras prestadas e títulos privados no próprio nome do total.
4. **O que é lido em gráfico.** O índice do BB só aparece em gráfico nas páginas conferidas. No
   Bradesco, o número do 3T26 está no texto da página, e a série está no gráfico. No Itaú, o índice
   está em linha de quadro.
5. **Onde o custo em reais aparece.** Nos três, ele está também na demonstração de resultado
   gerencial: Tabela 3 no BB-AD, demonstração do resultado recorrente no BD-RA e resultado gerencial
   no IT-AG. Na apresentação do Bradesco, ele está na página "Margem Financeira" (BD-AP, PDF 9).

## 3. Conferência independente

Em 06/12/2026, a pedido do curador, outra IA (ChatGPT, modo Work) fez a mesma conferência às cegas,
sem ver este registro, nos mesmos seis PDFs principais: os sha256 completos que ela calculou começam
pelos prefixos da tabela de documentos. Ela chegou às mesmas linhas, quadros e definições nos três
bancos, sem divergência. O que ela trouxe a mais foi conferido aqui, página por página, antes de
entrar na seção 1: o glossário do BB-AD (PDF 119), a composição da carteira expandida do Bradesco
(BD-RA, PDF 42), a linha da demonstração do resultado recorrente do Bradesco (BD-RA, PDF 7), o
total do Itaú no sumário gerencial (IT-AG, PDF 3) e o texto do índice do Itaú (IT-AG, PDF 6), além
das páginas das apresentações. O relatório dela está em
`docs/pesquisa/conferencia-externa-carteira-custo-credito-3T26.md`, com ressalva no topo (D-080).

## 4. Notas

- Na Tabela 45 do BB-AD (PDF 57), as parcelas fecham com o total em cada coluna, com diferença de
  1 em R$ milhões no 2T26, que é arredondamento: −18.831 + 1.865 − 1.510 = −18.476, contra −18.477
  impresso.
- A capa do IT-AG diz "1o trimestre de 2026", e o conteúdo é do 3T26, como já registrado em
  `CONFERENCIA-itau-3T26.md`.

## 5. Carteira do Banco do Brasil por segmento, acrescentada em 13/12/2026

Acrescentada pelo chat de arquitetura em 13/12/2026, no mesmo BB-AD da tabela de documentos, para a
nota de ativo NA-001 (D-137). Esta seção não passou pela conferência às cegas da seção 3.

- **Onde está.** BB-AD, PDF 54 (impressa 52), Tabela 43, "Carteira de Crédito e Carteira de Crédito
  Expandida", em R$ milhões, com saldos de set/25, jun/26 e set/26 e uma coluna "Part. %" para cada
  data.
- **O que a tabela mostra.** A carteira de crédito se divide em "Interna" e "Exterior", e a interna
  em três segmentos: "Pessoa Física", "Pessoa Jurídica" e "Agronegócio". O agronegócio se abre em
  "Pessoa Física" e "Pessoa Jurídica". A coluna "Part. %" do agronegócio traz 33,2, 33,0 e 33,9 nas
  três datas.
- **Nota, conta que não fecha.** O saldo do agronegócio dividido pelo total da carteira de crédito
  dá 32,8% em set/25 (398.790 sobre 1.214.345), 33,8% em jun/26 (421.550 sobre 1.245.872) e 32,7% em
  set/26 (403.588 sobre 1.235.239), contra 33,2, 33,0 e 33,9 impressos. As participações impressas
  de set/26 somam 100,0 (29,3 + 31,8 + 33,9 + 5,0). O motivo da diferença não foi achado.
- **Nota, número de vídeo que o documento não mostra.** No vídeo msYa10d005E (I-076, 16:45 a 17:04) o
  autor diz que o agronegócio, "juntando só o agro nas as pessoas físicas expostas ao agro, dá quase
  50% da carteira". A Tabela 43 não traz esse número, e a linha de agronegócio já inclui o produtor
  pessoa física. O número do vídeo não entrou na nota.
