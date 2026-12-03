> # Ressalva de leitura, obrigatória antes de usar qualquer coisa daqui
>
> **O que este arquivo é.** Registro de conferência de documentos de duas companhias, Banco do
> Brasil e Bradesco, com base no 3T26 (data-base 30/09/2026), feita em 29/11/2026 e revista em
> 03/12/2026 a pedido do curador. Serve para decidir o `onde_encontrar` dos campos de `bancos-b3`,
> para conferir de onde vêm os números citados nos vídeos `msYa10d005E` e `_7dBYc2d1e8`, e como
> material para as premissas BLOQUEANTES A1, A3, A4 e A5 de `docs/premissas-de-interpretacao-ddm.md`.
>
> **Alcance: duas companhias, um trimestre.** O que está aqui vale para esses dois bancos nesse
> trimestre. É indício para o setor, e não prova setorial. Os dois documentos usam nomes e
> definições diferentes para o mesmo indicador, e a seção 2 mostra onde.
>
> **Como foi lido.** Por extração de texto dos PDFs (`pdftotext`, página a página), e não por
> leitura da imagem renderizada. Onde a página tem duas colunas, a coluna foi recortada e lida
> separada. Gráfico não foi lido como número: onde o número só existe em gráfico, o texto diz.
>
> **Este arquivo não é fonte de verdade nem conhecimento.** Nada daqui entra em `conhecimento/`
> por cópia. O `onde_encontrar` de cada campo é texto do curador (seção 9 traz rascunhos para ele
> decidir), e o estado das BLOQUEANTES muda só por decisão dele.

# Conferência documental: Banco do Brasil e Bradesco, 3T26

## O que mudou na revisão de 03/12/2026

Uma revisão externa, feita por outra IA a pedido do curador, apontou omissões e erros. Cada ponto
foi conferido de novo nos mesmos PDFs antes de entrar aqui. O que entrou:

- O Fato Relevante do BB condiciona o próprio dividendo mínimo de 2027 (arts. 132, II, e 202, §§ 4º
  e 5º, da Lei 6.404/1976). A versão anterior trazia só o payout de 25% e a suspensão dos
  intermediários (seção 6).
- O art. 9º da Res. 4.958 foi lido inteiro: incisos IV e V e §§ 3º, 6º, 7º, 8º e 9º (seção 6).
- O patrimônio líquido do balanço foi aberto nos dois bancos, e a base do PL do quadro de capital
  do Bradesco foi resolvida (seções 1 e 4).
- A conta da tabela do BB fecha em R$ mil, e a diferença de 1 em R$ milhões é arredondamento
  (seção 4).
- O cronograma de saída do ajuste da Res. CMN 5.199/2024 (seção 4).
- O contexto do ROAE de 14,6% do Bradesco (seção 3).
- O balanço dos dois bancos não traz capital complementar nem nível II em linha do patrimônio
  líquido (seção 7).
- Saíram as frases que se apoiavam numa "verificação independente" sem registro que permitisse
  conferir (ressalva de origem e seção 8).
- Os rascunhos da seção 9 foram reescritos sem forma de ordem e sem generalizar dois bancos para o
  setor.

O que a revisão externa afirmou e **não** entrou, com o motivo, está na seção 11.

## Documentos abertos

Página "PDF" é a posição no arquivo. Página "impressa" é o número no rodapé. No Banco do Brasil as
duas diferem; no Bradesco coincidem nas páginas conferidas.

| Id | Documento | Companhia | Páginas | Obtido em | sha256 (início) |
|---|---|---|---|---|---|
| BB-AD | Análise do Desempenho 3T26, com as Demonstrações Contábeis | Banco do Brasil | 300 | investidor10, comunicado BBAS3 52512 | `068178f8b411282b` |
| BB-AP | Apresentação de Resultado 3T26 | Banco do Brasil | 34 | investidor10, comunicado BBAS3 52508 | `cbb8b2a9b12672c2` |
| BB-FR | Fato Relevante, remuneração aos acionistas 2026 e 2027 | Banco do Brasil | 2 | investidor10, comunicado BBAS3 52509 | `a018e3e3e4154c78` |
| BD-RA | Relatório de Análise Econômica e Financeira 3T26, com as Demonstrações Financeiras Consolidadas | Bradesco | 167 | investidor10, comunicado BBDC3 51180 | `bc388fd2e7c0d354` |
| BD-AP | Apresentação de resultados 3T26 ("Destaques 3T26") | Bradesco | 16 | investidor10, comunicado BBDC3 51181 | `cf0225cf125d27c7` |
| BD-PR | Análise Gerencial dos Resultados, Press Release 3T26 | Bradesco | 20 | investidor10, comunicado BBDC3 51183 | `17d52a24ffb5dd43` |
| BD-ES | Estatuto social em português, consolidado na Assembleia Geral Extraordinária de 10/03/2026 | Bradesco | 18 | investidor10, comunicado BBDC3 45060 | `93a77a056bf8f73b` |
| BD-EN | Estatuto social, tradução em inglês anexada ao Form 20-F na SEC (ex01-1) | Bradesco | n/a | sec.gov | n/a |
| RES | Resolução CMN nº 4.958/2021, texto vigente | Conselho Monetário Nacional | n/a | API de normativos do Banco Central | n/a |

