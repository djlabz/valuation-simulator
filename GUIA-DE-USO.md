# GUIA-DE-USO.md

Guia da pessoa que clona este repositório. Diz o que instalar, como conferir que a cópia funciona,
o que cada atalho do `package.json` faz e o que grava, o fluxo de um vídeo e o de um cálculo, e o
que precisa ir junto numa troca de máquina (D-128).

Este guia diz como operar, e não como analisar. O projeto não recomenda investimento: ele calcula
a partir de fatos com procedência e de premissas que você escolhe, e a leitura do resultado é sua.

---

## 1. Os guias, e para que serve cada um

| Arquivo | Para quem | O que tem |
|---|---|---|
| `GUIA-DE-USO.md` | Você, que clonou o repositório | Instalação, atalhos, fluxo de vídeo e de cálculo, o que fica fora do git |
| `GUIA-AGENTE-OPERADOR.md` | O agente que opera o cálculo por você (Claude Code, Codex, Copilot ou equivalente) | O fluxo do cálculo, o formato do arquivo de entrada, o que o agente pode e o que não pode fazer |
| `CLAUDE.md` e `AGENTS.md` | Quem desenvolve o projeto | Regras permanentes, estado do projeto, questões abertas |

Se quem vai montar a entrada e rodar o cálculo é o seu agente, aponte para ele o
`GUIA-AGENTE-OPERADOR.md`, e não este.

---

## 2. Os três modos de uso (D-118)

| Modo | O que é | Existe hoje |
|---|---|---|
| Repositório clonado | Você clona, e opera pelos atalhos ou pelo seu agente, seguindo o guia do agente operador | Sim. É o modo deste guia |
| App com servidor MCP | O mesmo uso, num app desktop ao qual você conecta o seu agente, sem clonar o repositório | Não. É a Fase 6 do documento de requisitos |
| Site | Uso pelo navegador | Não. Fora da v1 |

---

## 3. O que instalar, e o primeiro uso

Para tudo:

- git
- Bun

Só para vídeo e transcrição:

- uv, que roda a ferramenta de ingestão. O `tools/ingest/pyproject.toml` pede Python a partir
  de 3.11.

Primeiro uso, da raiz do repositório:

```bash
bun install --frozen-lockfile
```

O `--frozen-lockfile` instala exatamente o que o `bun.lock` fixa, e não reescreve o `bun.lock`.

```bash
bun run verificar
```

Roda a suíte de testes, a conferência de tipos e a validação do conhecimento, nessa ordem, e para
no primeiro que falhar. Cópia funcionando sai com exit 0 e termina em `nenhum problema
encontrado`. A contagem de testes corrente fica no `AGENTS.md`, e não aqui, para este guia não
carregar número que envelhece.

Para vídeo não há passo de instalação separado: o primeiro atalho de ingestão que você rodar cria
o ambiente da ferramenta em `tools/ingest/.venv/` e instala o que falta, na versão fixada no
`tools/ingest/uv.lock`. Para conferir:

```bash
bun run ingest:versao
```

---

## 4. Os atalhos, por assunto

Todo atalho roda da raiz do repositório. O comando exato por trás de cada um está no
`package.json`.

Para as opções da ferramenta de transcrição, acrescente `--help` ao atalho, por exemplo
`bun run ingest:video --help`, ou use o menu (`bun run ingest:menu`). Este guia não copia essas
opções, porque elas mudam a cada versão da ferramenta (D-110).

### 4.1. Verificação

| Atalho | O que faz | Argumento | Grava |
|---|---|---|---|
| `bun run verificar` | Os três abaixo em sequência: testes, tipos e conhecimento | não | nada |
| `bun run test` | A suíte de testes (Vitest) | não | nada no repositório |
| `bun run typecheck` | A conferência de tipos dos pacotes e de `tools/` | não | nada |
| `bun run validar-conhecimento` | Valida `conhecimento/`: estrutura, filtros de texto e checagens cruzadas. Sai com 0 quando tudo passa e com 1 quando algo reprova | opcional: arquivos soltos, em vez da pasta inteira | nada |
| `bun run mutation` | Mutation testing sobre os pacotes `shared`, `conhecimento` e `dominio` e sobre `tools/calcular/`. Não tem limiar de aprovação: o valor vem de olhar cada mutante sobrevivente | não | `.stryker-tmp/` e `reports/`, fora do git |

