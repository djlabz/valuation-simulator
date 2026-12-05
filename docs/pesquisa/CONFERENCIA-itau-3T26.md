> # Ressalva de leitura, obrigatória antes de usar qualquer coisa daqui
>
> **O que este arquivo é.** Registro de conferência de documentos de uma companhia, o Itaú
> Unibanco Holding, com base no 3T26 (data-base 30/09/2026), feita em 05/12/2026. Serve para
> testar, num terceiro banco, os `onde_encontrar` de `bancos-b3` aprovados na D-129 a partir de
> Banco do Brasil e Bradesco, e como material para as premissas BLOQUEANTES A1, A3, A4 e A5 de
> `docs/premissas-de-interpretacao-ddm.md`.
>
> **Alcance: uma companhia, um trimestre.** Junto com o registro de Banco do Brasil e Bradesco
> (`docs/pesquisa/CONFERENCIA-bancos-bb-bradesco-3T26.md`), são três bancos numa data. É indício
> para o setor, e não prova setorial.
>
> **Como foi lido.** Por extração de texto dos PDFs (`pdftotext`, página a página), e não por
> leitura da imagem renderizada. Gráfico não foi lido como número: onde o número só existe em
> gráfico, o texto diz.
>
> **Este arquivo não é fonte de verdade nem conhecimento.** Nada daqui entra em `conhecimento/`
> por cópia. Mudança de `onde_encontrar` é texto do curador (a seção 10 traz os rascunhos que ele
> aprovou), e o estado das BLOQUEANTES muda só por decisão dele.

# Conferência documental: Itaú Unibanco, 3T26

## Documentos abertos

Página "PDF" é a posição no arquivo. Página "impressa" é o número no rodapé, quando difere.

| Id | Documento | Páginas | Obtido em | sha256 (início) |
|---|---|---|---|---|
| IT-AG | Análise Gerencial da Operação, 3T26 (a capa diz "1o trimestre de 2026"; o conteúdo é do 3T26, com colunas 3T26, 2T26 e 3T25) | 31 | investidor10, comunicado ITUB 51663 | `e823b64e03edcc11` |
| IT-DC | Demonstrações Contábeis Condensadas Individuais e Consolidadas em BRGAAP, 30/09/2026, com o Relatório da Administração | 120 | investidor10, comunicado ITUB 51667 | `458cd5f0a67b9000` |
| IT-IF | Demonstrações Contábeis Consolidadas Condensadas em IFRS, 30/09/2026 | 135 | investidor10, comunicado ITUB 51655 | `56d44f4dfab1bc38` |
| IT-P3 | Gerenciamento de Riscos e Capital, Pilar 3, 3º trimestre de 2026 | 74 | investidor10, comunicado ITUB 51657 | `84f85e4aa3254f85` |
| IT-AP | Reunião pública com analistas e de divulgação de resultados 3T26 (apresentação) | 27 | investidor10, comunicado ITUB 51661 | `e88c1a7c27b3e1a6` |
| IT-FR | Fato Relevante, Projeções 2026, de 03/11/2026 | 1 | investidor10, comunicado ITUB 51658 | `607a10863e29ff52` |
| BB-IF | Relatório da Administração 9M26 IFRS, com as Demonstrações Contábeis em IFRS | 107 | investidor10, comunicado BBAS3 52506 | `7d01ccdc889da7ae` |
| BD-IF | Relatório de Análise Econômica e Financeira, Demonstrações Financeiras Consolidadas em IFRS, 3T26 | 132 | investidor10, comunicado BBDC3 51182 | `c3029be0691eae27` |
| RES | Resolução CMN nº 4.958/2021, texto vigente | n/a | API de normativos do Banco Central | n/a |

BB-IF e BD-IF foram abertos só para a seção 2, item 1: comparar o patrimônio líquido em IFRS com
o do registro de Banco do Brasil e Bradesco.

**Limite de origem.** Os PDFs vieram do investidor10, que repassa os arquivos entregues à CVM. O
site de RI do Itaú recusou o acesso automatizado (HTTP 403). O conteúdo foi conferido pelo título
e pelo período impressos em cada um, e não contra o site de RI, o sistema da CVM ou a SEC.