**Datas.** O BD-RA é datado de 22/10/2026 ("Cidade de Deus, 22 de outubro de 2026"). O BB-AD traz
o relatório dos auditores datado de 11/11/2026 ("Brasília, 11 de novembro de 2026"). O BB-FR é
datado de 11/11/2026 e relata reunião do Conselho de 10/11/2026.

**Limite de origem.** Os PDFs vieram do investidor10, que repassa os arquivos entregues à CVM. O
conteúdo foi conferido pelo título e pelo período impressos em cada um, e não contra o site de RI
das companhias, o sistema da CVM ou a SEC.

---

## 1. Onde está cada dado do playbook

| Campo de `bancos-b3` | Banco do Brasil | Bradesco |
|---|---|---|
| `npl_90_e_cobertura` | BB-AD, PDF 58 (impressa 56), seção "Inadimplência e Cobertura", Figura 18; BB-AP, PDF 5 | BD-RA, PDF 13 (índice) e PDF 41 (índice e cobertura, quadro "Informações Selecionadas"); BD-PR, PDF 8 e 9; BD-AP, PDF 7 (índice) |
| `indice_basileia_atual` | BB-AD, PDF 47 (impressa 45), Tabela 38; BB-AD, PDF 282 (impressa 143 das Demonstrações Contábeis), nota 30, item f; BB-AP, PDF 13 | BD-RA, PDF 23, quadro "Basileia III, Conglomerado Prudencial"; BD-RA, PDF 138, nota 39; BD-PR, PDF 19; BD-AP, PDF 13 |
| `rwa_atual` | Os mesmos quadros do índice de Basileia: BB-AD PDF 47 e PDF 282 | Os mesmos quadros: BD-RA PDF 23 e PDF 138 |
| `roe_historico_3a` | BB-AD, PDF 13 (impressa 11), Tabela 1, linha "Retorno sobre Patrimônio Líquido (RSPL)": trimestres 3T25, 2T26, 3T26 e acumulados 9M25 e 9M26 | BD-RA, PDF 41, linha "Retorno Anualizado sobre PL Médio (ROAE)": cinco trimestres, de 3T25 a 3T26 |
| `patrimonio_liquido_inicial` | BB-AD, PDF 142 (impressa 3 das Demonstrações Contábeis), "Balanço patrimonial", coluna Consolidado: "Total do patrimônio líquido" 190.121.308, que inclui "Participação dos não controladores" 5.602.750 (R$ mil). A Tabela 1 (PDF 13) traz 190.121 como "Patrimônio Líquido" | BD-RA, PDF 61 (Demonstrações Financeiras Consolidadas, Balanço Patrimonial): "Patrimônio líquido atribuído aos acionistas controladores" 188.474.684 e "Total do Patrimônio Líquido" 190.277.181 (R$ mil). Os quadros gerenciais (PDF 41 e 43) trazem 188.475 como PL atribuído aos controladores |

O que os trechos dizem, copiados do documento:

- BB-AD, PDF 58: "A inadimplência acima de 90 dias encerrou setembro/26 em 6,08% e o índice de
  cobertura alcançou 137,8%."
- BD-RA, PDF 13: "O índice de atrasos acima de 90 dias alcançou 4,6% no trimestre".
- BD-RA, PDF 41: linha "Índice de Inadimplência (Em Atraso > 90 Dias / Carteira de Crédito)", 4,6
  no 3T26, e linha "Índice de Cobertura (Provisão para Carteira Expandida / Exposição Vencida > 90
  Dias Expandida)", 142,6 no 3T26.
- BB-AD, PDF 47, Tabela 38, coluna Set/26: "Índice de Basileia (PR/RWA) - (%)" 13,45; "Índice de
  Capital Principal (CP/RWA)" 10,80; "Ativos Ponderados pelo Risco (RWA)" 1.373.970 (R$ milhões).
