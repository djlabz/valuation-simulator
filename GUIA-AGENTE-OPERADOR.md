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
| Você, o agente operador | Lê o playbook, lista o que falta, pede documentos, extrai fato com procedência, pesquisa fato externo com fonte e data, monta o arquivo de entrada, roda o comando e mostra o resultado |
| O usuário | Escolhe **toda** premissa. Nenhum número de premissa sai de você |

As restrições RP-001 a RP-008 do `CLAUDE.md` valem inteiras aqui.

---

## 2. O fluxo

1. **Identifique o setor e o playbook.** Os playbooks estão em `conhecimento/playbooks/`. Use
   `deteccao` do playbook para propor qual se aplica, e confirme com o usuário. O modelo vem de
   `modelos_habilitados` daquele playbook, e nunca de fora da lista.
2. **Confira se o comando roda o par.** Hoje o comando calcula só `bancos-b3` com `ddm`. Outro par
   é recusado pelo comando, e você diz isso ao usuário, sem calcular de outro jeito.
3. **Liste o que falta.** Para cada campo de `inputs_obrigatorios` que o cálculo consome, mostre o
   texto de `onde_encontrar` do playbook, como está escrito, e o `ajuda` do campo, quando houver.
   Em `bancos-b3` isso inclui `exigencia_capital_principal`, que a engine não recebe e as regras
   R-105 e R-106 conferem.
4. **Peça os documentos ao usuário.** Os documentos da companhia (demonstrações, notas
   explicativas, releases, formulários entregues à CVM) vêm do usuário, ou de busca que ele
   autorizar.
5. **Extraia cada fato com procedência:** `documento`, `pagina` e `trecho_original`, este copiado
   do documento como está. Sem os três, o fato não entra (RF-304). Se a escala do número for
   ambígua (unidades ou mil, por exemplo), mostre o trecho e pergunte ao usuário. Quando o banco
   publica só o adicional de capital principal, siga "A exigência de capital principal", abaixo.
6. **Fato externo** (taxa de título público, índice, série oficial) entra com fonte e data, e é
   mostrado ao usuário como fato, nunca como escolha sua.
7. **Liste as premissas que são do usuário**, os campos de `premissas_do_usuario` do playbook, e
   peça que ele preencha cada uma. Pode mostrar o `ajuda` do playbook e explicar o mecanismo de
   cada uma a partir da base (`conhecimento/mecanismos/`, quando houver item para o campo).
   Em `bancos-b3`, mostre sempre o `ajuda` de `indice_capital_principal_projetado` ao pedir esse
   campo, como está escrito: o comando aceita a Basileia total no lugar dele, e a retenção sai maior
   que a certa (D-145). O item
   se liga ao campo pelo nome, em `campo_relacionado`, ou pelo conceito, em
   `conceito_relacionado`, que é o `conceito` declarado na premissa do playbook. Item com
   `escopo: geral` e sem conceito vale para todo playbook. Item que declara `modelo`, com lista
   de playbooks ou com escopo geral, só vale no cálculo desse modelo. As notas do ativo
   calculado, quando houver, estão em `conhecimento/notas/`, pelo campo `ativo`. Não pode propor
   valor.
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

### A exigência de capital principal

`exigencia_capital_principal`, em `bancos-b3`, é o total: o mínimo da Resolução CMN 4.958/2021, art.
6º, mais os adicionais do banco (D-145). Alguns bancos publicam o total, e aí ele entra como qualquer
fato. Outros publicam só o adicional, e o total é a soma das duas parcelas. **Você não faz essa
soma.**

1. Mostre ao usuário as duas parcelas, cada uma com o trecho de onde saiu: o adicional, do documento
   do banco, e o mínimo, do art. 6º da Resolução CMN 4.958/2021.
2. Diga que a exigência é a soma das duas e peça que ele informe o total.
3. Ponha no campo o total que ele informou, como fração do RWA. A procedência cita as duas fontes:

   | Campo | O que vai |
   |---|---|
   | `documento` | o documento do banco e a Resolução CMN 4.958/2021, art. 6º |
   | `pagina` | a página do documento do banco e o artigo da norma |
   | `trecho_original` | os dois trechos, o do banco e o da norma, cada um copiado como está |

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
  devolveu.
- **Escrever script próprio, ou importar engine**, inclusive pelo caminho do arquivo. O cálculo
  passa só pelo comando, que roda os validadores de regra dura antes e depois da engine.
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
- Percentual vai como fração decimal, o percentual dividido por cem, e o comando não converte.
- Em `bancos-b3`, patrimônio líquido, capital principal e RWA vão na mesma unidade, e o valor por ação
  sai nela. O comando não confere isso.
- Campo de lista por ano tem um valor por ano do horizonte, nem mais nem menos.
- O comando recusa campo que o cálculo não consome, campo no grupo errado e campo a mais na raiz.
- `ativo` é o ticker, na forma da B3, em letras maiúsculas e dígitos, como `BBAS3` ou `TAEE11`
  (D-139). O código do fracionário, com F no fim, não passa: use o do lote padrão. A comparação com a
  base é exata, e o comando confere a forma, e não se o ticker é o da empresa dos documentos:
  isso é com você e com o usuário. Nota de ativo se liga a um ticker, e outra classe de ação da
  mesma empresa é outro ticker. O campo é opcional, mas sem ele as camadas de nota de ativo e de
  evento saem como não consultadas, e a restrição de modelo de uma nota não é conferida. Nome da
  empresa não entra no arquivo.
- Para ver o formato preenchido, abra o exemplo citado acima, mas **não copie os números dele**.

---

## 5. Como mostrar o resultado

O comando grava `analises/<data>-<playbook>-<modelo>-<hash>.resultado.json` e nunca sobrescreve
um resultado anterior.

**Sempre que mostrar o valor por ação** (ou por unit), mostre junto, no mesmo lugar e sem resumir:

1. o campo `natureza`, como está escrito;
2. a `integridade`: o commit e, se houver, cada linha de `marcacoes`, como está escrita;
3. o arquivo de `premissas_de_interpretacao` e a lista de `bloqueantes_abertas`, com o estado de
   cada uma, e o aviso de que o resultado não é confiável enquanto houver BLOQUEANTE aberta;
4. cada item de `limites_declarados`, com o `texto` como está escrito (RF-509). São o que a conta não
   conferiu ou não modelou, e valem para todo resultado daquele playbook: não diga que um limite não
   se aplica a este banco, nem que ele foi conferido por fora.

E mais:

- **Nunca arredonde** o valor para um número "redondo" de preço. Mostre como o comando devolveu,
  ou com as casas decimais que o usuário pedir, dizendo que foi formatação.
- **Nunca ponha o valor ao lado da cotação**, nem calcule ou comente diferença entre os dois.
- **Mostre a conta aberta:** os anos com lucro, retenção, dividendo e valor descontado, a
  perpetuidade e a soma, como estão em `resultado`. O usuário confere a conta, não acredita nela.
- Se o resultado sair **marcado sem que você nem o usuário tenham editado nada**, mostre a
  marcação como está e diga isso ao usuário. Não tente limpar a marcação editando, restaurando ou
  reconfigurando arquivo ou o git.
- Mostre as premissas como **informadas pelo usuário**, e os fatos com a procedência.
- Ano com `aporte_implicito: true` é ano em que o dividendo calculado saiu negativo. Descreva o
  que aconteceu na conta, sem qualificar o ano.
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
