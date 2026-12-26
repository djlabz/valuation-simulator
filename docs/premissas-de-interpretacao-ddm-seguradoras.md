# Premissas de interpretação da `ddm` em `seguradoras-b3`

> **O que este arquivo é.** A lista do que a `ddm` assume quando calcula uma companhia
> supervisionada pela Susep, pelo playbook `seguradoras-b3`, escrita junto com a sonda de
> seguradoras, no molde do arquivo da `ddm` de bancos (D-140, item 4; D-142, item 10). As premissas
> S1 a S4 foram decididas pelo curador na D-140, e os limites declarados, na D-142. Nada aqui foi
> acrescentado por quem escreveu o código.
>
> **Aponta, não copia.** A conta é a da engine `ddm`, e as premissas dela estão em
> `docs/premissas-de-interpretacao-ddm.md`. Este arquivo traz só o que é próprio de seguradoras e
> diz, no fim, quais premissas da engine valem aqui também.

## O resultado da `ddm` em `seguradoras-b3` não é confiável enquanto houver premissa BLOQUEANTE aberta

Pela D-105, a marca de não confiável mora aqui até o snapshot existir. Em 20/12/2026 há três
BLOQUEANTES abertas: S1, S2 e S3.

O comando `bun run calcular` ainda não calcula `seguradoras-b3` (D-123; D-140, item 7). Quando
calcular, é esta seção BLOQUEANTE que ele lê, com a regra de sempre: aberta é toda premissa cujo
estado não começa com CONFERIDA.

## Os quatro estados

| Estado | Significa |
|---|---|
| **CONFERIDA** | alguém abriu o documento primário e leu |
| **CITADA E NÃO ABERTA** | existe identificação suficiente para abrir, e ninguém abriu |
| **CONVENÇÃO** | convergência de prática, sem norma que a defina, ou escolha de desenho declarada |
| **ABERTA** | sem resposta |

Nenhuma premissa deste arquivo está em CONFERIDA.

---

## BLOQUEANTE

### S1. O ajuste entre o PL e o PLA fica constante em reais no horizonte

**Estado:** CONVENÇÃO, declarada na D-140, item 4, e na D-142, itens 1 e 2.

**Onde está materializada:** `ddm.ts`, na porta com capital disponível. O ajuste é o
`patrimonio_liquido_inicial` menos o `capital_disponivel_inicial`, que em `seguradoras-b3` é o
`pla_atual`, pelo mapa da D-142. Ele é calculado uma vez e sai em cada ano como
`ajuste_pla_aplicado`.

**O que a engine assume.** O PLA da data-base é fato publicado, e o PL também. O ajuste é a
diferença entre os dois, fato derivado de dois fatos publicados; a composição dele não é publicada.
No horizonte, a engine mantém o ajuste no mesmo valor em reais: o PLA do início de cada ano é o PL
do início menos o ajuste, e o PLA do fim é o PL do fim menos o ajuste.

**Efeito.** A retenção do ano é o capital exigido menos o PLA do início. Se o ajuste crescer com a
companhia, o PLA fica menor que o que a engine calcula, e a retenção sai subestimada; se encolher,
o contrário.

**O ajuste pode ser negativo.** O PLA pode ser maior que o PL pela Res. CNSP 432/2021. A conta é a
mesma, e o ajuste sai negativo no resultado. O que a engine recusa é PL do fim de algum ano menor
ou igual a zero, porque o lucro do ano seguinte sairia dele (D-142, item 2).

### S2. A base contábil é o padrão da Susep

**Estado:** CONVENÇÃO, declarada na D-140, item 4.

**Onde está materializada:** em lugar nenhum do código, e é esse o ponto. A engine não sabe em que
padrão contábil o PL, o lucro e o ROE foram medidos. Quem diz é o `onde_encontrar` de cada input do
playbook e a `ajuda` de PLA e de CMR.

**O que a engine assume.** Que o PL, o PLA, o CMR e o ROE informados estão todos no padrão contábil
da Susep. PLA e CMR só existem nele, e a companhia diz que o dividendo das investidas segue essa
régua (`docs/pesquisa/estudo-funcionamento-seguradoras-2026-12.md`, seção 6).