- BD-RA, PDF 23, coluna Set26: "Índice Total" 16,0%; "Capital Principal" 12,1%; "Ativos Ponderados
  pelo Risco - RWA" 1.216.972 (R$ milhões).

**O balanço dos dois bancos traz duas linhas de patrimônio líquido.** O total inclui a participação
dos não controladores; a linha dos controladores não inclui. No Banco do Brasil, a conta dá
190.121.308 menos 5.602.750 = 184.518.558 (R$ mil, conta minha); o balanço não imprime essa linha
de controladores. No Bradesco, a linha dos controladores está impressa. O `onde_encontrar` atual de
`patrimonio_liquido_inicial` diz "patrimônio líquido consolidado", e no balanço do BB o número com
esse nome mais próximo é o total, com os não controladores dentro.

**O nome "Release" no playbook.** O Bradesco publica um "Press Release", que é também a primeira
parte do Relatório de Análise Econômica e Financeira (sumário do BD-RA, PDF 3: "Análise Gerencial
dos Resultados" e, logo abaixo, "Press Release | Destaques 3T26"). O Banco do Brasil não publica documento com
esse nome: o relatório equivalente se chama "Análise do Desempenho", e a apresentação se chama
"Apresentação de Resultado". Os `onde_encontrar` atuais de `roe_historico_3a`,
`indice_basileia_atual` e `npl_90_e_cobertura` dizem "Release", o que serve ao Bradesco e não acha o
documento do Banco do Brasil pelo nome.

**O que o autor apontou nos vídeos, conferido.** Os indicadores que ele mostra estão nos
documentos que ele cita: no BB, a apresentação (BB-AP) e o relatório de cerca de 300 páginas
(BB-AD tem 300); no Bradesco, a apresentação (BD-AP) e o relatório completo (BD-RA tem 167
páginas; o vídeo fala em "160 páginas"). A Basileia e o capital principal estão nas duas
apresentações (BB-AP PDF 13, BD-AP PDF 13).

---

## 2. As definições não são as mesmas nos dois bancos

| Indicador | Banco do Brasil (BB-AD, glossário) | Bradesco (BD-RA, PDF 41) |
|---|---|---|
| Inadimplência acima de 90 dias | PDF 120 (impressa 118): "INAD +90d: indicador calculado pela razão entre o saldo de operações em atraso acima de 90 dias e o saldo da carteira." | "Índice de Inadimplência (Em Atraso > 90 Dias / Carteira de Crédito)" |
| Cobertura | PDF 120: "Índice de Cobertura da Carteira de Crédito: relação entre o saldo de provisões e o saldo de operações vencidas há mais de 90 dias da carteira de crédito (total, PF, PJ, Agro ou Renegociada)." | "Índice de Cobertura (Provisão para Carteira Expandida / Exposição Vencida > 90 Dias Expandida)" |

No mesmo BD-RA, o gráfico da PDF 12 dá à cobertura outro rótulo: "Total de Provisão de Perda
Esperada / Exposição Vencida Acima de 90 Dias". O valor é o mesmo da linha da PDF 41.

A cobertura do Bradesco é calculada sobre a carteira expandida e a do Banco do Brasil sobre a
carteira de crédito. Os dois números não medem a mesma base. Isso não foi além do que os textos
dizem: o que entra em "carteira expandida" não foi aberto.

**As duas definições de NPL que o autor usou (Nota N-09 do inventário do `_7dBYc2d1e8`).** O
Bradesco publica dois indicadores diferentes. BD-AP, PDF 7, nota (1): "Inadimplência 15 a 90 dias
total de 4,2% em Set26, vs. 4,0% em Jun26." O gráfico principal da mesma página é "Carteira de
Crédito em Atraso Acima de 90 Dias - %". O "15 de 90 dias" da fala corresponde ao primeiro, e o
"acima de 90 dias" ao segundo. É fato do documento, e resolve a dúvida do item F-01 da fila
daquele relatório sobre qual definição vale: as duas existem, e são indicadores distintos.

---

## 3. ROAE e RSPL: os bancos publicam retorno sobre patrimônio médio

**Banco do Brasil.** BB-AD, glossário, PDF 120 e 121 (impressas 118 e 119), lido por coluna:
"Retorno sobre Patrimônio Líquido Anualizado (RSPL): razão entre o lucro líquido ajustado e a média
do patrimônio líquido, deduzida das participações de minoritários. Os valores são anualizados."

**Bradesco.** BD-RA, PDF 41: o nome da linha é "Retorno Anualizado sobre PL Médio (ROAE)", com a
nota (2): "Lucro Líquido Recorrente Acumulado no ano". O documento não diz como a média do PL é
calculada (quais saldos entram).

**O Bradesco publica quatro números de ROAE para o mesmo trimestre, com bases diferentes:**

| Número | Onde | O que o documento diz que é |
|---|---|---|
| 15,6% | BD-AP, PDF 2 | ROAE do 3T26 |
| 16,1% | BD-AP, PDF 2 ("Ex-aumento de capital"); BD-RA, PDF 6 ("(*) Não considera aumento de capital.") | O mesmo trimestre sem o aumento de capital de R$ 10 bi |
| 15,8% | BD-RA, PDF 41 | Lucro recorrente acumulado no ano, anualizado, sobre PL médio |
| 14,6% | BD-RA, PDF 53 (Relatório da Administração), painel "Informações Selecionadas 9M26" | Está no painel do acumulado de nove meses, ao lado de "LUCRO LÍQUIDO CONTÁBIL", R$ 19,2 bi. O painel não diz qual lucro entra no ROAE. Nota (1): "Considerando o aumento de capital, o ROAE seria de 14,4%" |

Os 15,6% e 16,1% que o autor cita no vídeo (`_7dBYc2d1e8`, 5:15 a 5:40) são os da apresentação.

**Um quadro trimestral não traz três anos.** A Tabela 1 do BB-AD traz três trimestres e dois
acumulados de nove meses; o quadro da PDF 41 do BD-RA traz cinco trimestres. O campo
`roe_historico_3a` pede três anos, e nenhum dos dois documentos sozinho os traz.

**Consequência para a `ddm` (premissa C1 e questão aberta (a) do `AGENTS.md`).** Os dois bancos
publicam retorno sobre patrimônio **médio**, e a `ddm` aplica o ROE sobre o patrimônio do **início**
do ano. Nenhum dos documentos traz a conversão entre as duas bases. Este registro não calcula a
diferença: só confirma, em documento, que o número publicado não é o que a engine usa.

---

## 4. Patrimônio líquido não é capital principal (material para a A1)

| R$ milhões, 30/09/2026 | Banco do Brasil (BB-AD PDF 47, Tabela 38; e PDF 282) | Bradesco (BD-RA PDF 23) |
|---|---|---|
| Patrimônio Líquido | 181.827 | 188.475 |
| Instrumento elegível a Capital Principal | 4.000 | não aparece |
| Minoritários/Outros | não aparece | 2.128 |
| Ajuste da Res. CMN 5.199/2024 (adoção inicial da 4.966) | 5.345 | 1.495 |
| Ajustes Prudenciais | (42.721) | (44.442) |
| **Capital Principal** | **148.450** | **147.656** |

**A coluna do BB não fecha em R$ milhões e fecha em R$ mil.** Em milhões, 181.827 + 4.000 + 5.345
menos 42.721 dá 148.451, e o quadro diz 148.450. Na nota 30 (BB-AD, PDF 282), em R$ mil:
181.826.563 + 4.000.000 + 5.345.382 menos 42.721.495 = 148.450.450, que é o Capital Principal
impresso. A diferença de 1 vem do arredondamento de cada linha para milhões. A coluna do Bradesco
fecha em milhões.

Os ajustes prudenciais do Banco do Brasil estão abertos em BB-AD, PDF 283 (impressa 144 das
Demonstrações Contábeis). Os maiores: créditos tributários de prejuízo fiscal e base negativa
(15.325), ativos intangíveis (13.080) e ativos atuariais de fundos de pensão (12.971), em R$ milhões.

A definição do BB-AD, glossário, PDF 121 (impressa 119): "Capital Principal: composto pelo
Patrimônio Líquido e contas de resultado, sendo deduzidos os Ajustes Prudenciais."

**Qual patrimônio líquido entra no quadro de capital.**

- Banco do Brasil: o PL de 181.827 da Tabela 38 é o do Conglomerado Prudencial (BB-AD, PDF 282: "a
  apuração do PR e do montante do RWA deve ser elaborada em bases consolidadas do Conglomerado
  Prudencial"). Ele não é nenhuma das linhas do balanço consolidado: o total é 190.121 e o dos
  controladores, pela conta da seção 1, 184.519. O balanço individual (Banco Múltiplo) traz
  181.263.
- Bradesco: o PL de 188.475 da PDF 23 é o mesmo número do "Patrimônio líquido atribuído aos
  acionistas controladores" do balanço consolidado (BD-RA, PDF 61, 188.474.684 em R$ mil).

**Capital principal dividido por cada base (contas minhas):**

| Base | Banco do Brasil | Bradesco |
|---|---|---|
| PL do quadro de capital | 148.450 / 181.827 = 0,816 | 147.656 / 188.475 = 0,783 |
| PL dos controladores no balanço consolidado | 148.450 / 184.519 = 0,805 | 147.656 / 188.475 = 0,783 |
| PL total do balanço consolidado, com não controladores | 148.450 / 190.121 = 0,781 | 147.656 / 190.277 = 0,776 |

**O ajuste da Res. CMN 5.199/2024 sai por cronograma.** BB-AD, PDF 282: a resolução "incluiu no
cálculo do Capital Principal o valor absoluto do ajuste negativo registrado no patrimônio líquido,
decorrente da aplicação em 1° de janeiro de 2025, dos critérios de constituição de provisão para
perdas esperadas previstos na Resolução CMN n° 4.966/2021", nos percentuais de "75%, até 31 de
dezembro de 2025", "50%, até 31 de dezembro de 2026", "25%, até 31 de dezembro de 2027" e "0%, a
partir de 1° de janeiro de 2028". Os quadros mostram o degrau: no BB, 8.018 em Dez/25 e 5.345 de
Mar/26 em diante (Tabela 38); no Bradesco, 2.242 em Set25 e 1.495 em Jun26 e Set26 (PDF 23).
8.018 × 50/75 = 5.345 e 2.242 × 50/75 = 1.495 (contas minhas). Pelo cronograma, a parcela cai à
metade em 2027 e zera em 2028, e o capital principal cai junto, sem saída de caixa.

**O que isso diz sobre a A1.** Nos dois bancos, em 30/09/2026, o capital principal ficou abaixo do
patrimônio líquido em todas as bases da tabela acima, entre 0,776 e 0,816 conforme a base. A A1
diz que, se o capital que a norma mede for menor que o PL, a engine subestima a retenção e
superestima o dividendo. Os documentos mostram que, nesses dois bancos e nessa data, ele é menor,
e que uma parte da diferença (o ajuste da 5.199) muda por cronograma até 2028. O tamanho do efeito
no resultado da engine não foi calculado aqui.

---

## 5. O RWA dos índices é o saldo da data (material para a A3)

Os índices dos dois bancos são publicados como capital dividido pelo RWA **da data**: as colunas
dos quadros são datas (Set/26, Jun/26, Set/25), e o BB-AD, Tabela 38, nota (4), diz que os valores
são "oriundos do DLO (Demonstrativo de Limites Operacionais)". A Resolução 4.958 aplica os
percentuais "ao montante RWA" (arts. 4º a 6º e 8º) sem falar em média. Nenhum dos documentos lidos
traz RWA médio como base de índice.

Isso é indício a favor do RWA do fim, que é o que a `ddm` usa. A A3 continua sendo decisão do
curador: a pergunta dela é sobre a conta da engine, e os documentos mostram como o índice é
publicado, não como um modelo de retenção deve contar.

---

## 6. A norma, lida direto (material para a A4)

A A4 citava as faixas de retenção "segundo a consolidação". O art. 9º foi lido inteiro na própria
norma (RES):

- Caput: "A insuficiência no cumprimento do ACP, apurado nos termos do art. 8º, ocasiona
  restrições": "I - ao pagamento de remuneração variável aos diretores e membros do conselho de
  administração", "II - ao pagamento de dividendos e de juros sobre o capital próprio", III (sobras
  e quotas-partes, de cooperativas), "IV - à recompra de ações próprias em qualquer montante" e "V -
  à redução do capital social, quando legalmente possível".
- § 1º: as restrições valem "enquanto perdurar a insuficiência de ACP verificada".
- § 3º: o excedente de Capital Principal usado para cumprir os mínimos dos arts. 4º (PR) ou 5º
  (Nível I) "não pode ser considerado para verificação da suficiência do ACP".
- § 4º: "As restrições aplicadas a cada atividade mencionada nos incisos I a III do caput
  correspondem aos seguintes percentuais do montante a ser pago", com 100% quando o valor
  considerado para a suficiência do ACP é inferior a 25% do fixado, 80% de 25% a 50%, 60% de 50% a
  75%, e 40% de 75% a 100%.
- § 6º: "Os montantes retidos por insuficiência de ACP não podem ser objeto de obrigação futura."
- § 7º: as restrições "se aplicam a insuficiências observadas quando da apuração dos valores a
  serem distribuídos, inclusive aqueles eventualmente antecipados".
- §§ 8º e 9º: o Banco Central pode fixar prazo máximo de insuficiência, e o plano de capital tem de
  ser emendado com as ações de correção.

**Diferença em relação ao texto da A4.** A A4 diz que a norma "retém 100%, 80%, 60% ou 40% do
lucro". O texto da norma diz que a restrição é um percentual **do montante a ser pago** (o
dividendo, os juros sobre capital próprio, a remuneração variável), e que a faixa depende de
quanto do **ACP** está cumprido. A recompra (inciso IV) é vedada em qualquer montante, sem faixa. O
que fica retido não vira dívida com o acionista (§ 6º). A redação da A4 deve ser revista pelo
curador com o texto ao lado.