### 4.2. Cálculo

| Atalho | O que faz | Argumento | Grava |
|---|---|---|---|
| `bun run calcular` | Roda o cálculo a partir de um arquivo de entrada. Hoje calcula só o playbook `bancos-b3` com o modelo `ddm` | sim: exatamente um arquivo de entrada | `analises/<data>-<playbook>-<modelo>-<hash>.resultado.json`, sem sobrescrever resultado anterior |
| `bun run levantamento` | Para ativo sem playbook: levanta o que a base tem de escopo geral, sem calcular e sem número (D-136, D-139) | sim: exatamente um ticker, na forma da B3, como `BBAS3` | `analises/<data>-levantamento-geral-<ticker>.levantamento.json`, sem sobrescrever |

O fluxo completo está na seção 6.

### 4.3. Vídeo e transcrição

Os atalhos de ingestão entram em `ingest/` antes de rodar. Por isso, um caminho relativo passado a
eles é lido a partir de `ingest/`, e não da raiz. Na dúvida, use caminho absoluto.

**Obter o texto de um vídeo**

| Atalho | O que faz | Argumento | Grava |
|---|---|---|---|
| `bun run ingest:info` | Confere um link sem baixar: site, título, duração, faixas de legenda, se há áudio e se o site pede login | sim: o link | o `--help` diz que não baixa, e não diz se grava algo |
| `bun run ingest:video` | Baixa a legenda da plataforma, ou transcreve localmente um arquivo de áudio ou vídeo. Passa sempre `--keep-raw` e `--keep-audio` | sim: o link ou o arquivo | a pasta da run, em `ingest/runs/` (seção 5) |
| `bun run ingest:lista` | Lista as runs de `ingest/runs/`, com id, data e título | não | nada |
| `bun run ingest:menu` | O menu interativo da ferramenta | não | depende do que você escolher no menu |

**Normalização de termos, opcional**

Nada do que estes atalhos produzem alimenta a extração de conhecimento (D-091, D-102).

| Atalho | O que faz | Argumento | Grava |
|---|---|---|---|
| `bun run ingest:normalizar` | Propõe correção de termos de domínio no texto de uma run, pelo pacote de termos `financas-ptbr` | sim: o `legenda.txt` da run, por exemplo `runs/<id>/legenda.txt` | na pasta da run: `normalized.txt`, `annotations.json`, `report.txt` e `needs-review/` |
| `bun run ingest:revisar` | O mesmo, parando em cada forma incerta, na ordem do vídeo, para você decidir | sim: o `legenda.txt` da run | os mesmos arquivos. O `--help` diz que nada é salvo antes do sim no resumo final, e não diz onde as respostas ficam |
| `bun run ingest:propor` | Lê a camada aprendida, mostra o que o pacote de termos ainda não tem e, se você disser sim, grava a proposta e abre uma issue pré-preenchida no repositório de pacotes | não | `ingest/contributions/financas-ptbr-<data>.yaml`. A ferramenta não envia nada: a issue fica para você enviar |

**Versão da ferramenta e do pacote de termos**

| Atalho | O que faz | Argumento | Grava |
|---|---|---|---|
| `bun run ingest:versao` | Mostra a versão instalada da ferramenta | não | nada |
| `bun run ingest:update` | Mostra a versão instalada, a última publicada e o que mudou entre as duas. Só lê | não | nada |
| `bun run ingest:upgrade` | Sobe a ferramenta para a última versão publicada | não | `tools/ingest/pyproject.toml` e `tools/ingest/uv.lock`, que são arquivos versionados (seção 5.3) |
| `bun run ingest:pack-list` | Lista os pacotes de termos instalados e os disponíveis | não | nada |
| `bun run ingest:pack-update` | Atualiza pacote de termos instalado e não editado. Pacote marcado como `yours` no `bun run ingest:pack-list` não é substituído (D-109) | não | `ingest/packs/` |

---

## 5. Um vídeo, do começo ao fim

### 5.1. Obter o texto

1. Confira o link sem baixar nada:

   ```bash
   bun run ingest:info <link>
   ```

2. Baixe a legenda, ou transcreva:

   ```bash
   bun run ingest:video <link ou arquivo>
   ```

   Sem legenda na plataforma, a ferramenta passa para a transcrição local do áudio. Para mudar
   esse comportamento, veja `bun run ingest:video --help`.

