# Estudo: como uma seguradora funciona, antes do playbook de seguradoras

> Ressalva de leitura. Estudo feito pelo chat de arquitetura em 17/12/2026, a pedido do curador,
> sobre a main `6038b5b`. O pedido foi entender o que é comum a qualquer seguradora, aberta ou
> fechada, antes de desenhar o playbook e antes dos vídeos. Não é fonte de verdade, não é decisão
> e não é carregado pelo app (D-080). Nenhum texto daqui entra em `conhecimento/` (RNF-013, D-112):
> item de conhecimento continua nascendo de fala de origem aprovada pelo curador, e este estudo
> serve de régua para conferir o que os vídeos dizem. Os números das companhias são fatos na
> data-base do documento, usados só como ilustração, e não entram em teste, fixture nem
> conhecimento.

## 0. Como ler

Cada afirmação traz uma de duas marcas:

- **NA FONTE.** Está escrito na fonte citada, com o artigo, o item ou a tabela.
- **INFERÊNCIA.** Conclusão minha, a partir do que está na fonte. Não está escrito em lugar nenhum.

E cada fonte diz como foi lida, porque nem todas foram abertas do mesmo jeito (seção 1).

Este estudo não repete a regra de capital, que já está em
`docs/pesquisa/consolidacao-seguradoras-2026-12.md`, lida por dois leitores. A seção 5 só resume o
que importa aqui e aponta para lá.

## 1. Fontes

| Id | Fonte | Como foi lida |
|---|---|---|
| N1 | Resolução CNSP 432/2021, arts. 2º, 4º a 22 e 27 | Cópia em texto guardada da leitura de 08/12/2026, com as anotações de alteração da compilação (Res. 448/2022). Não reconferida contra o PDF oficial nesta leitura |
| N2 | Decreto-Lei 73/1966, arts. 1º, 2º, 8º, 24 e 28 | Página do Planalto, pela ferramenta de leitura, que devolve resumo com trechos curtos. Os arts. 84 e 85 não vieram |
| N3 | Lei Complementar 213/2025 | Trechos da página do Planalto e da Agência Senado, vindos da busca. A página não foi aberta inteira |
| N4 | Lei Complementar 109/2001, arts. 4º, 26, 36 e 37 | Página do Planalto, pela ferramenta de leitura |
| N5 | Lei Complementar 126/2007, arts. 2º, 4º e 11 | Página do Planalto, pela ferramenta de leitura |
| N6 | Decreto-Lei 261/1967, texto atualizado da Câmara dos Deputados | PDF de 3 páginas, lido inteiro |
| N7 | Lei 10.185/2001 | Página do Planalto, pela ferramenta de leitura |
| N8 | Susep, "Índices para Análise Econômico-Financeira das Supervisionadas", julho de 2018 | PDF de 9 páginas, lido inteiro. sha256 `0244cab1c98fb213b67198b1968fa974b2322d01410411cba3b230b89ee245da` |
| N9 | Susep, glossário do Sistema de Estatísticas (SES) | Página lida inteira |
| N10 | CPC 50, Contratos de Seguro, cópia da CVM | PDF de 97 páginas; lidos os itens 32, 38, 53 e B101 e as definições do Apêndice A. sha256 `5b3cf6445b4c4269f9dc617ec7c6453c05f4bca5a8202e22402113868a81094b` |
| C1 | BB Seguridade, Análise do Desempenho 3T26 | O mesmo arquivo do registro de 08/12 (sha256 `e4c167e0...`), baixado de novo em 17/12 com o mesmo hash |
| C2 | BB Seguridade, demonstrações financeiras intermediárias 3T26 | O mesmo arquivo do registro de 08/12 (sha256 `e3929c76...`), nota b.1, p. 24 |

Não usei vídeo, artigo de opinião nem resumo de terceiros.

## 2. O que uma seguradora vende e como ganha dinheiro

**O contrato.** NA FONTE (N10, Apêndice A, p. 40): contrato de seguro é aquele em que uma parte
"aceita risco de seguro significativo" da outra e concorda em indenizá-la se um evento futuro incerto
a afetar adversamente.

**Recebe antes, paga depois.** NA FONTE (N1): a seguradora constitui provisão para "sinistros e
despesas a ocorrer" (art. 5º, PPNG), para sinistros avisados e ainda não pagos (art. 6º, PSL) e para
sinistros que já aconteceram e ninguém avisou ainda (art. 7º, IBNR). INFERÊNCIA: as três provisões
existem porque o prêmio entra no começo da cobertura e o sinistro sai depois, às vezes muito depois.
Entre uma coisa e outra, o dinheiro fica aplicado.