**A norma está vigente.** Pelos dados da própria API de normativos do Banco Central, a Resolução
4.958 não foi revogada e teve quatro alterações: Res. CMN 5.038/2022, 5.049/2022, 5.194/2024 e
5.207/2025, esta a partir de 1º/1/2027. Todas mexem nos arts. 1º, 2º e 3º. Nenhuma mexe nos arts.
6º, 8º e 9º. O conteúdo das alterações não foi lido.

**Os requerimentos, na norma e nos documentos.** RES, art. 6º: capital principal mínimo de 4,5% do
RWA. Art. 8º: ACP Conservação de 2,5% desde 1º/4/2022, ACP Contracíclico com limite de 2,5% (§ 6º),
ACP Sistêmico para o Segmento 1 com limite de 2% (§ 9º). Nos documentos, em 30/09/2026:

- BD-RA, PDF 138, nota 39: ACP Conservação 2,5%, ACP Contracíclico 0,0%, ACP Sistêmico 1,0%, "ACP
  total 3,5%", "Margem excedente de Capital Principal 4,1%".
- BB-AD, PDF 283, nota 30, item h: "Índice de Capital Principal (ICP)", regulatório 8,00%, observado
  10,80%, com a nota "Inclui os adicionais de capital principal de conservação, contracíclico e
  sistêmico".