3. O resultado fica numa pasta por run:

   | Origem | Pasta |
   |---|---|
   | Link | `ingest/runs/<id do vídeo>/` |
   | Arquivo local | `ingest/runs/<nome do arquivo sem extensão>/` |

   Dentro dela:

   | Arquivo | O que é |
   |---|---|
   | `legenda.txt` | O texto, uma linha por fala com o instante, e um cabeçalho com a origem |
   | `legenda.vtt` | A legenda como a plataforma entregou, quando houve legenda. Fica porque o atalho passa `--keep-raw` |
   | `meta.yaml` | Os dados da origem. Para link, o que a plataforma diz do vídeo: id, título, canal, data e faixa escolhida |
   | o áudio baixado | Pelo `--help`, quando o áudio de um link é transcrito localmente, ele fica na pasta como `<id>.<extensão>`, porque o atalho passa `--keep-audio` |

4. Se a pasta já tem um `legenda.txt`, a ferramenta compara antes de gravar (D-109):

   | Exit code | Quer dizer |
   |---|---|
   | 0 | Mesma origem: reaproveitou o texto que já estava lá |
   | 4 | Outra origem: parou sem gravar, porque já existe outro texto naquela pasta |

   O que fazer no caso do código 4 está em `bun run ingest:video --help`.

5. Para ver o que já foi ingerido:

   ```bash
   bun run ingest:lista
   ```

### 5.2. Depois do texto

- A normalização de termos (`bun run ingest:normalizar` e `bun run ingest:revisar`) é opcional, e
  nada dela alimenta a extração.
- O `legenda.txt` é material de trabalho. Conhecimento que sai de transcrição não carrega link,
  instante nem trecho de origem (D-108). Como um texto vira item da base, e quem aprova, está na
  seção 5.2 do `CLAUDE.md` e na D-112.

### 5.3. Subir a versão da ferramenta

A subida tem ordem própria, que está na D-110, item 3: ler o que mudou com
`bun run ingest:update`, gerar um texto de referência ainda na versão instalada, subir com
`bun run ingest:upgrade`, gerar o mesmo texto de novo, comparar os dois com o que a versão nova diz
ter mudado, rodar `bun run verificar` e comitar.

O `bun run ingest:upgrade` altera `tools/ingest/pyproject.toml` e `tools/ingest/uv.lock`, que
estão dentro de `tools/`. Um cálculo rodado antes desse commit chegar a uma branch remota sai com
marcação (seção 6.4).

---

## 6. Um cálculo, do começo ao fim

### 6.1. O que o comando calcula hoje

Só o playbook `bancos-b3` com o modelo `ddm`. Outro par é recusado pelo comando, com mensagem.

Normalmente quem monta a entrada e roda o cálculo é o seu agente, seguindo o
`GUIA-AGENTE-OPERADOR.md`. Nesse caso, quem escolhe toda premissa continua sendo você.

### 6.2. O arquivo de entrada

O formato está na seção 4 do `GUIA-AGENTE-OPERADOR.md`. Em resumo, o arquivo separa os fatos, cada
um com documento, página e trecho copiado do documento, das premissas que você informa.

O arquivo `tools/calcular/exemplo-ddm-sintetico.json` mostra o formato preenchido. Os números dele
são sintéticos, servem só para ver a forma, e não são premissa de ninguém: não copie os números
dele para a sua entrada.

Em `bancos-b3`, a retenção é medida pelo capital principal, e não pelo patrimônio líquido (D-145). Por
isso a entrada pede três coisas que o arquivo de antes não tinha: `capital_principal_atual` e
`exigencia_capital_principal`, que são fatos, e `indice_capital_principal_projetado`, que é premissa
sua e entrou no lugar de `basileia_alvo`. Quando o banco publica só o adicional de capital principal, o
seu agente mostra as duas parcelas com os trechos, e quem informa o total é você. Arquivo de entrada
antigo é recusado, e o erro diz os campos que faltam e o que saiu.

O campo `ativo`, na raiz do arquivo, é o ticker, na forma da B3, como `BBAS3` ou `TAEE11` (D-139). É
opcional e não entra na conta: serve para o comando procurar as notas de ativo e os eventos
ligados àquele ticker. Sem ele, o resultado diz que essas duas camadas não foram consultadas.

