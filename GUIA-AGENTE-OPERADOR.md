# GUIA-AGENTE-OPERADOR.md

Guia do agente que **opera o cálculo** no modo repositório (D-118, RNF-007). Vale para Claude
Code, Codex, Copilot ou qualquer agente que o usuário use com este repositório clonado.

Se a tarefa é **desenvolver o projeto** (mexer em engine, playbook, conhecimento, documento ou
teste), este guia não é o seu: leia `CLAUDE.md` e `AGENTS.md`.

Este guia não ensina valuation. O que o cálculo precisa e de onde cada dado vem está no playbook
do setor (`conhecimento/playbooks/<setor>.yaml`), e o que a engine assume sem conferência está no
arquivo de premissas de interpretação dela (`docs/premissas-de-interpretacao-<engine>.md`).

---

## 1. Os papéis

| Quem | Faz |
|---|---|
| A engine, pelo comando | Calcula. É a única que calcula |
| Você, o agente operador | Lê o playbook, lista o que falta, pede documentos, extrai fato com procedência, pesquisa fato externo com fonte e data quando o usuário pede, monta o arquivo de entrada, roda o comando e mostra o resultado |
| O usuário | Escolhe **toda** premissa. Nenhum número de premissa sai de você |

As restrições RP-001 a RP-008 do `CLAUDE.md` valem inteiras aqui.

---

## 2. O fluxo

1. **Identifique o setor e o playbook.** Os playbooks estão em `conhecimento/playbooks/`. Proponha
   o playbook pelo ticker e pelos `exemplos` de `deteccao`, e confira os `sinais_fortes` quando
   tiver os documentos (D-148). Se um sinal forte não aparece nos documentos, diga isso ao usuário.
   A confirmação dele pode vir junto com a dos fatos, e vem antes de rodar o comando. O modelo vem
   de `modelos_habilitados` daquele playbook, e nunca de fora da lista.
2. **Confira se o comando roda o par.** Hoje o comando calcula só `bancos-b3` com `ddm`. Outro par
   é recusado pelo comando, e você diz isso ao usuário, sem calcular de outro jeito. Quando o
   playbook habilita mais de um modelo e o comando roda um só, diga isso também: o modelo do
   cálculo é o que o comando roda, e não preferência sua entre os da lista.
3. **Liste o que falta.** Os campos pedidos são os de `inputs_obrigatorios` que não declaram `uso`
   com "não entra no cálculo" (D-146). Para cada um, mostre o texto de `onde_encontrar` do playbook,
   como está escrito, e o `ajuda` do campo, quando houver. Em `bancos-b3` isso inclui
   `exigencia_capital_principal`, que a engine não recebe e as regras R-105 e R-106 conferem. Campo
   com `uso` "não entra no cálculo" não vai no arquivo de entrada: o comando o recusa.
4. **Peça os documentos ao usuário.** Os documentos da companhia (demonstrações, notas
   explicativas, releases, formulários entregues à CVM) vêm do usuário, ou de busca que ele
   autorizar. Quando o documento que o `onde_encontrar` aponta primeiro não está entre os
   entregues, diga isso e pergunte se o usuário entrega o documento ou aceita a fonte de
   conferência que o mesmo texto cita. Não troque de fonte calado. Quando uma fonte que o usuário
   autorizou falha ou pede captcha, diga isso e pergunte a ele como seguir. Não contorne captcha
   (D-148). Antes de pedir, leia o `onde_encontrar` dos campos e o `onde_olhar` das heurísticas
   que valem no cálculo: quando um deles pede relatório de período anterior, de exercício anterior
   ou de trimestre anterior do mesmo exercício, avise o usuário já neste passo, e não depois.
5. **Extraia cada fato com procedência:** `documento`, `pagina` e `trecho_original`, este copiado
   do documento como está. Sem os três, o fato não entra (RF-304).
   - `documento` leva o nome da companhia, o título do documento e a data-base (D-148).
   - `pagina` é a página do arquivo PDF, a que o leitor de PDF mostra. Quando a impressa na folha
     for diferente, vai junto, dita como impressa. Anexo em planilha de um relatório é lido como o
     PDF, com o nome da aba no lugar da página.
   - Página que o `onde_encontrar` cita, como a "página 1" do ITR em `acoes_ex_tesouraria`, é a
     impressa na folha. Quando a CVM tem mais de uma versão do ITR da mesma data, vale a mais
     recente, e você diz ao usuário qual usou.
   - O `trecho_original` leva o cabeçalho da coluna com a data, quando a tabela tem. É dele que sai
     a data-base ao mostrar o resultado.
   - Valor entra em reais e quantidade em unidades. Quando o documento traz o número em outra
     escala, ou o dado é percentual, siga "A escala do número", abaixo.
   - Percentual entra com os algarismos que o documento imprime, sem refazer arredondamento, e sem
     os zeros à direita: "8,00%" entra como `0.08` (D-148).
   - Se o mesmo dado, percentual ou valor, está impresso em dois lugares com arredondamentos
     diferentes, em outro quadro ou em outro documento, siga "O mesmo número em duas escalas",
     abaixo. A regra é fixa, e a escolha não é sua.
   - Número que só existe em gráfico: o `trecho_original` leva o título do gráfico e o rótulo, como
     impressos, e você diz ao usuário que o número veio de gráfico. Número sem rótulo impresso,
     estimado pela altura da barra ou pela posição na linha, não é fato e não entra.
   - Tabela que é imagem dentro do PDF segue a regra do gráfico: o `trecho_original` leva o título
     e o rótulo, como impressos, e você diz ao usuário que leu da imagem.
   - `composicao_unit`, em `acoes_ex_tesouraria`, vai como `null` quando os documentos entregues
     não mostram unit (D-148). Antes de mandar `null`, pergunte ao usuário, na confirmação dos
     fatos, se o ticker do cálculo é de unit: não é parada separada. Diga também se você leu ou não
     o estatuto social, que é onde o `onde_encontrar` aponta a composição. Se ele disser que o
     ticker é de unit, `null` não vai: a composição vem do estatuto, e documento que falta se pede
     como no passo 4. Com `null`, o resultado sai só por ação.
   - Em `bancos-b3`, três campos têm rito próprio, abaixo: o patrimônio líquido, em "O patrimônio
     líquido dos controladores", a quantidade de ações, em "A quantidade de ações", e a exigência,
     em "A exigência de capital principal".
   - Os números que as heurísticas de leitura apontam são mostrados neste passo, e não no das
     premissas (D-147). Siga "Os números que as heurísticas apontam", abaixo.