4,5% mais 3,5% dá os 8,00% que o Banco do Brasil publica como regulatório.

**A decisão de payout do Banco do Brasil não veio do art. 9º.** Na data, o índice de capital
principal estava em 10,80% contra 8,00% exigidos (BB-AD PDF 283): a restrição do art. 9º não estava
acionada. A decisão veio do Conselho, com base nas projeções de capital do próprio banco. O BB-FR
diz:

- Motivo: a decisão "considerou, entre outros fatores, a persistência da elevação da inadimplência
  na carteira de agronegócio e os seus reflexos sobre o custo do crédito e o lucro líquido,
  impactando as projeções de capital".
- Item 1, exercício 2026: reduz o payout "de 30%, consoante divulgado no Fato Relevante de 19 de
  janeiro de 2026, para 25%, limitando-o, assim, ao percentual correspondente ao dividendo mínimo
  obrigatório". Não haverá os anúncios intermediários previstos para 11/11/2026 e 19/11/2026, e o
  complemento do mínimo obrigatório "será anunciado em 17/02/2027, com pagamento em 10/03/2027".
- Item 2, exercício 2027: payout de "25% do lucro líquido ajustado do exercício, correspondente ao
  dividendo mínimo obrigatório, ficando sua declaração e distribuição condicionadas à
  compatibilidade do pagamento às projeções de capital do BB ao término do exercício,
  circunstância a ser informada pelos órgãos da administração à Assembleia Geral Ordinária que se
  realizará em 2028, nos termos dos artigos 132, inc. II, e 202, § 4º, ambos da Lei nº
  6.404/1976".
