# Conferência documental: onde BB Seguridade e Porto publicam capital e solvência, 3T26

> Ressalva de leitura. Registro datado de uma conferência feita pelo chat de arquitetura em
> 08/12/2026 nos documentos das companhias, sem conferência às cegas por outra IA. Não é fonte de
> verdade e não é carregado pelo app (D-080). Serve de insumo para a D-133. Os números citados são
> fatos das companhias na data-base de cada documento e não entram em teste, fixture nem
> conhecimento.

## 1. Documentos

Baixados da listagem de comunicados do Investidor 10, que reproduz os arquivos entregues pelas
companhias. O sha256 é do arquivo baixado. A página é a do PDF; nas páginas da Análise do
Desempenho citadas, a página impressa é a mesma.

| Sigla | Documento | Endereço | Páginas | sha256 |
|---|---|---|---|---|
| BS-AD | BB Seguridade, Análise do Desempenho 3T26 | `https://investidor10.com.br/acoes/link_comunicado/BBSE3/51618/` | 70 | `e4c167e0d2db679eedc00e2feca02c05924f5e07fd372b8ad0ce3c6882a9d59f` |
| BS-DF2 | BB Seguridade, demonstrações financeiras intermediárias 3T26, em português | `https://investidor10.com.br/acoes/link_comunicado/BBSE3/51621/` | 69 | `e3929c769e5c73a486573e94db6e80ff57420f544d1d3440f481beec97d0017b` |
| PS-PR | Porto, Release de Resultados 3T26 | `https://investidor10.com.br/acoes/link_comunicado/PSSA3/51952/` | 90 | `2c2d7c59053a2252b542eb8d8a6edbc93aef4dd9412c22552e268a4c5e9d2c4e` |
| PS-DFA | Porto, demonstrações financeiras anuais de 2025 | `https://investidor10.com.br/acoes/link_comunicado/PSSA3/31375/` | 141 | `dbb323d14e0717e4be1ea4ea5b21e0167e129b9d3d49090e675775ee0bcf1a95` |

Baixados e não usados neste registro: BB Seguridade, versão em inglês das demonstrações
intermediárias (51620) e press release curto (51616); Porto, apresentação de resultados (51955) e
informações trimestrais em inglês (53563), em que a nota 6, de gestão de capital, está listada entre
as notas não apresentadas no período intermediário.

## 2. BB Seguridade

**Solvência por investida, BS-AD.** Três tabelas no padrão da Susep, com saldos de set/25, jun/26 e
set/26, em R$ mil: patrimônio líquido ajustado (a), capital mínimo requerido (b), as parcelas de
capital adicional de risco de subscrição, de crédito, de mercado e operacional, o benefício da
correlação entre riscos, a suficiência (a) menos (b) e o índice de solvência (a) sobre (b).

| Tabela | Página | Companhias |
|---|---|---|
| 21, Brasilseg, Solvência | 26 | Brasilseg Companhia de Seguros, Aliança do Brasil Seguros e Total Brasilseg |
| 34, Brasilprev, Solvência | 38 | Brasilprev |
| 46, Brasilcap, Solvência | 49 | Brasilcap |

Set/26, em R$ mil:

| Companhia | PLA (a) | CMR (b) | Índice (a)/(b) |
|---|---|---|---|
| Brasilseg Companhia de Seguros | 2.074.786 | 1.697.033 | 122,3% |
| Aliança do Brasil Seguros | 293.397 | 180.900 | 162,2% |
| Brasilprev | 5.420.633 | 2.868.096 | 189,0% |
| Brasilcap | 699.036 | 208.675 | 335,0% |

**Agregação do capital de risco.** O Anexo XXVI da Resolução CNSP 432 diz no texto que o capital de
risco combina as parcelas de subscrição, crédito e mercado por uma matriz de correlação e soma a
parcela operacional (art. 1º, §§ 1º a 3º). A fórmula e a matriz estão em imagem no arquivo oficial e
não foram lidas no texto por este registro. Com a fórmula como a conferência externa a leu
(`docs/pesquisa/conferencia-externa-capital-solvencia-seguradoras-2026-12-08.md`), CR igual à raiz de
S² + C² + M² + S·C + 0,5·S·M + 0,5·C·M, mais o operacional, as parcelas de set/26 das quatro
companhias dão o CMR publicado à unidade. Conta feita em script:

| Companhia | S | C | M | Operacional | CR calculado | CMR publicado |
|---|---|---|---|---|---|---|
| Brasilseg Companhia de Seguros | 1.502.738 | 162.868 | 171.761 | 53.245 | 1.697.033 | 1.697.033 |
| Aliança do Brasil Seguros | 166.689 | 11.364 | 6.149 | 6.562 | 180.900 | 180.900 |
| Brasilprev | 2.031.699 | 121.821 | 852.800 | 411.335 | 2.868.096 | 2.868.096 |
| Brasilcap | 38.861 | 50.062 | 138.179 | 32.043 | 208.675 | 208.675 |