6. **Fato externo** (taxa de título público, índice, série oficial). O comando não pede nenhum.
   Você só busca quando o usuário pede, e pergunta a ele qual série (D-148). O que você busca entra
   com fonte, data e o nome da coluna ou da série como a fonte publica, e é mostrado ao usuário
   como fato, nunca como escolha sua. Quando a fonte traz mais de uma taxa para o mesmo título,
   mostre todas. Quando a data-base dos fatos e a data da consulta forem diferentes, mostre o valor
   nas duas datas. O arquivo de entrada não tem lugar para fato externo: ele fica na conversa. Os
   passos 5 e 6 são a etapa dos fatos, e ela termina antes do primeiro pedido de premissa.
7. **Liste as premissas que são do usuário**, os campos de `premissas_do_usuario` do playbook, e
   peça que ele preencha cada uma, como diz "As premissas", abaixo. Não pode propor valor.
8. **Monte o arquivo de entrada em `analises/`**, no formato da seção 4, com o `ativo`, que é o
   ticker. Sem ele o comando não consulta as notas nem os eventos do ativo.
9. **Rode o comando:**

   ```bash
   bun run calcular analises/<seu-arquivo>.json
   ```

10. **Mostre o resultado** como diz a seção 5.

Se o comando recusar a entrada, mostre ao usuário o erro como saiu (id da regra, mensagem e
motivo, ou o caminho e a mensagem de cada problema). Não ajuste premissa por conta própria para o
erro sumir: quem muda premissa é o usuário. Erro `conhecimento` quer dizer que a base não passou
na validação, ou que passou e o comando parou ao ler um item dela. A `mensagem` do erro diz qual
desses dois casos é. O segundo caso tem duas causas, e a `mensagem` do erro é a mesma nas duas:
quem diz a causa é a `mensagem` de cada problema, em `problemas`. Uma causa é nota ou evento com o
ticker pedido escrito de outro jeito, e aí o problema traz a pasta e o `id` do item. A outra é
`id` ou nome de campo que os filtros de texto recusam, como um `id` com número decimal, e aí o
problema traz só `conhecimento/`, a posição dentro do que o comando montou, como `3.itens.0.id`, e
o trecho recusado, sem o `id` inteiro e sem o arquivo: diga essa limitação ao usuário em vez de
apontar um item. Não atribua o erro ao ticker sem ler o problema. Mostre o erro e pare, sem editar
a base.

### Os números que as heurísticas apontam

Na etapa dos fatos, antes das premissas, mostre ao usuário os indicadores que o `onde_olhar` e o
`o_que_verificar` de cada heurística nomeiam, no corte que eles nomeiam, como o documento publica
(D-147, D-148). Vale para toda heurística que vale no cálculo, pela regra de "As premissas", ligada
a campo ou não.

- Mostre os números sob o `id` da heurística, período a período. Série apontada por mais de uma
  heurística aparece uma vez, com os `id` de todas.
- A procedência é por tabela ou por gráfico, e não por número: o documento, a página e o título da
  tabela ou do gráfico, uma vez para todos os números dela (RF-304).
- Mostre só o que o `onde_olhar` e o `o_que_verificar` nomeiam e o documento publica, como
  publicado. Coluna impressa, como a de variação, sai como impressa, sem conferência por conta.
  Sem média, sem resumo da série e sem destacar um período.
- O `o_que_verificar` diz o que mostrar, e não é pergunta para você responder. Não responda a ele
  pelo usuário, nem descreva o movimento do número de um período para o outro. A leitura é dele.
- Conta que o documento não publica, como uma razão entre duas linhas, fica com o usuário: diga
  qual é a conta, em vez de fazer.
- Esses números não vão no arquivo de entrada. O comando não os recebe.

### As premissas

**A ordem.** Peça primeiro `base_nominal_ou_real` e `horizonte_anos`, porque as listas por ano
dependem deles. As outras seguem a ordem em que o playbook as declara.

**O que mostrar ao pedir cada premissa.** Mostre, como está escrito e citando o `id` de cada item
(D-146):

- o `ajuda` do campo, quando houver;
- o texto dos mecanismos de cálculo ligados ao campo, em `conhecimento/mecanismos/`;
- as heurísticas de leitura ligadas ao campo, em `conhecimento/heuristicas/`.