- Item 3: "não serão declarados ou distribuídos dividendos intermediários ao longo de 2027".
- Item 4: encerrado 2027, a administração avaliará "se as projeções de capital são aptas a permitir
  a distribuição dos dividendos mínimos obrigatórios aos acionistas", e que a "parcela do lucro do
  exercício de 2027 que não for distribuída deverá ser registrada em reserva especial, a ser
  revertida tão logo as projeções melhorem e as reservas não sejam consumidas na forma do artigo
  202, § 5º da Lei nº 6.404/1976".
- Fecho: as decisões "têm natureza prudencial e temporária" e estão amparadas na "Política
  Específica de Remuneração aos Acionistas do BB".

Ou seja: para 2027, nem o mínimo obrigatório está garantido. O mecanismo é o da Lei das S.A., e não
o da Res. 4.958. A referência ao art. 202, § 4º, aparece só no item 2 (2027); o item 1 (2026)
limita o payout ao mínimo e não cita o artigo. As leis citadas (arts. 132 e 202 da Lei 6.404/1976)
não foram abertas: o que está aqui é o que o Fato Relevante diz delas.

---

## 7. Capital complementar e nível II (material para a A5)

| R$ milhões, 30/09/2026 | Banco do Brasil (BB-AD PDF 282) | Bradesco (BD-RA PDF 23) |
|---|---|---|
| Capital Complementar | 27.492, "Letra financeira subordinada perpétua" | 18.816 |
| Nível II | 8.801, "Dívidas subordinadas elegíveis a capital (normas anteriores à Basileia III) - Recursos captados do FCO" | 27.828 |