**Duas fontes de resultado.** NA FONTE (N8, item 1.1.2):

- a Susep mede o custo da operação contra o prêmio ganho. O índice combinado (IC) soma sinistros
  ocorridos, despesas com benefícios, custos de aquisição, resultado com resseguro, despesas
  administrativas, tributos e outras receitas e despesas operacionais, e divide por uma base de
  quatro campos do formulário da Susep: prêmio ganho (PREM GANHO), contribuições de previdência
  (REC CONTR PREV), rendas com taxas de gestão (RENDAS TX GESTÃO) e VAR OPT PREV, campo que a N8
  não descreve por extenso. A N8 escreve o IC, como todos os índices de custo, com um fator "-1 x"
  na frente da divisão, e soma cada campo com o sinal que ele tem no formulário, sem dizer qual é.
  INFERÊNCIA: as despesas vêm com sinal negativo, e o fator deixa o índice positivo. Somar os
  valores sem sinal dá outro número, porque o resultado com resseguro e as outras receitas e
  despesas operacionais podem ter qualquer sinal;
- o índice combinado ampliado (ICA) é a mesma conta com o resultado financeiro somado ao
  denominador;
- o índice de grau de dependência financeira (IGDF) é o resultado financeiro dividido pelo lucro
  líquido.

INFERÊNCIA: o lucro de uma seguradora tem duas partes, a de subscrição (cobrar mais do que custa o
risco e a operação) e a financeira (o rendimento do dinheiro enquanto ele não é pago). A Susep tem um
índice só para medir o quanto o lucro depende da segunda.

**Ilustração, Brasilseg, 3T26.** NA FONTE (C1, Tabela 7, p. 11; Tabela 8, p. 13), em R$ mil:

| Linha | 3T26 |
|---|---|
| Prêmios ganhos retidos | 3.547.138 |
| Sinistros retidos | (797.932) |
| Custos de aquisição retidos | (1.160.136) |
| Resultado de subscrição | 1.589.070 |
| Resultado operacional não decorrente de juros | 1.230.709 |
| Resultado financeiro | 268.827 |
| Lucro líquido gerencial recorrente | 1.137.555 |
| Índice de sinistralidade | 22,5% |
| Índice combinado | 65,1% |
| Índice combinado ampliado | 60,6% |

A Tabela 8 avisa que os índices são calculados sobre a demonstração gerencial, "considerando a
realocação do resultado com resseguro entre as linhas da DRE". INFERÊNCIA: são índices da
companhia, com fórmula própria, e não a fórmula da Susep do item 1.1.2 da N8 (ver seção 7).

## 3. Os tipos de operação e o que muda em cada um

| Tipo | Quem pode operar | Quem fiscaliza | Fonte |
|---|---|---|---|
| Seguro (danos e pessoas) | Sociedade por ações ou cooperativa, autorizada pela Susep | Susep | N2, art. 24, com a redação da LC 213/2025 |
| Seguro em regime de capitalização ou de repartição de capitais de cobertura | Só sociedade por ações | Susep | N2, art. 24, § 2º |
| Previdência complementar aberta | Só sociedade anônima (entidade aberta), ou seguradora que opere só no ramo vida | Susep | N4, art. 36 e parágrafo único |
| Capitalização | Sociedade que oferece "a constituição de um capital mínimo perfeitamente determinado em cada plano" | Susep, como executora da política do CNSP | N6, art. 1º, parágrafo único, e art. 3º, § 2º |
| Resseguro | Ressegurador local é sociedade anônima sediada no País; há também o admitido e o eventual, sediados no exterior | Susep | N5, arts. 2º e 4º |
| Seguro saúde | Só seguradora especializada, com estatuto que vede outros ramos | ANS | N7, arts. 1º e 2º |
| Proteção patrimonial mutualista | Grupos e administradoras criados pela LC 213/2025 | Susep | N3 |

**Seguro.** O que está na seção 2.

**Previdência aberta.** NA FONTE (N1, arts. 8º e 10): a provisão matemática de benefícios a
conceder (PMBAC) cobre o compromisso "enquanto não ocorrido o evento gerador do benefício", e a de
benefícios concedidos (PMBC), depois dele. NA FONTE (C1, Tabela 22, p. 27), Brasilprev, 3T26, em R$
mil:

| Linha | 3T26 |
|---|---|
| Receita total de previdência e seguros | 13.908.151 |
| Constituição da provisão dos benefícios a conceder | (13.904.714) |
| Receitas com taxas de gestão | 1.080.764 |
| Resultado operacional não decorrente de juros | 698.737 |
| Resultado financeiro | 456.426 |
| Lucro líquido gerencial | 710.774 |