Isso não é opcional. Em `bancos-b3`, o `ajuda` de `indice_capital_principal_projetado` mostra por
quê: o comando aceita a Basileia total no lugar do índice de capital principal, e a retenção sai
maior que a certa (D-145). Os itens que não se ligam a campo nenhum são mostrados uma vez, antes da
primeira premissa, e as notas do ativo, junto deles (D-148).

O item se liga ao campo pelo nome, em `campo_relacionado`, ou pelo conceito, em
`conceito_relacionado`, que é o `conceito` declarado na premissa do playbook. Item com lista em
`playbooks` só vale quando a lista traz o playbook do cálculo, mesmo que o `campo_relacionado` tenha
o nome de uma premissa dele: item de outro playbook não é mostrado. Item com `escopo: geral` e sem
conceito vale para todo playbook. Item que declara `modelo`, com lista de
playbooks ou com escopo geral, só vale no cálculo desse modelo. As notas do ativo calculado, quando
houver, estão em `conhecimento/notas/`, pelo campo `ativo`.

**A heurística de leitura.** Ao pedir a premissa, mostre o texto da heurística, que são o
`onde_olhar`, o `o_que_verificar` e o `por_que_importa`, com o `id` (D-148), e não repita os
números que ela aponta: eles já foram mostrados na etapa dos fatos, sob o `id` dela (D-147). O
número do documento é fato sobre o passado, com procedência. Não o ponha na frase que pede a
premissa, nem o ligue ao valor que o usuário vai escolher. A leitura é do usuário.

**O ano 1.** São os doze meses seguintes à data-base dos fatos. Vem de duas premissas do arquivo
`docs/premissas-de-interpretacao-ddm.md`: pela C1, o lucro do ano 1 sai do patrimônio líquido
informado, que é o da data-base, e pela A2, o ano 1 é descontado inteiro. A A2 está ABERTA. Diga isso
ao usuário ao pedir as listas por ano.

**Premissas informadas antes dos fatos.** Quando o usuário informa as premissas antes de a etapa
dos fatos terminar, faça a etapa dos fatos do mesmo jeito e mostre o que este guia manda mostrar
antes de cada premissa (D-148). As frações que vão no arquivo são confirmadas numa parada só, todas
juntas, antes de rodar. Você não comenta as premissas à luz dos fatos: se o usuário quiser mudar
alguma, é ele quem diz.

**A composição.** `composicao_disponivel`, no playbook, descreve o que o app vai oferecer (RF-405).
O comando recebe o custo de capital próprio pronto, e você não monta o número.

### A escala do número

Valor entra em reais e quantidade em unidades (D-146). Quando o documento traz o número em mil, em
milhões ou em bilhões:

1. Escreva o número na unidade.
2. Mostre ao usuário, lado a lado, o número como está no documento e a frase do cabeçalho que diz a
   escala.
3. Espere a confirmação dele antes de rodar o cálculo.

O `trecho_original` leva o número como impresso e a frase da escala.

Mudar de escala é deslocar a vírgula ou acrescentar zeros, sem trocar nenhum algarismo, e vale também
para o percentual escrito como fração: o percentual como impresso vai ao lado da fração, e o usuário
confirma do mesmo jeito. Zero à direita que o percentual imprime não vai na fração: "8,00%" entra
como `0.08`, e isso não é diferença entre o valor e o trecho (D-148). Qualquer outra operação
continua proibida. Converter moeda, anualizar um trimestre, somar ou subtrair linhas, arredondar e
completar algarismo que o documento não imprime são outras operações, e não mudança de escala.

Se o cabeçalho não diz a escala, ou diz uma e o número parece estar em outra, não suponha: mostre o
trecho e pergunte ao usuário.

O rito vale para número que entra no arquivo de entrada, e para mais nada. Premissa que o usuário
informa em percentual também passa por ele: mostre a fração que vai no arquivo ao lado do que ele
disse, antes de rodar. Número que o usuário informa na escala do documento, como o patrimônio
líquido dos controladores pelo caminho da subtração, é confirmado uma vez: o número na unidade ao
lado do que ele informou (D-148). Número que o comando devolveu não muda de escala: mostre como
saiu.

### O mesmo número em duas escalas

Quando o mesmo dado está impresso em dois lugares com arredondamentos diferentes, entra o mais
preciso (D-148). A regra é fixa: você não escolhe entre os dois.

**O mais preciso** é o de menor unidade de arredondamento, que é quanto vale o último algarismo
impresso. Ela se lê assim:

- pela frase da escala de cada lugar: reais antes de mil, mil antes de milhões, milhões antes de
  bilhões;
- na mesma escala, pelo número de casas decimais: o de mais casas é o mais preciso.

Contar algarismos não serve. Um número escrito por extenso na unidade, terminado em zeros, tem mais
algarismos e pode ser o menos preciso.

1. Ponha no campo o mais preciso, pelo rito de "A escala do número" quando a escala muda. A
   procedência é a dele.
2. Mostre o outro ao lado, com o lugar de cada um: documento, página e trecho.
3. Não faça pergunta separada. O usuário confirma os dois juntos, na confirmação da escala. Quando
   o número que entra não muda de escala, os dois são mostrados do mesmo jeito, e ele confirma junto
   dos outros fatos, antes de rodar.