Guarde o arquivo de entrada em `analises/`, que fica fora do git.

### 6.3. Rodar

```bash
bun run calcular analises/<seu-arquivo>.json
```

| Exit code | Quer dizer |
|---|---|
| 0 | Resultado gravado |
| 1 | A entrada, a base de conhecimento, uma premissa, uma regra dura, a aritmética, a leitura das premissas de interpretação ou a gravação deu erro. O erro sai no terminal, em JSON. Nada fica gravado, salvo quando a gravação falha no meio e o arquivo não pode ser apagado: aí o erro diz o caminho do arquivo incompleto |
| 2 | Uso errado, por exemplo sem o arquivo de entrada |

O resultado vai para `analises/<data>-<playbook>-<modelo>-<hash>.resultado.json`. O comando nunca
sobrescreve um resultado anterior.

No terminal, o comando mostra onde gravou, o commit, as marcações, se houver, o ativo, a situação
de cada camada de conhecimento, o arquivo de premissas de interpretação, a lista de premissas
BLOQUEANTES em aberto e os limites declarados.

Antes de calcular, o comando valida a pasta `conhecimento/` inteira, como faz
`bun run validar-conhecimento`. Se algo reprova, ele não calcula (D-139). Ele também para quando
a base passa na validação e a leitura de um item esbarra em um de dois casos: uma nota ou um
evento traz o ticker pedido escrito de outro jeito, com outra caixa ou com separador, ou um `id`
ou nome de campo não passa pelos filtros de texto. O validador não acusa nenhum dos dois. No
primeiro, o problema diz a pasta e o `id` do item. No segundo, o problema diz só `conhecimento/`, a
posição dentro do que o comando montou, como `3.itens.0.id`, e o trecho recusado, sem o `id`
inteiro e sem o arquivo: para achar o item, procure o trecho nos campos `id` e nos nomes de campo
dos arquivos da base. O comando usa os arquivos como a validação os leu, sem ler a base de novo.

### 6.4. A marcação de integridade, em palavras simples

Antes de gravar, o comando pergunta ao git se o código ou o conhecimento usado no cálculo é o
mesmo do commit. A lista que vale é a `CONJUNTO_VIGIADO`, em `tools/calcular/integridade.ts`
(D-122). Hoje ela tem `packages/`, `conhecimento/`, `tools/`, `package.json`, `bun.lock`,
`tsconfig.base.json`, `bunfig.toml`, `.gitignore` e os arquivos
`docs/premissas-de-interpretacao-*.md`.

A resposta vai para o campo `integridade` do resultado, com o commit. Cada linha de `marcacoes`
diz uma coisa:

| Começo da linha | Quer dizer |
|---|---|
| `CALCULADO COM CÓDIGO OU CONHECIMENTO MODIFICADO`, ou `LEVANTADO`, no levantamento da seção 6.7 | Algum arquivo do conjunto está diferente do commit: editado, novo ou apagado |
| `arquivo do conjunto vigiado marcado com assume-unchanged ou skip-worktree` | Algum arquivo foi escondido do `git status` sem a alteração ter sido desfeita |
| `arquivo do conjunto vigiado com conteúdo diferente do commit` | O conteúdo no disco difere do commit sem aparecer no `git status` |
| `o commit ... não está em nenhuma branch remota conhecida` | O commit pode conter alteração local que nunca foi enviada ao repositório remoto |
| `INTEGRIDADE NÃO VERIFICÁVEL` | O comando não conseguiu perguntar ao git: fora de um repositório git, sem commit, ou o git falhou |

Sem nenhuma linha, os arquivos do conjunto acima estavam iguais aos do commit, e esse commit está
numa branch remota.

A marcação não impede o cálculo. Ela fica gravada no resultado, para o resultado carregar o
aviso de que alguma coisa mudou (D-118).

A marcação tem limites, registrados no próprio `tools/calcular/integridade.ts`: `node_modules/` não
é conferido; um ref remoto forjado no git faz um commit local parecer enviado; e o arquivo de
resultado pode ser editado depois de gravado. Resultado sem marcação não prova que nada disso
aconteceu.

### 6.5. As premissas BLOQUEANTES e os limites declarados

O resultado traz o arquivo de premissas de interpretação da engine e a lista das premissas
BLOQUEANTES em aberto, cada uma com o estado copiado do arquivo. Enquanto houver BLOQUEANTE em
aberto, o próprio resultado avisa que não é confiável (D-105).