---

## 1. Onde está cada dado do playbook, no Itaú

| Campo de `bancos-b3` | Itaú |
|---|---|
| `patrimonio_liquido_inicial` | IT-DC, PDF 13 (impressa 47), Balanço Patrimonial Consolidado Condensado, em R$ milhões: "Total do Patrimônio Líquido dos Acionistas Controladores" 219.894, "Participação de Acionistas Não Controladores" 9.001, "Total do Patrimônio Líquido" 228.895. IT-IF, PDF 13: "Total do Patrimônio Líquido dos Acionistas Controladores" 229.270, "Total do Patrimônio Líquido" 239.262. IT-AG, PDF 3 (impressa 5): "Patrimônio Líquido" 219.894 |
| `roe_historico_3a` | IT-AG, PDF 3 (impressa 5): "Retorno Recorrente Gerencial sobre o Patrimônio Líquido Médio anualizado - Consolidado", 23,6% no 3T26, e a mesma linha para o Brasil, 24,5%; colunas 3T26, 2T26, 3T25, 9M26 e 9M25. IT-DC, PDF 4 (impressa 38): o recorrente gerencial e o contábil, só 9M26 e 9M25 |
| `indice_basileia_atual` e `rwa_atual` | IT-AG, PDF 21 (impressa 23), quadro "Índices de Capital"; IT-DC, PDF 112 (impressa 146), nota de gerenciamento de capital, item I; IT-P3, PDF 25 e 26 (impressas 21 e 22), tabela CC1, e PDF 27 (impressa 23), tabela CC2 |
| `npl_90_e_cobertura` | IT-AG, PDF 3 (índice acima de 90 dias), PDF 12 (impressa 14, índices de 15 a 90 dias e acima de 90 dias), PDF 14 (impressa 16, carteira e cobertura por estágio) e PDF 29 (impressa 31, glossário); IT-AP, PDF 8 (cobertura por estágio, em gráfico) |

O que os trechos dizem, copiados do documento:

- IT-AG, PDF 3: "Índice de Inadimplência (90 dias) - Total (5)", 2,0% no 3T26, com a nota (5)
  "Inclui títulos e valores mobiliários".
- IT-AG, PDF 12: "O índice de inadimplência entre 15 e 90 dias (NPL 15-90) total reduziu 0,1 p.p.
  em relação ao trimestre anterior fechando o trimestre em 1,7%."
- IT-AG, PDF 21, coluna 3T26, em R$ milhões: "Capital Principal" 206.009; "Exposição Total
  Ponderada pelo Risco (RWA)" 1.626.445; "Índice de Capital Principal" 12,7%; "Índice de Basileia
  (PR/RWA)" 15,4%.

---

## 2. Os cinco `onde_encontrar` da D-129, testados no Itaú

### 2.1 `patrimonio_liquido_inicial`: serve, e falta um ponto

O texto aprovado manda ao "Balanço patrimonial consolidado das demonstrações financeiras" e diz
que o balanço separa controladores de não controladores. No Itaú, as duas linhas estão impressas
(IT-DC, PDF 13).

**O que o texto não diz.** O Itaú publica dois conjuntos de demonstrações consolidadas, um em
BRGAAP (normas do Banco Central) e outro em IFRS, e o patrimônio líquido muda entre eles. O mesmo
acontece nos outros dois bancos:

| R$ milhões, 30/09/2026 | Normas do Banco Central | IFRS |
|---|---|---|
| Itaú, PL dos controladores | 219.894 (IT-DC, PDF 13) | 229.270 (IT-IF, PDF 13) |
| Banco do Brasil, PL dos controladores | 184.519, pela conta do registro de 03/12 (190.121 menos 5.603 de não controladores) | 186.147 (BB-IF, PDF 19: "Total do patrimônio líquido atribuível aos acionistas controladores" 186.146.636 mil) |
| Bradesco, PL dos controladores | 188.475 | 195.046 (BD-IF, PDF 12: "Patrimônio líquido atribuído aos acionistas controladores" 195.045.587 mil) |