INFERÊNCIA: quase toda contribuição vira provisão, e a receita da operação é a taxa cobrada sobre o
dinheiro guardado. O que faz o lucro crescer é o estoque de reservas, e não o prêmio do trimestre.
NA FONTE (N8, item 1.2.1): para as entidades de previdência, a Susep considera o resultado
financeiro "inerente à operação" e o põe no denominador de todos os índices de custo.

**Capitalização.** NA FONTE (N1, art. 17): as provisões são outras, para resgate, bônus e sorteio.
NA FONTE (N8, item 1.3.1): os índices de custo da capitalização usam como base a receita líquida com
títulos mais o resultado financeiro, e há um índice só para o resultado com sorteios. NA FONTE (C1,
Tabela 35, p. 39), Brasilcap, 3T26, em R$ mil: resultado operacional não decorrente de juros de
(3.368) e resultado financeiro de 153.911. A Tabela 36 (p. 41) mostra cota de carregamento média de
9,2%. INFERÊNCIA: na capitalização deste trimestre, a operação sozinha deu prejuízo, e o lucro veio
do rendimento das aplicações. Sinistralidade não faz sentido aqui, porque não há sinistro.

**Resseguro.** NA FONTE (N5): resseguro é a "transferência de riscos de uma cedente para um
ressegurador" (art. 2º, § 1º, III), e a cedente oferta preferencialmente a resseguradores locais ao
menos 40% da cessão, passados três anos da lei (art. 11). NA FONTE (N1, art. 4º): o ressegurador
local constitui as mesmas provisões da seguradora, quando necessárias. INFERÊNCIA: para a
seguradora, o resseguro é custo que reduz o risco retido; para o ressegurador, é a própria receita.

**Saúde.** NA FONTE (N7): seguro saúde é plano privado de assistência à saúde, a seguradora
especializada é operadora desse plano, e fica subordinada às normas e à fiscalização da ANS. NA
FONTE (C2, nota b.1): a companhia regulada pela ANS segue regras próprias de PLA e margem de
solvência (Resolução Normativa 569/2022, não aberta). INFERÊNCIA: saúde não segue a regra de capital
da Susep, e não cabe na mesma conta da parte Susep.

**Forma jurídica.** NA FONTE (N2, art. 24; N3): até a LC 213/2025, cooperativa só podia operar
seguro agrícola, de saúde e de acidentes do trabalho; a lei abriu os outros ramos, com exceções.
INFERÊNCIA: o conceito de seguradora não depende de ter ação em bolsa. Para o app, só a sociedade
por ações listada tem preço, mas a mecânica das seções 2 a 6 vale para qualquer supervisionada.

## 4. Provisões técnicas

NA FONTE (N1):

- **seguradoras, entidades abertas e resseguradores locais** (art. 4º): PPNG, PSL, IBNR, PMBAC,
  PMBC, PCC (provisão complementar de cobertura, constituída "quando for constatada insuficiência"
  nas outras, art. 12), PDR, PDC, PET, PEF e PVR;
- **sociedades de capitalização** (art. 17): PMC, PDB, PR, PSR, PCS, PSP e PRD;
- **ativos garantidores** são os vinculados à garantia das provisões, pelas diretrizes do CMN (art.
  2º, IX). O DL 73 diz o mesmo da aplicação das reservas técnicas (N2, art. 28);
- **redutores** (art. 27): alguns ativos, como os de resseguro e os custos de aquisição diferidos,
  reduzem quanto precisa ser coberto por ativo garantidor.

NA FONTE (C1, Tabela 33, p. 37), Brasilprev, set/26, em R$ mil: provisões técnicas de 446.276.942
(seguros) e 67.891.397 (previdência), num passivo total de 515.497.620. Conta minha: as provisões são
99,7% do passivo.

INFERÊNCIA: numa seguradora, a provisão técnica é quase toda a dívida, e quem a calcula é a própria
companhia, por nota técnica atuarial (N1, art. 3º, I). Erro nessa estimativa vira lucro ou prejuízo
depois, e é para isso que a PCC existe. NA FONTE (C1, Tabela 22, p. 27): a Brasilprev passou a
lançar a variação da PCC como despesa financeira a partir do 1T25.

## 5. Capital e dividendo

O que já foi lido por dois leitores, na consolidação de 08/12 (seção 1 de lá):

- o capital mínimo requerido (CMR) é o maior valor entre o capital base e o capital de risco;
- o patrimônio líquido ajustado (PLA) parte do PL contábil e sofre adições, exclusões e limites (N1,
  art. 2º, V);