**Efeito.** PL em outro padrão muda o ajuste da S1 e o lucro de cada ano, que é o ROE sobre o PL do
início. Nas demonstrações contábeis intermediárias do 3T26 da BB Seguridade, o patrimônio líquido
da mesma investida aparece com um valor na linha BRGAAP e IFRS e com outro na linha SUSEPGAAP
(notas 7.c.1.2 e 7.c.2; D-142, item 14).

### S3. O CMR é projetado por taxa informada pelo usuário

**Estado:** CONVENÇÃO, declarada na D-140, item 4.

**Onde está materializada:** `ddm.ts`, `base_exigencia_fim` de cada ano igual à do ano anterior
vezes um mais o `crescimento_base_exigencia` do ano; em `seguradoras-b3`, `cmr_fim` e
`crescimento_cmr`, pelo mapa. É o molde do crescimento dos RWA em `bancos-b3`.

**O que a engine assume.** Que o CMR de cada ano do horizonte é o do ano anterior corrigido por uma
taxa que o usuário informa, um valor por ano. A engine não calcula o CMR: recebe o da data-base e
aplica a taxa de cada ano.

**Efeito.** O capital exigido do ano é o índice de solvência projetado vezes o CMR do fim do ano.
CMR maior que o projetado pede mais retenção e deixa menos dividendo.

**Depois do horizonte não há CMR.** A perpetuidade da engine não usa o capital, e por isso a
condição da R-303 não é conferida nela. É o terceiro limite declarado, abaixo.

---

## Limites declarados

O que a conta não confere e não modela. Os três saem junto de todo resultado de `seguradoras-b3`,
em `limites_declarados`, com o `id` e o texto abaixo, que são os de
`LIMITES_DECLARADOS_DE_SEGURADORAS` em `executar-ddm-seguradoras.ts` (RF-509; D-142, item 7). Um
teste afirma que o texto daqui e o do código são o mesmo.

### `cobertura_depois_do_dividendo`

A cobertura das provisões técnicas depois do dividendo, nos anos do horizonte, não foi conferida. Ela depende dos ativos garantidores e das provisões técnicas de cada ano, que o cálculo não projeta (Resolução CNSP 432/2021, art. 75).

Origem: D-140, item 5. A cobertura na data-base é conferida, pela R-302, como fato com procedência.

### `medida_preventiva_da_susep`

A Susep pode exigir capital acima do capital mínimo requerido e limitar dividendo por medida preventiva (Resolução CNSP 444/2022, art. 5º). É decisão caso a caso, e o cálculo não a modela.

Origem: S4 da D-140, item 4, e D-133.

### `perpetuidade_sem_cmr`

Depois do horizonte não há capital mínimo requerido projetado. A condição de patrimônio líquido ajustado de pelo menos o capital mínimo requerido foi conferida em cada ano do horizonte e não foi conferida na perpetuidade.

Origem: D-142, item 7, dentro da S3.

---

## Premissas da engine `ddm` que valem aqui também

A conta de `seguradoras-b3` é a da `ddm`, e as premissas abaixo, do arquivo
`docs/premissas-de-interpretacao-ddm.md`, valem sem mudança. Cada uma mantém o estado que tem lá.

| Premissa | O que diz |
|---|---|
| A2 | o ano 1 é descontado inteiro |
| C1 | o lucro do ano é o ROE do ano sobre o PL do início do ano |
| C2 | payout sem lucro positivo sai nulo, com o motivo |
| C3 | dividendo negativo é mantido e marcado como aporte implícito |
| C4 | a passagem para a perpetuidade não acontece à taxa g |
| C5 | o dividendo é pago no fim de cada ano |
| C6 | a unit vale a soma das ações dela |
| C7 | capital acima do exigido sai como dividendo maior que o lucro |
| C8 | a base nominal ou real é rótulo, e a engine não converte nada |
| R1 | a escala das frações não é conferida |
| R3 | a escala da quantidade de ações não é conferida |

Em `seguradoras-b3`, a C7 vale com o PLA no lugar do PL: quando o capital exigido do ano é menor
que o PLA do início, a retenção sai negativa.

A1, A3 e os limites declarados do arquivo da `ddm` falam do capital principal, dos RWA e da Res. CMN
4.958, que são de bancos, e não valem aqui.