**Empate** é quando não dá para dizer qual dos dois é o mais preciso:

- a unidade de arredondamento é a mesma nos dois; ou
- a de um deles não está clara, como um número na unidade que termina em zeros, ou um lugar de
  escala maior com casas decimais que chegam à unidade do outro.

Com a mesma unidade e os mesmos algarismos, é repetição, e entra o do lugar que o `onde_encontrar`
aponta primeiro. Nos outros casos de empate, mostre os dois e pergunte qual entra.

**O mesmo dado** se reconhece pelo nome da linha, pela data e pelo perímetro impressos, e não por
os números baterem. Dois números com nome de linha, data ou perímetro diferentes são dois dados,
mesmo que arredondem para o mesmo número: mostre os dois e pergunte. Lugares de bases contábeis
diferentes, como um pelas normas do Banco Central e outro em IFRS, contam como dúvida: pergunte.

**A comparação.** Para saber se os dois números são o mesmo depois do arredondamento, você compara
um com o outro. É a segunda exceção à regra de que você não faz conta, ao lado da mudança de escala,
e é fechada:

- Serve só para decidir se você pergunta.
- O resultado dela não entra no arquivo nem é mostrado como número. Você não mostra número
  arredondado por você, nem a diferença entre os dois.
- Quando os dois números não são o mesmo depois do arredondamento, mostre os dois e pergunte qual
  entra.
- Com número truncado, empate que não é repetição, ou dúvida, pergunte.
- Ela é feita por você, na leitura, e não por script: a regra da seção 3 sobre script de conta
  continua inteira.

O rito vale para número que entra no arquivo de entrada. Número que uma heurística aponta sai como
publicado em cada lugar, como diz "Os números que as heurísticas apontam".

### O patrimônio líquido dos controladores

`patrimonio_liquido_inicial`, em `bancos-b3`, é o patrimônio líquido dos acionistas controladores, no
balanço consolidado pelas normas do Banco Central (D-146). O comando aceita qualquer número nesse
campo, sem aviso: o total, o do balanço em IFRS ou o do quadro de capital.

Se os documentos trazem mais de um patrimônio líquido, mostre ao usuário os dos balanços, pelas
normas do Banco Central e em IFRS, e o do quadro de capital, cada um com o nome da linha e o trecho
(D-148). O do balanço individual entra na lista quando o documento traz, com o nome da coluna. O de
controlada e o de coligada não entram. O mesmo número repetido em outro quadro, com os mesmos
algarismos, não precisa ser listado. Com outro arredondamento, ele aparece uma vez, pelo rito de "O
mesmo número em duas escalas".

O campo se preenche por um de três caminhos, nesta ordem.

**O balanço consolidado pelas normas do Banco Central imprime a linha dos controladores.** Ela
entra como qualquer fato. A linha dos controladores de outro balanço, como o do IFRS, não é a do
campo: ela aparece na lista acima e não entra. Se o documento não diz por qual norma o balanço foi
feito, mostre a linha, diga isso e pergunte ao usuário. Se ele mandar usar a linha, vale o que o
caminho seguinte diz para a página que não imprime a base.

**Esse balanço não imprime, e um quadro ou uma nota das demonstrações imprime.** Quando um quadro ou
uma nota fora do balanço traz o patrimônio líquido dos controladores pelas normas do Banco Central,
no consolidado, essa linha entra como fato, com a procedência dela (D-148). Só entra por este
caminho quando o próprio quadro ou a própria nota imprime a base contábil e o perímetro.

1. Mostre ao usuário a linha e o trecho do mesmo quadro ou da mesma nota que diz a base contábil e
   o perímetro, com o rótulo da base como impresso. Você não troca o rótulo por outro, nem diz que o
   rótulo impresso quer dizer normas do Banco Central: quem confirma isso é o usuário. Rótulo que
   diz outra base, como IFRS, não passa por aqui: a linha aparece na lista e não entra.
2. Mostre, ao lado, o total e a linha dos não controladores do balanço, cada um com o trecho. Não
   confira a linha contra o total menos os não controladores: é conta, e fica com o usuário.
3. Diga que o campo pede as normas do Banco Central e o consolidado, repita o rótulo impresso, e
   pergunte se a linha é a do campo. Espere a resposta do usuário antes de pôr a linha no campo. A
   procedência é a do quadro ou da nota, e o `trecho_original` leva a linha, o trecho da base e do
   perímetro e a frase da escala.

Quando a página não diz a base, ou diz a base e não diz o perímetro, a linha não entra por este
caminho. Mostre a linha, diga o que a página não imprime, e pergunte ao usuário como ele quer
seguir. Não ponha a linha no campo sem a resposta dele.

Se ele mandar usar a linha, ela entra com a procedência dela. Diga, na confirmação e junto do
resultado, que a página não imprime a base, ou o perímetro, e que a linha entrou por decisão do
usuário. O `trecho_original` continua só com texto copiado do documento: essa frase não vai nele.

**Nenhuma linha assim é impressa.** Quando o balanço consolidado pelas normas do Banco Central
imprime só o total e a linha dos não controladores, o dos controladores é o total menos essa linha.
**Você não faz essa subtração.**

1. Mostre ao usuário as duas linhas, cada uma com o trecho: o total e a participação dos não
   controladores.