- o PLA tem que ser pelo menos o CMR, e a cobertura das provisões tem que ser suficiente;
- sem isso, o art. 75 veda remunerar o capital próprio, inclusive por juros sobre capital próprio,
  no caso das supervisionadas que são sociedade por ações. A vedação vale também quando é o próprio
  pagamento que causa a insuficiência ("inclusive na hipótese de serem acarretadas por estes
  desembolsos"), mesmo que antes dele o PLA e a cobertura fossem suficientes;
- as cooperativas de seguros têm regra própria, na Resolução CNSP 492/2026 (arts. 14 e 15): não
  devolvem sobras nem pagam juros sobre cotas com suficiência abaixo de 25% do CMR ou com cobertura
  insuficiente. Essa regra foi lida só pela P2 (`conferencia-externa-capital-solvencia-seguradoras-2026-12-08.md`,
  seção 10.6), e não por este estudo.

NA FONTE (C1, Tabela 34, p. 38), Brasilprev, set/26, em R$ mil: PLA 5.420.633 e CMR 2.868.096,
índice de solvência de 189,0%. Com o PL da Tabela 33 (5.899.531), o PL menos o PLA dá 478.898.
A composição desse ajuste não é publicada.

INFERÊNCIA: o que limita o dividendo de qualquer supervisionada pela Susep é o mesmo mecanismo do
banco. O lucro não distribuído vira capital, e o capital exigido cresce com o risco. Muda o nome da
base: no banco são os RWA, aqui é o CMR.

## 6. Duas réguas contábeis

NA FONTE (C1, p. 2): desde o 1T23, as demonstrações auditadas da BB Seguridade seguem o CPC 50 (IFRS
17), obrigatório para companhia aberta pela Resolução CVM 42/2021. A Susep e a ANS "ainda não
recepcionaram" o CPC 50, e as investidas seguem o CPC 11 (IFRS 4) também para "gestão de provisões,
liquidez e capital, inclusive regulatório, com reflexo nas políticas de remuneração aos acionistas".
Não achei ato da Susep adotando o CPC 50 até 17/12/2026. A busca não é prova de ausência.

NA FONTE (N10):

- o grupo de contratos é medido pelos fluxos de caixa de cumprimento (estimativa dos fluxos, valor do
  dinheiro no tempo e ajuste pelo risco não financeiro) mais a margem contratual de seguro (item 32,
  p. 10);
- a margem contratual de seguro é "o lucro não ganho" que a entidade reconhece conforme presta a
  cobertura (Apêndice A, p. 39; item 38, p. 12);
- há uma medida simplificada, a abordagem de alocação de prêmio, para grupos de cobertura de um ano
  ou menos (item 53, p. 17);
- contratos com participação direta têm tratamento próprio (item B101).

NA FONTE (C1), Brasilprev, o mesmo trimestre nas duas réguas, em R$ mil:

| | Gerencial, CPC 11 | Societário, CPC 50 |
|---|---|---|
| Lucro líquido 3T26 | 710.774 (Tabela 22, p. 27) | 581.090 (Tabela 65, p. 63) |
| Lucro líquido 9M26 | 1.586.320 (Tabela 22) | 1.721.736 (Tabela 65) |
| Patrimônio líquido set/26 | 5.899.531 (Tabela 33, p. 37) | 7.712.911 (Tabela 67, p. 64) |

A Tabela 33 não diz a base. Que ela está em CPC 11 é INFERÊNCIA, pela frase da p. 2 de que as
análises do relatório seguem o CPC 11 "exceto se explicitamente mencionado ao contrário".

INFERÊNCIA: lucro e PL mudam de régua para régua, para mais ou para menos conforme o período. A
régua que manda no dividendo da investida é a da Susep, porque é nela que o PLA e o CMR existem.

## 7. Indicadores

NA FONTE (N8 e N9). As fórmulas abaixo são as de sociedade seguradora (N8, item 1.1). Para as
entidades de previdência (N8, item 1.2), todos os índices de custo somam o resultado financeiro à
base, e o índice que junta todos os custos se chama índice de custos de previdência (ICP).

| Indicador | O que mede, pela Susep |
|---|---|
| Índice de retenção (IRETS) | 1 menos o prêmio cedido em resseguro sobre o prêmio emitido líquido |
| Sinistralidade (ISR) | Sinistros ocorridos e despesas com benefícios sobre a base de quatro campos da seção 2 (prêmio ganho, contribuições de previdência, rendas com taxas de gestão e VAR OPT PREV) |
| Custos de aquisição (IDC) | Custos de aquisição sobre a mesma base |
| Despesas administrativas (IDA) | Despesas administrativas e tributos sobre a mesma base |
| Índice combinado (IC) | Todos os custos operacionais sobre a mesma base |
| Índice combinado ampliado (ICA) | O mesmo, com o resultado financeiro somado à base |
| Lucratividade do PL (ILPL) | Lucro líquido sobre a média do PL do período e do fim do ano anterior |
| Dependência financeira (IGDF) | Resultado financeiro sobre lucro líquido |
| Prêmio ganho (glossário do SES) | Prêmio emitido mais a variação das provisões técnicas |

Nota: na N8, item 1.2.1, a fórmula do ICP está escrita começando por "ICA =", com os mesmos termos
do ICP. O nome na fórmula não bate com o nome do índice.

INFERÊNCIA, sobre o que cada um esconde:

- o mesmo nome tem fórmula diferente conforme quem calcula. A Susep inclui as receitas de
  previdência na base e, para as entidades de previdência, o resultado financeiro também. A
  Brasilseg calcula sobre a demonstração gerencial, com o resseguro realocado. Comparar o índice
  combinado de duas companhias exige saber de onde veio cada um;
- na fórmula de seguradora, índice combinado abaixo de 100% diz que a operação, sem o resultado
  financeiro, cobre os custos, e não diz quanto do lucro vem das aplicações. Para isso existe o
  IGDF. Na fórmula de previdência, o resultado financeiro já está na base, então um índice abaixo de
  100% não diz que a operação se pagaria sem as aplicações;
- sinistralidade não serve para capitalização, e serve pouco para previdência, em que o motor é a
  taxa sobre o estoque;
- o retorno sobre o PL (ILPL) muda com a régua contábil, porque o PL e o lucro mudam (seção 6).

## 8. O que isso muda no app

Tudo nesta seção é INFERÊNCIA, para o curador decidir.

1. **A regra do dividendo é comum, o motor do lucro não é.** Toda supervisionada pela Susep
   constituída como sociedade por ações tem o mesmo limite: PLA pelo menos igual ao CMR depois do
   pagamento, cobertura das provisões técnicas suficiente, e o art. 75. A cooperativa tem regra própria (seção 5), e não tem ação em bolsa.
   Isso sustenta usar a `ddm` com retenção
   pela regra de capital para seguro, previdência, capitalização e resseguro. O que muda de um tipo
   para outro é o que explica o retorno projetado: a subscrição e o financeiro no seguro, a taxa
   sobre o estoque na previdência, o financeiro na capitalização.
2. **Um playbook ou vários.** Se a conta é a mesma e só o que explica o retorno muda, um playbook
   `seguradoras-b3` com ajudas e heurísticas por tipo de operação pode bastar. Se os inputs forem
   diferentes, por exemplo reservas e taxa de gestão na previdência, pode precisar de um playbook
   por tipo. Isso não se decide sem antes listar os inputs de cada tipo.
3. **Saúde fica fora.** É ANS, com outra regra de capital. Abre por decisão própria, como a D-133
   já diz.
4. **A base contábil da sonda é a da Susep.** O PLA e o CMR só existem nela, e a companhia diz que
   o dividendo da investida segue essa régua (seção 6). Isso apoia a S2 do rascunho da D-140.
5. **Heurística sobre indicador tem que dizer a fórmula.** Quando um vídeo falar em "índice
   combinado" ou "sinistralidade", a conferência precisa saber se é a fórmula da Susep ou a da
   companhia, senão a comparação entre empresas engana (seção 7).
6. **A investida de teste.** A Brasilprev é previdência. Ela testa bem a conta de capital, mas não
   testa o motor de um seguro de danos. INFERÊNCIA a confirmar: uma segunda investida de teste, de
   seguro, depois da primeira.

## 9. Perguntas para o curador

1. Um playbook de seguradoras com ajudas por tipo de operação, ou um playbook por tipo? A minha
   inclinação é esperar a lista de inputs de cada tipo antes de decidir.
2. A primeira etapa cobre os quatro tipos da Susep (seguro, previdência, capitalização, resseguro)
   ou começa por um?
3. Os vídeos que você vai trazer são de que tipo de operação? Isso ajuda a ordenar.

## 10. O que não foi aberto

- A Resolução Normativa ANS 569/2022, sobre o capital de saúde.
- As resoluções do CMN sobre ativos garantidores.
- As normas da Susep sobre PGBL, VGBL e cobertura por sobrevivência.
- O texto inteiro da LC 213/2025 e a regra de capital das cooperativas de seguros.
- O PDF oficial da Resolução CNSP 432, para reconferir a cópia em texto da N1.
- Documento de outra seguradora que não as investidas da BB Seguridade.