No Banco do Brasil o nível II encolhe por regra: BB-AD PDF 282, nota 1, "em 2026, os saldos do FCO
correspondem à aplicação do limitador de 30% (40% em 2025)".

**Esses instrumentos não estão em linha do patrimônio líquido no balanço.** No BB (BB-AD, PDF 142),
o patrimônio líquido consolidado tem as linhas capital, instrumento elegível ao capital principal
(o de 4.000, que é Capital Principal, e não Complementar), reservas, outros resultados abrangentes,
ações em tesouraria, lucros acumulados e não controladores; nenhuma delas é letra financeira
perpétua. No Bradesco (BD-RA, PDF 61), o passivo traz "Dívidas subordinadas" de 49.272.445 (R$ mil),
e o patrimônio líquido não tem linha de instrumento de capital. Em qual linha do passivo do BB
estão as letras perpétuas não foi aberto, nem por que a dívida subordinada do Bradesco no balanço
(49.272) é maior que a soma dos dois níveis no quadro de capital (46.644).

Os dois bancos têm instrumentos que contam para o índice de Basileia e não são patrimônio líquido,
que é o que a A5 descreve.

---

## 8. Dividendo da PN do Bradesco

- BD-RA, PDF 57 (Relatório da Administração): "são conferidos às ações preferenciais dividendos 10%
  maiores do que os atribuídos às ordinárias."
- BD-ES, Artigo 6º, Parágrafo Segundo, alínea b: "dividendos 10% (dez por cento) maiores que os
  atribuídos às ações ordinárias". É a versão aprovada na assembleia de 10/03/2026, antes do aumento
  de capital (o caput ainda traz capital social de R$ 93,77 bilhões). A tradução em inglês (BD-EN)
  tem o mesmo texto.
- BD-RA, PDF 41, as duas linhas "Dividendos/JCP por Ação", uma para ON e uma para PN, as duas
  marcadas "(Após IR)", 3T26: R$ 0,29 e R$ 0,32. A nota (1) diz que as ações foram ajustadas pelas
  bonificações e desdobramentos. A razão é 0,32 / 0,29 = 1,103, com os valores arredondados em
  centavos.
- Esses valores são os do quadro do relatório. Os anúncios de JCP do trimestre não foram abertos.

**Consequência para a `ddm` (questão aberta (c) do `AGENTS.md`).** O dividendo por ação não é o
mesmo nas duas classes do Bradesco, e a `ddm` hoje dá um valor por ação único. Isso é pergunta de
engine, e fica para decisão.

---

## 9. Rascunhos de `onde_encontrar`, aprovados pelo curador

Rascunhos feitos a partir dos dois documentos acima. O curador aprovou os quatro sem edição em
03/12/2026 (D-129), e o texto que vale é o de `conhecimento/playbooks/bancos-b3.yaml`. Não levam número de página, porque a página muda a cada trimestre: as páginas ficam neste
registro, que é datado. Os nomes de documento do BB e do Bradesco aparecem como exemplos de nome, e
não como a lista dos bancos que o texto cobre.

- `patrimonio_liquido_inicial`: "Balanço patrimonial consolidado das demonstrações financeiras,
  grupo do patrimônio líquido. O balanço separa o patrimônio dos controladores da participação dos
  não controladores; alguns bancos imprimem a linha dos controladores e outros só o total e a linha
  dos não controladores. O patrimônio líquido que aparece no quadro de capital regulatório pode ser
  de outra base."
- `npl_90_e_cobertura`: "Relatório trimestral de resultados da companhia (o nome varia: Análise do
  Desempenho no Banco do Brasil, Relatório de Análise Econômica e Financeira no Bradesco) e a
  apresentação de resultados, na parte de qualidade da carteira de crédito: índice de
  inadimplência acima de 90 dias e índice de cobertura. O glossário ou a nota da linha diz sobre
  qual carteira a cobertura é calculada, e a base pode ser diferente de um banco para outro. Alguns
  bancos publicam também a inadimplência de 15 a 90 dias, que é outro indicador."