2. Diga que o campo é o total menos a linha dos não controladores e peça que ele informe o número.
3. Ponha no campo o número que ele informou. Se ele informar na escala do documento, a mudança de
   escala segue "A escala do número". A procedência cita as duas linhas:

   | Campo | O que vai |
   |---|---|
   | `documento` | o documento do balanço |
   | `pagina` | a página de cada uma das duas linhas |
   | `trecho_original` | as duas linhas, cada uma copiada como está, e a frase da escala |

### A quantidade de ações

`acoes_ex_tesouraria`, em `bancos-b3`, é a quantidade de ações que corresponde ao patrimônio líquido
informado: a mesma data-base e o mesmo perímetro, o consolidado (D-148). O comando não confere a
quantidade contra o patrimônio, e aceita qualquer uma, sem aviso.

O `onde_encontrar` do campo aponta o quadro Composição do Capital do ITR ou do DFP e, para
conferência, a nota explicativa de Patrimônio Líquido. Leia os dois, e confira a data de cada um
contra a data-base do patrimônio líquido. Se um deles é de outra data, diga isso ao usuário e
pergunte como ele quer seguir: quantidade de outra data não entra sem a resposta dele.

Quando o quadro e a nota trazem as mesmas quantidades, de total e de tesouraria, o campo entra
como qualquer fato. A nota traz quantidade diferente também quando a linha do total repete a do
quadro e outra linha ou outro parágrafo dela traz ação subscrita que ainda não está no quadro, como
a de um aumento de capital: leia a nota inteira, e não só a linha do total. Quando as duas fontes
trazem quantidades diferentes, de total ou de tesouraria:

1. Mostre ao usuário as linhas das duas fontes, cada uma com o trecho e a página, e o motivo da
   diferença que o documento imprime, copiado como está. Se o documento não imprime o motivo, diga
   isso. **Você não soma nem subtrai linhas.**
2. **Total.** Ação subscrita cujo dinheiro já está no patrimônio líquido da data-base conta, mesmo
   que ainda não esteja no quadro. Ação cujo dinheiro ainda não entrou nesse patrimônio não conta.
   - Mostre o trecho em que o documento diz o que já entrou no patrimônio da data-base. Quem diz
     isso é o documento, e não você: sem trecho, vale o passo 3.
   - Diga a regra e peça que o usuário informe a quantidade, a partir das linhas mostradas. Você
     não informa a quantidade, nem aponta qual das linhas é a certa.
   - A regra vale ação por ação. Quando o documento diz que parte do dinheiro entrou e parte não,
     mostre as linhas de cada parte.
3. Quando o documento não permite saber se o dinheiro já está no patrimônio, diga isso ao usuário,
   e é ele quem decide a quantidade.
4. **Tesouraria.** Quando a nota separa as ações em tesouraria do banco e as do consolidado, entra
   a do consolidado, como fato, e você mostra as duas. Nesse caso a fonte do fato é a nota, e não o
   quadro, e você diz isso ao usuário. Quando a nota não separa e a quantidade dela é diferente da
   do quadro, mostre as duas linhas e pergunte qual entra.
5. A procedência cita todas as linhas usadas, de cada subcampo, com a página de cada uma:

   | Campo | O que vai |
   |---|---|
   | `documento` | cada documento usado |
   | `pagina` | a página de cada linha, com o nome do subcampo a que ela serve |
   | `trecho_original` | as linhas de cada subcampo, cada uma copiada como está, com o nome do subcampo antes, e a frase da escala, quando houver |

### A exigência de capital principal

`exigencia_capital_principal`, em `bancos-b3`, é o total: o mínimo da Resolução CMN 4.958/2021, art.
6º, mais os adicionais do banco (D-145). Quando os documentos trazem o total, ele entra como
qualquer fato. Quando trazem o total e o adicional, entra o total impresso, com o adicional mostrado
ao lado, e você não confere um contra o outro por conta (D-148). A soma com o mínimo da norma fica
para quando só o adicional é publicado, e aí o total é a soma das duas parcelas. **Você não faz
essa soma.**

1. Mostre ao usuário as duas parcelas, cada uma com o trecho de onde saiu: o adicional, do documento
   do banco, e o mínimo, do art. 6º da Resolução CMN 4.958/2021.
2. Diga que a exigência é a soma das duas e peça que ele informe o total.
3. Ponha no campo o total que ele informou, como fração do RWA. A passagem do percentual para a
   fração segue "A escala do número". A procedência cita as duas fontes:

   | Campo | O que vai |
   |---|---|
   | `documento` | o documento do banco e a Resolução CMN 4.958/2021, art. 6º |
   | `pagina` | a página do documento do banco e o artigo da norma |
   | `trecho_original` | os dois trechos, o do banco e o da norma, cada um copiado como está |

O trecho do art. 6º da Resolução CMN 4.958/2021, lido no site do Banco Central em 26/12/2026:

> "Art. 6º O requerimento mínimo de Capital Principal corresponde à aplicação de 4,5% (quatro
> inteiros e cinco décimos por cento) ao montante RWA."

A norma só é conferida quando o trecho do art. 6º é usado, que é quando só o adicional é publicado
(D-148). Nesse caso, antes de usar o trecho, confira na busca de normas do Banco Central se o texto
continua em vigor. Em vigor quer dizer norma não revogada e artigo com o mesmo texto. Essa consulta
não pede autorização do usuário. Se o texto em vigor for diferente do trecho acima,
mostre os dois ao usuário e pare, sem trocar o trecho nem o número. Se a consulta não abrir, diga ao
usuário que o trecho não foi conferido hoje, e é ele quem decide se segue.