Nas quatro o CMR é igual ao capital de risco, e não ao capital base.

**Nota de gestão de capital, BS-DF2, nota b.1, página 24.** Texto qualitativo, sem números. Diz que
nas investidas supervisionadas pela Susep o principal indicador é o CMR, regulado pela Resolução
CNSP 432, e que a suficiência se mede pelo PLA, que deve ser igual ou superior ao CMR; que para "a
companhia regulada pela Agência Nacional de Saúde Suplementar (ANS)" há regras de PLA e margem de
solvência pela Resolução Normativa 569/2022; e que em 30/09/2026 todas as investidas sujeitas a
capital regulatório tinham suficiência de capital, solvência e cobertura de provisões técnicas. A
nota não diz qual investida é a regulada pela ANS.

**Ações, BS-AD, Tabela 6, Composição acionária, página 10.** Total ex-tesouraria de 1.941.248.544
ações; Banco do Brasil com 1.325.000.000 ações, 68,3%; 151.456 ações em tesouraria. Registrado porque
a conta do preço teto do autor no vídeo a8kohRs8mgg (Nota N-13 do inventário) fecha com esse número:
8,7 bi vezes 85%, dividido pelas ações ex-tesouraria, dá 3,81 por ação. O preço teto do autor não é
registrado (D-113).

## 3. Porto

**Nota 6, Gestão de capital, PS-DFA, páginas 81 e 82.** Capital requerido em 31/12/2025, em R$ mil:

| Linha | Dez/2025 | Dez/2024 |
|---|---|---|
| Capital de risco de subscrição | 3.875.259 | 3.764.073 |
| Capital de risco de crédito | 185.114 | 209.998 |
| Capital de risco de mercado | 478.618 | 452.554 |
| Capital de risco operacional | 168.948 | 151.346 |
| Benefício da correlação entre riscos | (336.266) | (351.270) |
| Capital requerido, seguros (i) | 4.371.673 | 4.226.701 |
| Capital requerido, financeiras (ii) | 2.366.470 | 2.033.257 |
| Capital requerido, outros (iii) | 1.197.360 | 960.040 |

As notas da tabela dizem:

- (i) os valores das seguradoras são a soma linear das parcelas de capital de risco das empresas
  reguladas pela Susep, porque não existe na regulamentação brasileira o conceito de necessidade de
  capital consolidado por grupo econômico;
- (ii) as financeiras são calculadas pelo conglomerado prudencial da PortoSeg, da Porto Consórcio e da
  Portopar;
- (iii) os outros representam a necessidade de capital das empresas reguladas pela ANS e da Porto
  Seguro Uruguai.

Na página 82, o gráfico de PLA, CMR e suficiência por seguradoras, financeiras e controladora traz a
nota "(*) A Controladora não possui CMR", e diz que a suficiência apresentada para ela é a liquidez
disponível. Os números do gráfico não foram lidos com segurança no texto extraído e não são citados.

**Capital regulatório no release, PS-PR, página 31.** Gráfico "Capital Regulatório", por seguradoras,
financeiras e holding, com PLA, necessidade de capital e suficiência, e as definições: PLA ajustado
conforme a regulamentação da Susep, do Bacen, da ANS e do Banco Central do Uruguai; necessidade de
capital pelos modelos desses reguladores; suficiência como a diferença. A nota diz que o capital
regulatório requerido "não reflete, necessariamente, o capital regulatório das verticais e sim o
contábil". Os números do gráfico não são citados, pelo mesmo motivo.

**Inadimplência do Porto Bank, PS-PR, páginas 19 e 20.** Lida para o candidato C-01 do vídeo
ACJ1n3kj6HQ. Na página 20, "Over90 (Base 360d)" e "Over90 (Base 540d)" aparecem como duas bases do
mesmo índice, e o texto diz que o "índice over-90 (base 360 dias) atingiu 10,2% no 3T26". Na página
19, o release diz que o indicador antecedente, o over 15-90, apresenta recuperação pelo segundo
trimestre consecutivo. A definição das bases não foi lida.

## 4. O que não foi aberto

- As demonstrações individuais das seguradoras da Porto, onde estaria o PLA e o CMR por companhia.
- As cópias dos mesmos documentos nos sites de relações com investidores e na CVM.
- A norma da ANS citada pela BB Seguridade (Resolução Normativa 569/2022) e a Resolução CNSP 471/2024,
  sobre autoavaliação de risco e solvência, citada na mesma nota.