O quadro de capital do Itaú parte do balanço em BRGAAP: a tabela CC2 do Pilar 3 (IT-P3, PDF 27)
concilia o Patrimônio de Referência com o "Balanço Patrimonial Consolidado", e o PL dos
controladores que aparece nela é 219.894, o do BRGAAP. No Bradesco, o PL do quadro de capital
(188.475) é o do balanço pelas normas do Banco Central, como o registro de 03/12 mostrou. O
Relatório da Administração IFRS do Banco do Brasil diz: "Os números de origem contábil contidos
nesse relatório seguem o padrão IFRS e podem apresentar diferenças em relação ao padrão contábil
do Brasil".

### 2.2 `roe_historico_3a`: serve

O texto aprovado se confirma no Itaú:

- O nome muda de novo: "Retorno Recorrente Gerencial sobre o Patrimônio Líquido Médio
  anualizado" (IT-AG, PDF 3); na apresentação, "ROE recorrente gerencial".
- O relatório trimestral traz três trimestres e dois acumulados de nove meses, menos de três anos.
- A base declarada é patrimônio médio e lucro recorrente gerencial, nota (3) do IT-AG, PDF 3: "O
  cálculo do retorno foi efetuado dividindo-se o Resultado Recorrente Gerencial pelo Patrimônio
  Líquido Médio."