O resultado traz também `limites_declarados`: o que a conta não conferiu ou não modelou, com um `id` e
um texto fixo que não depende da sua entrada (RF-509). Em `bancos-b3` são três: a conta confere só o
capital principal, e não o Nível I nem o Patrimônio de Referência; a exigência da data-base é mantida
em todos os anos; e na perpetuidade não há RWA projetado, então a exigência não é conferida nela
(D-145). Leia cada um junto do valor.

O arquivo de resultado está no formato 3 desde a D-145, que é quando ele ganhou `limites_declarados`.
Resultado gravado antes continua no formato em que foi gravado.

### 6.6. A cobertura por camada

O resultado traz `cobertura_por_camada`: o que cada camada de conhecimento trouxe para aquele
cálculo, na ordem geral, playbook, nota de ativo e evento (RF-126). Cada item sai com o tipo, o
`id` e o campo a que se liga. O texto do item fica na base, em `conhecimento/`. Mecanismo e
heurística ficam no arquivo que leva aquele `id` no nome (D-132). Nota de ativo e evento não têm
essa regra: o nome do arquivo pode ser outro, e o item se acha pelo campo `id` de dentro, em
`conhecimento/notas/` ou em `conhecimento/eventos/`. A exceção é o tipo `heuristica_do_playbook`,
que não tem arquivo próprio: o texto está dentro do playbook, em `heuristicas_de_leitura`.

Cada camada diz a própria situação por extenso. Camada que veio vazia foi consultada e a base não
tem item para ela, o que descreve a base, e não a empresa. Camada não consultada é a de nota de
ativo ou a de evento quando o arquivo de entrada não informou o `ativo`. Evento vencido não
aparece, e a data usada é a `data_do_calculo`, no horário de Brasília.

### 6.7. Ativo sem playbook

Ativo que nenhum playbook cobre não tem cálculo (RF-203, D-136). O que existe é o levantamento
geral:

```bash
bun run levantamento <ticker>
```

Ele grava em `analises/` os mecanismos de cálculo e as heurísticas de escopo geral da base, os
playbooks que existem e as notas de ativo e os eventos vigentes daquele ticker, com a mesma
marcação de integridade da seção 6.4. Não sai número. Quem diz que o ativo não tem playbook é
quem pede: o comando não classifica ativo, e só recusa o ticker que a base já liga a um playbook.

| Exit code | Quer dizer |
|---|---|
| 0 | Levantamento gravado |
| 1 | A base de conhecimento reprovou ou o comando parou ao ler um item dela (seção 6.3), a base liga o ticker a um playbook, ou a gravação deu erro. O erro sai no terminal, em JSON. Nada fica gravado, salvo quando a gravação falha no meio e o arquivo não pode ser apagado: aí o erro diz o caminho do arquivo incompleto |
| 2 | Uso errado: sem o ticker, ou com o ticker fora da forma |

---

## 7. O que fica fora do git, e vai junto numa troca de máquina

Duas pastas não são versionadas, pelo `.gitignore`. Um clone novo não as traz, e o que está nelas
só existe na máquina onde foi criado. Leve as duas inteiras:

| Pasta | O que tem |
|---|---|
| `ingest/` | `runs/`, com tudo o que foi gravado na pasta de cada run, a começar pelo `legenda.txt`; `packs/`, com o pacote de termos e a camada aprendida (`financas-ptbr.learned.yaml`); `contributions/`, com as propostas feitas pelo `bun run ingest:propor` |
| `analises/` | Os arquivos de entrada e os resultados de cálculo |

Não precisa levar: `node_modules/`, que o `bun install --frozen-lockfile` recria, e
`tools/ingest/.venv/`, que o primeiro atalho de ingestão recria.

---

## 8. Onde está o resto

| O quê | Onde |
|---|---|
| Opções da ferramenta de transcrição | `--help` do atalho, o menu e o README da ferramenta |
| Por que a ingestão é como é | `docs/pesquisa/INGESTAO-video-transcricao.md` |
| Estado do projeto, contagem de testes, questões abertas | `AGENTS.md` |
| Decisões citadas aqui, pelo número | `DECISOES.md` |
| Requisitos, a fonte de verdade | `docs/REQUISITOS-valuation-simulator.md` |