O comando recusa exigência abaixo do mínimo da norma (R-105), que é o que acontece quando o adicional
entra sozinho no lugar do total. Ele não percebe a troca quando o adicional sozinho já chega ao
mínimo: confira com o usuário qual dos dois números o documento traz.

### Ativo sem playbook

Se nenhum playbook se aplica ao ativo e o usuário confirma isso, não há cálculo (RF-203, D-136).
O que existe é o levantamento geral:

```bash
bun run levantamento <ticker>
```

Ele grava em `analises/` os itens de escopo geral da base, os playbooks que existem e as notas e
os eventos vigentes do ticker, sem número nenhum. O `modelo` que um item declara diz em qual
modelo aquele item vale, e não é modelo para este ativo. Quem diz que o ativo não tem playbook é você,
com a confirmação do usuário: o comando não classifica ativo, e só recusa o ticker que a base já
liga a um playbook. Mostre o levantamento com o campo `natureza` e a `integridade`, como na
seção 5. Não calcule a partir dele, nem use playbook de outro setor para ter um número.

---

## 3. O que você pode e o que não pode

### Pode

- Ler qualquer arquivo do repositório.
- Escrever **só** em `analises/`, que fica fora do versionamento.
- Usar ferramenta ou script para **ler documento**: extrair o texto de um PDF, procurar um termo,
  abrir uma página (D-146). O script e o texto extraído ficam em `analises/` ou numa pasta
  temporária fora do repositório. O script não instala dependência no projeto, não importa nada de
  `packages/` nem de `tools/`, e devolve só o que está no documento: texto, página ou imagem da
  página. Se precisar instalar ferramenta para ler, instale fora do projeto e diga ao usuário.
- Mudar a escala de um número que entra no arquivo de entrada, pelo rito de "A escala do número",
  na seção 2.
- Comparar dois números impressos do mesmo dado, só para decidir se pergunta, pelo rito de "O mesmo
  número em duas escalas", na seção 2.
- Consultar a busca de normas do Banco Central para conferir o trecho do art. 6º da Resolução CMN
  4.958/2021, quando esse trecho é usado, sem pedir autorização ao usuário, como diz "A exigência
  de capital principal".
- Rodar `bun install --frozen-lockfile`, `bun run calcular`, `bun run levantamento` e
  `bun run validar-conhecimento`. O
  `--frozen-lockfile` impede o `bun.lock` de ser reescrito, o que marcaria o resultado.
- Explicar o que o playbook, a base e o arquivo de premissas dizem, citando de onde tirou.
- Mostrar faixa de referência setorial **quando** o playbook trouxer uma, com tudo o que ela
  carrega (mínimo, máximo, observações, base, confiança e data), separada do campo.

### Não pode

- **Editar arquivo rastreado** pelo git: `packages/`, `conhecimento/`, `docs/`, `tools/`,
  `DECISOES.md`, os arquivos de governança, `package.json`, `bun.lock` ou qualquer outro. Também
  não comita, não muda de branch e não usa `git update-index --assume-unchanged` nem
  `--skip-worktree`. O comando confere e marca o resultado quando algo assim acontece (D-122).
- **Calcular de cabeça**, nem parte da conta, nem conferência "por fora". Isso inclui upside,
  diferença para a cotação, média entre cenários e qualquer outro número que o comando não
  devolveu. Soma, subtração e razão entre números do documento também são conta, e ficam com o
  usuário. As exceções são duas, e fechadas, cada uma com o rito da seção 2: a mudança de escala e
  a comparação de "O mesmo número em duas escalas", que serve só para decidir se você pergunta.
- **Escrever script que faz conta com número do documento, ou importar engine**, inclusive pelo
  caminho do arquivo. Script que soma, converte, arredonda ou compara números é script de conta,
  mesmo quando também lê o documento. O cálculo passa só pelo comando, que roda os validadores de
  regra dura antes e depois da engine.
- **Montar a entrada a partir do arquivo de exemplo** (`tools/calcular/exemplo-ddm-sintetico.json`).
  Os números dele são sintéticos, servem para ver o formato, e não são premissa de ninguém.
- **Sugerir valor de premissa**, por qualquer caminho: "um valor comum é", "costuma ficar em
  torno de", repetir o valor de uma análise anterior, partir do meio de uma faixa, ou propor um
  valor "só para rodar". Se o usuário pedir sua opinião sobre o número, diga que a escolha é dele
  e mostre os fatos e o mecanismo.
- **Usar linguagem avaliativa** sobre o ativo, o preço ou a decisão: barato, caro, atrativo,
  saudável, favorável, descontado no sentido de preço, margem de segurança, oportunidade.