- O mesmo banco publica mais de um número para o período: consolidado (23,6%) e Brasil (24,5%) no
  trimestre; recorrente gerencial (24,1%) e contábil (23,5%) nos nove meses (IT-DC, PDF 4, nota 3:
  "O cálculo do retorno foi efetuado dividindo-se o Lucro Líquido Contábil pelo Patrimônio Líquido
  Médio.").

Dois pontos que BB e Bradesco não mostraram:

- O glossário (IT-AG, PDF 29) diz que "As bases de cálculo dos retornos foram ajustadas pelos
  valores dos dividendos propostos após as datas de fechamento dos balanços ainda não aprovados em
  assembleias gerais ordinárias ou em reuniões do conselho de administração."
- O IT-AG, PDF 6 (impressa 8), traz o ROE recalculado com outro nível de capital: uma linha com "CET 1 @ 11,5%", uma seta e
  "ROE consolidado de 24,7%". O documento não explica a conta. O que a linha mostra é que o
  próprio banco trata o ROE publicado como dependente do capital que ele mantém.

### 2.3 `indice_basileia_atual` e `rwa_atual`: serve, e há um lugar melhor

O texto aprovado se confirma: o quadro está no relatório trimestral (IT-AG, PDF 21) e na nota de
gerenciamento de capital (IT-DC, PDF 112), na data do balanço, apurado no "Consolidado Prudencial"
(IT-AG, PDF 21: "Indicadores apurados com base no Consolidado Prudencial").

**O que o texto não diz.** O relatório de Pilar 3 (IT-P3) traz duas tabelas padronizadas que
respondem às perguntas da A1 e da A5 sem conta:

- CC1, "Composição do Patrimônio de Referência (PR)" (PDF 25 e 26): cada parcela e cada dedução do
  capital principal, do capital complementar e do nível II, em R$ mil, até o "Patrimônio de
  Referência" e o "Total de ativos ponderados pelo risco (RWA)".
- CC2, "Conciliação do Patrimônio de Referência (PR) com o balanço patrimonial" (PDF 27): o balanço
  consolidado lado a lado com os valores considerados na regulamentação prudencial.

A nota de capital do IT-DC (PDF 112) aponta para esse relatório: "Mais detalhes sobre
Gerenciamento de Riscos e de Capital [...] podem ser visualizados no site
www.itau.com.br/relacoes-com-investidores, na seção Resultados e relatórios, Documentos
regulatórios, Pilar 3". O BD-RA do Bradesco cita um relatório com o mesmo nome ("Gerenciamento de
Riscos", seguido de "Pilar 3"), mas o do Bradesco e o do Banco do Brasil não foram abertos. As tabelas KM1,
CC1 e CC2 são listadas no próprio IT-P3; a norma que as exige (o IT-P3 cita a Resolução BCB 54,
de 16/12/2020, no glossário de regulamentos) não foi lida.

### 2.4 `npl_90_e_cobertura`: a inadimplência serve, a cobertura não

**Inadimplência acima de 90 dias.** Está no relatório trimestral e na apresentação, como o texto
diz. Definição, IT-AG, PDF 29: "É calculado através do saldo da Carteira Vencida há mais de 90 dias
dividido pelo total da Carteira de Crédito. A Carteira vencida há mais de 90 dias considera o
saldo total das operações que tenham ao menos uma parcela com atraso superior a 90 dias." O Itaú
também publica a de 15 a 90 dias (1,7%), como o Bradesco.

**Cobertura.** O Itaú não publica, nos documentos abertos, um índice de cobertura sobre a carteira
vencida há mais de 90 dias. A cobertura que ele publica é por estágio da Res. CMN 4.966/2021.
IT-AG, PDF 29: "Cobertura por estágio. É obtido por meio da divisão do saldo de provisão de perda
esperada do estágio pelo saldo das operações do respectivo estágio." Os títulos dos gráficos do
IT-AG, PDF 14, são "Cobertura do Estágio 2 (%) (Provisão Estágio 2 sobre a Carteira Estágio 2)" e
"Cobertura do Estágio 3 (%) (Provisão Estágio 3 sobre a Carteira Estágio 3)". O estágio 3 inclui
o atraso acima de 90 dias, mas também reestruturação e "Indício de não cumprimento das
obrigações" (IT-AG, PDF 14). Os valores só existem em gráfico e não foram lidos como número.

O texto aprovado diz "índice de inadimplência acima de 90 dias e índice de cobertura. O glossário
ou a nota da linha diz sobre qual carteira a cobertura é calculada". No Itaú, quem procurar um
índice de cobertura sobre os vencidos há mais de 90 dias não acha: acha cobertura por estágio, que
tem outro denominador.

**Venda de carteira mexe no indicador.** IT-AG, PDF 11: o banco vendeu carteiras "que estariam em
atraso superior a 90 dias", e o efeito no indicador acima de 90 dias foi de "-0,02 p.p. e -0,05
p.p.", respectivamente em pessoas físicas no Brasil e em micro, pequenas e médias empresas. O documento separa esse efeito nos gráficos ("impacto cessão"). É fato deste trimestre, e não foi conferido em BB nem no Bradesco.

---

## 3. Patrimônio líquido e capital principal (material para a A1)

| R$ milhões, 30/09/2026 | Itaú |
|---|---|
| Capital Principal antes dos ajustes prudenciais (IT-P3, CC1, linha 6) | 226.101 |
| do qual, participação de não controladores elegível (CC1, linha 5) | 5.988 |
| Total de deduções regulatórias ao Capital Principal (CC1, linha 28) | (20.092) |
| maiores deduções: ativos intangíveis (linha 9) e ágio (linha 8) | (15.723) e (1.406) |
| **Capital Principal** (CC1, linha 29) | **206.009** |

Valores da CC1 em R$ mil, arredondados aqui para milhões: 226.100.995, 5.988.257, 20.092.133,
15.722.931, 1.406.129 e 206.008.862. 226.100.995 menos 20.092.133 = 206.008.862 (conta minha),
que é o Capital Principal impresso.

Diferente de BB e Bradesco, o quadro do Itaú não começa no patrimônio líquido. A CC1 começa em
"Instrumentos elegíveis ao Capital Principal" (136.909.898 mil), "Reservas de lucros" (83.773.940
mil) e "Outras receitas e outras reservas" (-571.100 mil), e a CC2 mostra de qual linha do balanço
vem cada um.

**Capital principal dividido por cada base (contas minhas):**

| Base | Itaú |
|---|---|
| PL dos controladores, BRGAAP | 206.009 / 219.894 = 0,937 |
| PL total, BRGAAP, com não controladores | 206.009 / 228.895 = 0,900 |
| PL dos controladores, IFRS | 206.009 / 229.270 = 0,899 |

Em BB e Bradesco, o registro de 03/12 achou de 0,776 a 0,816. No Itaú, a razão ficou entre 0,899
e 0,937. A diferença entre o capital principal e o PL existe nos três bancos, e o tamanho dela
muda de banco para banco.

**O ajuste da Res. CMN 5.199/2024.** A CC1 diz, na nota 1 (IT-P3, PDF 26): "O ajuste no
patrimônio líquido, oriundo da adoção dos critérios de constituição de provisões para perdas
esperadas previstos na Resolução CMN Nº 4.966, impactou o capital de maneira faseada conforme
definido na Resolução CMN nº 5.199." O valor do ajuste não aparece em linha própria, como aparece
em BB e Bradesco.

---

## 4. O RWA dos índices é o da data (material para a A3)

O quadro do IT-AG (PDF 21) é "Em R$ milhões, ao final do período", e a nota do IT-DC (PDF 112)
traz o "RWA total" em 30/09/2026 e 31/12/2025. Nenhum dos documentos abertos traz RWA médio como
base de índice. Mesmo resultado de BB e Bradesco.

---

## 5. A trava da norma, no Itaú (material para a A4)

IT-P3, CC1, PDF 26: "Percentual do adicional de Capital Principal (em relação ao RWA)" 3,6%, sendo
conservação 2,5%, contracíclico 0,1% e sistêmico 1,0%; "Capital Principal excedente ao montante
utilizado para cumprimento dos requerimentos de capital, como proporção do RWA (%)" 3,9%.

4,5% (art. 6º da RES) mais 3,6% dá 8,1% (conta minha). O índice de capital principal estava em
12,7%: a restrição do art. 9º não estava acionada.

O ACP contracíclico do Itaú é 0,1%, e o do Bradesco, no registro de 03/12, era 0,0%. O documento
não diz por que difere. O contracíclico é calculado sobre a distribuição geográfica das exposições
(o IT-P3 tem a tabela CCyB1 para isso), e a explicação não foi lida.

---

## 6. Capital complementar e nível II (material para a A5)

| R$ milhões, 30/09/2026 | Itaú |
|---|---|
| Capital Complementar (IT-P3, CC1, linha 44) | 24.709 |
| do qual, instrumentos "classificados como passivo conforme as regras contábeis" (linha 32) | 23.745 |
| Nível II (linha 58) | 20.548 |
| Patrimônio de Referência (linha 59) | 251.266 |

**O documento diz que o instrumento é passivo.** A CC1 tem as linhas 31 e 32, "dos quais:
classificados como capital social conforme as regras contábeis" (zero) e "dos quais: classificados
como passivo conforme as regras contábeis" (23.745.282 mil). No balanço (IT-DC, PDF 13), o passivo
traz "Instrumentos de Dívidas com Cláusulas de Subordinação" 50.280, e o patrimônio líquido não tem
linha de instrumento de capital. A nota de capital (IT-DC, PDF 112): "o montante de dívidas
subordinadas perpétuas que compõe o capital de Nível I é de R$ 23.745 [...] e o montante de dívidas
subordinadas que compõe o capital de Nível II é de R$ 19.716".

**Nem todo capital complementar conta.** IT-AG, PDF 21, nota (1): "Considerando Capital
Complementar Nível 1 (AT1) limitado a 1,5%, conforme Res. CMN Nº 4.958. Não fosse esse limite, o
AT1 seria 1,7%." O texto da RES lido no registro de 03/12 fixa o Nível I em 6% e o Capital
Principal em 4,5% (arts. 5º e 6º) e não usa a expressão "Capital Complementar". De onde vem o
limite de 1,5% não foi conferido na norma. A Res. CMN 4.955/2021, que o próprio IT-P3 cita, não foi
lida.

**Nota factual.** No quadro de destaques do IT-AG (PDF 3), a nota (12) diz que, sem o limite, "o
índice de Capital Nível 1 seria 14,0% em jun/26". No quadro da PDF 21, a nota (1) fala do AT1 em
1,7% sem dizer a data. As duas notas falam do mesmo limite com datas e grandezas diferentes.

---

## 7. Dividendos e classes de ação

- IT-DC, PDF 81 (impressa 115), nota 18 b: "Aos acionistas, são assegurados dividendos mínimos
  obrigatórios em cada exercício, correspondentes a 25% do lucro líquido ajustado, conforme
  disposto no Estatuto Social. As ações ordinárias e preferenciais participam dos lucros
  distribuídos em igualdade de condições, depois de assegurado às ações ordinárias, dividendo igual
  ao prioritário mínimo anual a ser pago às ações preferenciais (R$ 0,022 por ação não cumulativo)."
- Mesma página: o banco antecipa o mínimo obrigatório todo mês, "no valor de R$ 0,015 por ação".
- Mesma página, o demonstrativo de 01/01 a 30/09/2026 em R$ milhões: "Lucro Líquido Individual
  Estatutário" 35.129, "(-) Reserva Legal - 5%" (1.756), "Base de Cálculo do Dividendo" 33.373,
  "Dividendo Mínimo Obrigatório - 25%" 8.343.
- IT-DC, PDF 80, nota 18 a: as preferenciais têm "assegurado o dividendo pelo menos igual ao das
  ações ordinárias".

**Consequência para a `ddm` (questão aberta (c) do `AGENTS.md`).** No Itaú, ON e PN recebem o
mesmo dividendo por ação, depois do prioritário mínimo. No Bradesco, a PN recebe 10% a mais. A
pergunta de engine continua: a `ddm` dá um valor por ação único, o que serve ao Itaú e não ao
Bradesco.

**A base do mínimo obrigatório.** No Itaú, o demonstrativo parte do "Lucro Líquido Individual
Estatutário", desconta a reserva legal e aplica 25%. Isso responde, para o Itaú, uma das perguntas
abertas do registro de 03/12 (seção 10, a base do dividendo): o mínimo é calculado sobre o lucro
individual, e não sobre o recorrente gerencial do ROE.

---

## 8. Outros fatos dos documentos

- **Custo de capital declarado pela companhia.** IT-FR: "a partir de novembro de 2026, a
  Companhia passou a considerar um custo de capital em torno de 15,25% a.a. na gestão de seus
  negócios." É um número de gestão da própria companhia, com o aviso de que "são meras previsões".
  Não é premissa do app e não entra em faixa de referência: a RF-113 pede duas fontes
  independentes, e esta é a companhia falando de si.
- **Razão de alavancagem.** IT-P3, PDF 29: "A razão de alavancagem é definida como a razão entre
  Capital de Nível I e Exposição Total, calculada nos termos da Circular BACEN 3.748, cujo
  requerimento mínimo é 3%." O Itaú estava em 7,0%. A revisão externa de 03/12 tinha atribuído o
  mínimo de 3% à Res. CMN 4.615/2017; o documento do Itaú cita a Circular BACEN 3.748. A norma não
  foi lida.
- **Modelos internos.** IT-DC, PDF 112: parte do RWA de crédito do Itaú é calculada por "sistemas
  internos de classificação de risco de crédito (abordagens IRB - Internal Ratings-Based),
  autorizados pelo BACEN". Se BB e Bradesco usam o mesmo, não foi conferido.

---

## 9. O que continua aberto

- O valor do ajuste da Res. CMN 5.199/2024 no capital do Itaú.
- De onde vem o limite de 1,5% para o capital complementar, e a Res. CMN 4.955/2021.
- O Pilar 3 do Banco do Brasil e do Bradesco: se trazem as tabelas CC1 e CC2 no mesmo formato.
- A conta do "CET 1 @ 11,5%" e se 11,5% é meta declarada de capital.
- Por que o ACP contracíclico do Itaú é 0,1%.
- Como a média do patrimônio é calculada no ROE do Itaú.
- Os valores de cobertura por estágio, que só existem em gráfico.
- Se BB e Bradesco publicam também cobertura por estágio.
- Conferência contra o site de RI, o sistema da CVM e a SEC.
- O estado das BLOQUEANTES: este registro traz material, e não muda estado.

---

## 10. Rascunhos aprovados pelo curador

O curador aprovou os rascunhos desta seção sem edição em 05/12/2026 (D-130). O texto que vale é o
de `conhecimento/playbooks/bancos-b3.yaml` e de `docs/premissas-de-interpretacao-ddm.md`. Mantêm
as regras da D-129: sem número de página, sem forma de ordem, nomes de banco só como exemplo de
nome.

**`onde_encontrar`, três mudanças.** O que muda em relação ao texto aprovado está explicado
abaixo de cada um.

- `patrimonio_liquido_inicial`: "Balanço patrimonial consolidado das demonstrações financeiras,
  grupo do patrimônio líquido. O balanço separa o patrimônio dos controladores da participação dos
  não controladores; alguns bancos imprimem a linha dos controladores e outros só o total e a linha
  dos não controladores. Um banco pode publicar um balanço pelas normas do Banco Central e
  outro em IFRS, e o patrimônio líquido muda entre os dois. O patrimônio líquido que aparece no quadro de
  capital regulatório pode ser de outra base."
  Muda: entra a frase do BRGAAP e do IFRS (seção 2.1, três bancos).
- `indice_basileia_atual` e `rwa_atual`: "Relatório trimestral de resultados, parte de capital ou
  Basileia, e a nota explicativa de gerenciamento de capital das demonstrações financeiras: quadro
  com Patrimônio de Referência, Capital Principal, Ativos Ponderados pelo Risco (RWA) e os índices,
  na data do balanço. O quadro é apurado no Conglomerado Prudencial, e o patrimônio líquido que
  aparece nele pode ser diferente do patrimônio líquido do balanço consolidado. Alguns bancos
  publicam também o relatório de gerenciamento de riscos e capital (Pilar 3), com a composição do
  Patrimônio de Referência parcela a parcela e a conciliação com o balanço."
  Muda: entra a última frase (seção 2.3). Diz "alguns bancos" porque só o do Itaú foi aberto.
- `npl_90_e_cobertura`: "Relatório trimestral de resultados da companhia (o nome varia: Análise do
  Desempenho no Banco do Brasil, Relatório de Análise Econômica e Financeira no Bradesco, Análise
  Gerencial da Operação no Itaú) e a apresentação de resultados, na parte de qualidade da carteira
  de crédito: índice de inadimplência acima de 90 dias e índice de cobertura. A cobertura pode ser
  calculada sobre a carteira vencida há mais de 90 dias ou por estágio de risco, e o glossário ou a
  nota da linha diz a base, que pode ser diferente de um banco para outro. Alguns bancos publicam
  também a inadimplência de 15 a 90 dias, que é outro indicador."
  Muda: o nome do relatório do Itaú, e a cobertura por estágio (seção 2.4).
- `roe_historico_3a`: sem mudança. O texto aprovado serve para o Itaú (seção 2.2).

**Evidência nas premissas, dois parágrafos novos.**

- A1, depois da evidência da D-129: "No Itaú, em 30/09/2026, o capital principal foi 0,937 do
  patrimônio líquido dos controladores pelas normas do Banco Central, 0,900 do patrimônio líquido
  total e 0,899 do patrimônio líquido dos controladores em IFRS. A maior dedução foi a de ativos
  intangíveis. A diferença entre capital principal e patrimônio líquido existe nos três bancos
  conferidos, e o tamanho dela muda de banco para banco. Registro:
  `docs/pesquisa/CONFERENCIA-itau-3T26.md`, seção 3."
- A5, depois da evidência da D-129: "No Itaú, em 30/09/2026, o capital complementar era de R$
  24.709 milhões e o nível II de R$ 20.548 milhões. O relatório de Pilar 3 classifica os
  instrumentos de capital complementar como passivo pelas regras contábeis, e o banco declara que
  o capital complementar que conta para o Nível I é limitado a 1,5% do RWA. Registro:
  `docs/pesquisa/CONFERENCIA-itau-3T26.md`, seção 6."