- `indice_basileia_atual` e `rwa_atual`: "Relatório trimestral de resultados, parte de capital ou
  Basileia, e a nota explicativa de gerenciamento de capital das demonstrações financeiras: quadro
  com Patrimônio de Referência, Capital Principal, Ativos Ponderados pelo Risco (RWA) e os índices,
  na data do balanço. O quadro é apurado no Conglomerado Prudencial, e o patrimônio líquido que
  aparece nele pode ser diferente do patrimônio líquido do balanço consolidado."
- `roe_historico_3a`: "Relatório trimestral de resultados, quadro de destaques ou de informações
  selecionadas: linha de retorno sobre patrimônio líquido (o nome varia: RSPL no Banco do Brasil,
  ROAE no Bradesco). Um relatório trimestral traz menos de três anos de série; os anos anteriores
  ficam nos relatórios dos exercícios anteriores. A base declarada pode ser patrimônio médio, lucro
  ajustado ou recorrente, trimestre ou acumulado no ano, e o mesmo banco pode publicar mais de um
  número para o mesmo período."

---

## 10. O que continua aberto

- Como cada banco calcula a média do patrimônio no ROAE e no RSPL: nenhum dos dois documentos diz.
- Qual lucro entra no ROAE de 14,6% do Bradesco (seção 3).
- O que entra na "carteira expandida" do Bradesco.
- Em qual linha do passivo do BB estão as letras financeiras perpétuas, e a diferença entre a dívida
  subordinada do balanço do Bradesco e os dois níveis do quadro de capital (seção 7).
- O estatuto do Bradesco consolidado depois do aumento de capital de outubro de 2026, e a
  quantidade de ações ON e PN depois dele.
- A base do dividendo: o BB fala em "lucro líquido ajustado" no payout; a relação entre esse lucro,
  o lucro contábil e o lucro que a Lei 6.404/1976 usa para o mínimo obrigatório não foi aberta.
- A parte do provento paga como juros sobre capital próprio e como dividendo.
- Meta interna de capital de cada banco, se publicada.
- As normas que a Res. 4.958 cita e não foram lidas: a Res. CMN 4.955/2021 (composição do
  Patrimônio de Referência e deduções) e o conteúdo das alterações, inclusive a 5.207/2025. A razão
  de alavancagem não foi verificada.
- A operação de seguros dentro do Bradesco e o perímetro do Conglomerado Prudencial (hipótese H2
  de `docs/premissas-de-interpretacao-ddm.md`).
- Os números das apresentações que só existem em gráfico não foram lidos como número.
- Conferência contra o site de RI, o sistema da CVM e a SEC, em vez do repasse do investidor10.
- O estado das BLOQUEANTES A1, A3, A4 e A5: este registro traz material, e não muda estado.

---

## 11. Afirmações da revisão externa que não entraram

| Afirmação | Por que não entrou |
|---|---|
| O PL de 190.121 do BB só aparece em relatório de corretora, e não no balanço oficial | Está na Tabela 1 (BB-AD, PDF 13) e no balanço consolidado (PDF 142) |
| Usar 190.121 como "PL contábil consolidado" na conta da A1 (0,781) | O número inclui 5.602.750 mil de não controladores; a tabela da seção 4 mostra as três bases |
| Citar páginas do 3T26 dentro do `onde_encontrar` | A página muda a cada trimestre, e o texto do playbook não é datado; as páginas ficam aqui |
| Letras perpétuas de capital complementar podem estar no patrimônio líquido | Nos dois balanços, nenhuma linha do patrimônio líquido é esse instrumento (seção 7) |
| "Não conferido" para inadimplência, cobertura, ROAE e nota 39 do Bradesco | Foram lidos nos PDFs (seções 1, 3 e 6); a revisão externa não abriu esses PDFs |
| Datas e identidade linha a linha com o Form 6-K na SEC | A frase que a revisão contestou saiu; nada foi conferido na SEC |
| Razão de alavancagem com mínimo de 3% pela Res. CMN 4.615/2017, e instrução normativa de 2026 sobre risco de mercado | Não foram abertas aqui; ficam como pergunta, sem número, na seção 10 |
| Inferências sobre o efeito de créditos tributários, juros de capital complementar e perímetro de seguros | São raciocínio da revisão, e não fato de documento; as perguntas ficam na seção 10 |