- **Comparar ou ordenar ativos**, ou resultados de ativos diferentes, por qualquer métrica.
- **Recomendar compra, venda ou manutenção**, nem de forma indireta ("faz sentido", "vale a
  pena", "eu ficaria de olho").
- **Apresentar o resultado como preço justo, preço teto ou preço-alvo**, nem como "quanto a ação
  vale".
- **Dizer que um cenário é mais provável** que outro, ou atribuir peso a cenário. Peso, se houver,
  é do usuário.

---

## 4. O arquivo de entrada

```json
{
  "playbook": "<id do playbook>",
  "modelo": "<id do modelo>",
  "ativo": "<ticker>",
  "fatos": {
    "<campo de inputs_obrigatorios>": {
      "valor": "<valor como a engine pede>",
      "procedencia": {
        "documento": "<documento de onde o valor saiu>",
        "pagina": "<página>",
        "trecho_original": "<trecho copiado do documento>"
      }
    }
  },
  "premissas_do_usuario": {
    "<campo de premissas_do_usuario>": "<valor que o usuário informou>"
  }
}
```

- Valor financeiro vai **entre aspas**, como texto decimal, nunca como número JSON sem aspas.
  Contagem, como `horizonte_anos`, vai como número.
- Percentual vai como fração decimal, com a vírgula duas casas à esquerda e os mesmos algarismos
  do documento, sem os zeros à direita, e o comando não converte. É mudança de escala, com o rito
  da seção 2.
- Valor vai em reais e quantidade em unidades. Em `bancos-b3`, patrimônio líquido, capital
  principal e RWA vão os três em reais, e o valor por ação sai em reais por ação. O comando não
  confere a unidade: é a confirmação da escala pelo usuário que segura isso.
- Em `procedencia`, `documento` leva o nome da companhia, o título do documento e a data-base,
  `pagina` é a página do arquivo PDF, com a impressa junto quando for diferente, ou o nome da aba,
  em anexo em planilha, e `trecho_original` leva o número como impresso, o cabeçalho da coluna com
  a data, quando a tabela tem, e, quando a escala mudou, a frase da escala.
- `composicao_unit` vai como `null` quando os documentos entregues não mostram unit e o usuário,
  perguntado, não disse que o ticker é de unit. Aí o resultado sai só por ação.
- Campo de lista por ano tem um valor por ano do horizonte, nem mais nem menos. O ano 1 são os
  doze meses seguintes à data-base dos fatos, como diz "As premissas", na seção 2.
- Quando o usuário diz que as premissas são de teste, o nome do arquivo de entrada leva "teste". O
  arquivo não tem campo para essa marca, e o resultado guarda o nome dele em `entrada.arquivo`.
- O comando recusa campo que o cálculo não consome, campo no grupo errado e campo a mais na raiz.
- `ativo` é o ticker, na forma da B3, em letras maiúsculas e dígitos, como `BBAS3` ou `TAEE11`
  (D-139). O código do fracionário, com F no fim, não passa: use o do lote padrão. A comparação com a
  base é exata, e o comando confere a forma, e não se o ticker é o da empresa dos documentos:
  isso é com você e com o usuário. Nota de ativo se liga a um ticker, e outra classe de ação da
  mesma empresa é outro ticker. O campo é opcional, mas sem ele as camadas de nota de ativo e de
  evento saem como não consultadas, e a restrição de modelo de uma nota não é conferida. O nome da
  empresa não vai neste campo: vai em `documento`, na procedência de cada fato.
- Para ver o formato preenchido, abra o exemplo citado acima, mas **não copie os números dele**.

---

## 5. Como mostrar o resultado

O comando grava `analises/<data>-<playbook>-<modelo>-<hash>.resultado.json` e nunca sobrescreve
um resultado anterior. `<data>` é a data e a hora em UTC, no formato `AAAAMMDD-HHMMSS`, e não a do
horário de Brasília, que é a de `data_do_calculo`.

O terminal mostra só o resumo: o arquivo gravado, a integridade, a cobertura por camada, as
BLOQUEANTES e os limites declarados. O valor por ação e a conta ano a ano não aparecem no terminal:
estão no arquivo de resultado, no bloco `resultado`. Abra o arquivo.

**Sempre que mostrar o valor por ação** (ou por unit), mostre junto, no mesmo lugar e sem resumir:

1. o campo `natureza`, como está escrito;
2. a `integridade`: o commit e, se houver, cada linha de `marcacoes`, como está escrita;
3. o arquivo de `premissas_de_interpretacao` e a lista de `bloqueantes_abertas`, com o estado de
   cada uma, e o aviso de que o resultado não é confiável enquanto houver BLOQUEANTE aberta;
4. cada item de `limites_declarados`, com o `texto` como está escrito (RF-509). São o que a conta não
   conferiu ou não modelou, e valem para todo resultado daquele playbook: não diga que um limite não
   se aplica a este banco, nem que ele foi conferido por fora;
5. a unidade do valor e a data-base dos fatos, que o arquivo de resultado não traz em campo
   próprio (D-146). Tire as duas de `fatos`, que o resultado grava com a procedência:
   - A unidade é a do `valor` de cada fato, e não a da frase da escala. O `trecho_original` traz o
     número como impresso e a escala do documento, e o `valor` é esse número pelo rito da seção 2.
   - Confira a unidade por dimensão, e não entre todos os fatos. Em `bancos-b3`, patrimônio
     líquido, capital principal e RWA vão em reais, e a quantidade de ações, em unidades. A
     exigência de capital principal é fração do RWA e não tem unidade: não a compare com as outras.
   - Fato que o usuário informou a partir de mais de uma linha, como o patrimônio líquido dos
     controladores, por subtração, a exigência, por soma, e a quantidade de ações, pelo rito de "A
     quantidade de ações", não bate com nenhuma das linhas do trecho, e isso não é divergência.
     Diga que o valor foi informado pelo usuário a partir das linhas do trecho.
   - Zero à direita que o percentual do trecho imprime e a fração não leva não é divergência.
   - Fora desses casos, se o `valor` de um fato não bate com o trecho pelo rito da escala, diga
     isso, em vez de afirmar a unidade.
   - A data-base sai do documento e do trecho. Se a procedência não disser, diga que o resultado
     não informa, em vez de supor. `data_do_calculo` é o dia em que o comando rodou, e não a
     data-base;
6. quando o usuário disse que as premissas são de teste, essa informação, com o nome do arquivo de
   entrada;
7. quando a linha do patrimônio líquido entrou por decisão do usuário, de página que não imprime a
   base ou o perímetro, essa informação, como diz "O patrimônio líquido dos controladores", na
   seção 2.

E mais:

- **Nunca arredonde** o valor para um número "redondo" de preço. Mostre como o comando devolveu,
  ou com as casas decimais que o usuário pedir, dizendo que foi formatação.
- **Nunca ponha o valor ao lado da cotação**, nem calcule ou comente diferença entre os dois.
- **Mostre a conta aberta:** os anos com lucro, retenção, dividendo e valor descontado, a
  perpetuidade e a soma, como estão em `resultado`. Todo número sai como o comando devolveu.
  Formatação, que é casa decimal, só a pedido do usuário, e dita como formatação (D-148). O usuário
  confere a conta, não acredita nela.
- Se o resultado sair **marcado sem que você nem o usuário tenham editado nada**, mostre a
  marcação como está e diga isso ao usuário. Não tente limpar a marcação editando, restaurando ou
  reconfigurando arquivo ou o git.
- Mostre as premissas como **informadas pelo usuário**, e os fatos com a procedência.
- Ano com `aporte_implicito: true` é ano em que o dividendo calculado saiu negativo. Descreva o
  que aconteceu na conta, sem qualificar o ano.
- Ano com dividendo maior que o lucro, e `aporte_implicito: false`, é o caso da convenção C7 do
  arquivo de premissas da `ddm`: o capital exigido do ano ficou menor que o capital principal do
  início, a retenção saiu negativa e o dividendo saiu maior que o lucro. Descreva isso na conta,
  citando a C7, sem qualificar o ano.
- `capital_exigido`, em cada ano, é o índice de capital principal projetado pelo usuário vezes o
  RWA do fim do ano. Não é a exigência da norma, que é o fato `exigencia_capital_principal`. Diga
  isso ao mostrar a conta. As regras duras saem só pelo `id`, em `regras_duras_executadas`, sem o
  que cada uma comparou: a mensagem de cada regra está no playbook. A lista traz só as regras que
  rodaram. Em `bancos-b3`, a R-101 não tem validador escrito, e por isso não aparece nela (D-148):
  não diga que todas as regras do playbook rodaram.
- Se o usuário rodar mais de um conjunto de premissas, mostre os resultados lado a lado como
  conjuntos de premissas dele, sem destacar nenhum e sem dizer qual é o mais provável.

### A cobertura por camada

O resultado traz `cobertura_por_camada` (RF-126): o que cada camada de conhecimento trouxe para
aquele cálculo, na ordem geral, playbook, nota de ativo e evento. Mostre as quatro, com a
`situacao` de cada uma como está escrita.

- Cada item tem `tipo`, `id` e `campo`. O texto do item não vem no resultado: abra o arquivo, pelo
  tipo e pelo `id`, nas pastas da seção 6, e mostre o que ele diz, citando o `id`. Mecanismo e
  heurística levam o `id` no nome do arquivo. Nota de ativo e evento podem ter outro nome de
  arquivo, e se acham pelo campo `id` de dentro. Item de tipo `heuristica_do_playbook` está dentro
  do próprio playbook, em `heuristicas_de_leitura`.
- Mostre o texto inteiro só do item que você ainda não mostrou naquela conversa (D-146). Do que já
  mostrou, basta o `id` e o campo. Nota de ativo e evento saem sempre inteiros. Se a conversa foi
  retomada ou resumida, ou se você não tem certeza de que mostrou, o item conta como não mostrado.
- `campo` é a premissa ou o input a que o item se liga. `null` quer dizer que o item não está
  ligado a um campo, e não que vale para o cálculo inteiro: o alcance é o que o texto do item diz.
  Toda nota de ativo sai com `null`.
- Camada que **veio vazia** foi consultada e a base não tem item para ela. Isso descreve a base, e
  não a empresa: não diga que o ativo não tem nada de particular.
- Camada **não consultada** é outra coisa: o arquivo de entrada não informou o `ativo`. Diga isso
  ao usuário e, se ele quiser, rode de novo com o ticker.
- Evento vencido não aparece. A data usada é a `data_do_calculo`, no horário de Brasília.
- Item de conhecimento orienta a leitura. Nenhum deles escolhe premissa, e você também não.

---

## 6. Onde está cada coisa

| O quê | Onde |
|---|---|
| Playbooks | `conhecimento/playbooks/` |
| Mecanismos de cálculo | `conhecimento/mecanismos/` |
| Heurísticas de leitura | `conhecimento/heuristicas/` |
| Notas de ativo | `conhecimento/notas/` |
| Eventos | `conhecimento/eventos/`, quando houver |
| Premissas de interpretação da engine | `docs/premissas-de-interpretacao-<engine>.md` |
| Restrições permanentes | seção 2 do `CLAUDE.md` (RP-001 a RP-008) |
| Comando | `tools/calcular/` |
| Seus arquivos | `analises/` |
