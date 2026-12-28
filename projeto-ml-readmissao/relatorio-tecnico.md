# Relatório técnico: previsão de readmissão hospitalar em menos de 30 dias

Projeto demonstrável de machine learning construído somente com dados públicos, para fins de estudo e portfólio. Todos os números deste relatório vieram da execução real do script `projeto-ml/analise.py` e estão gravados em `projeto-ml/resultados.json`.

## 1. Problema e pergunta

Readmissões hospitalares precoces são um indicador de qualidade assistencial e um custo relevante para sistemas de saúde. A pergunta do projeto é objetiva: usando apenas informações disponíveis durante a internação e no momento da alta de um paciente com diabetes, é possível estimar a probabilidade de ele ser readmitido no hospital em menos de 30 dias?

Trata-se de um problema de classificação binária. A resposta do modelo é uma probabilidade estimada, e não um diagnóstico nem uma decisão clínica.

## 2. Fonte dos dados

- Conjunto: "Diabetes 130-US hospitals for years 1999-2008"
- Repositório: UCI Machine Learning Repository
- Página oficial: https://archive.ics.uci.edu/dataset/296/diabetes+130-us+hospitals+for+years+1999-2008
- Arquivo usado: `diabetic_data.csv`, extraído do pacote oficial `dataset_diabetes.zip` distribuído pelo próprio UCI
- Licença: CC BY 4.0 (uso permitido com atribuição)
- Estudo que originou o conjunto: Strack et al. (2014), "Impact of HbA1c Measurement on Hospital Readmission Rates: Analysis of 70,000 Clinical Database Patient Records", BioMed Research International

Nenhum dado interno de trabalho, dado pessoal identificável ou base proprietária foi usado. O conjunto é público e anonimizado.

## 3. Descrição do conjunto

A base bruta contém 101.766 linhas (encontros hospitalares) e 50 colunas, referentes a 71.518 pacientes únicos atendidos em 130 hospitais dos Estados Unidos entre 1999 e 2008. Cada linha é um encontro de paciente internado com diagnóstico de diabetes.

A variável original de readmissão tem três valores:

- Sem readmissão registrada ("NO"): 53,91% dos encontros
- Readmissão após mais de 30 dias (">30"): 34,93%
- Readmissão em menos de 30 dias ("<30"): 11,16%

O alvo binário foi definido como 1 para readmissão em menos de 30 dias e 0 para os demais casos. Depois das filtragens descritas na seção 4, a base de análise ficou com 69.973 registros, 24 atributos e a seguinte distribuição do alvo:

- Classe 0 (sem readmissão em menos de 30 dias): 63.696 registros (91,03%)
- Classe 1 (readmissão em menos de 30 dias): 6.277 registros (8,97%)

## 4. Pré-processamento

O caractere "?" do arquivo original foi tratado como valor ausente. As etapas, na ordem aplicada, foram:

1. Um registro por paciente: apenas o primeiro encontro de cada paciente foi mantido, seguindo a metodologia do estudo original. Isso evita que encontros do mesmo paciente caiam ao mesmo tempo no treino e no teste, o que inflaria artificialmente o desempenho. Resultado: 71.518 registros.
2. Remoção das altas em que a readmissão é impossível por definição: óbito (códigos 11, 19, 20 e 21) e cuidados paliativos ou hospice (códigos 13 e 14). Resultado: 69.973 registros.
3. Remoção de identificadores (`encounter_id` e `patient_nbr`) e de colunas com ausência excessiva, medidas na base bruta: peso (`weight`), 96,86% ausente; especialidade médica (`medical_specialty`), 49,08% ausente; fonte pagadora (`payer_code`), 39,56% ausente.
4. Idade: a faixa etária (por exemplo, "[70-80)") foi convertida no ponto médio do intervalo (75).
5. Diagnósticos: os códigos ICD-9 dos três diagnósticos (`diag_1`, `diag_2`, `diag_3`) foram agrupados por sistema: circulatório, respiratório, digestivo, geniturinário, musculoesquelético, lesão, neoplasia, diabetes e outro.
6. Medicamentos: as 22 colunas de medicamentos orais foram resumidas em uma contagem de medicamentos com dose aumentada ou reduzida no encontro. A insulina foi convertida em variável ordinal (sem uso, dose reduzida, dose estável, dose aumentada). Os exames de hemoglobina glicada e glicemia máxima também viraram ordinais.
7. Uso prévio de serviços: soma das visitas ambulatoriais, de emergência e internações do paciente no ano anterior ao encontro.
8. Códigos de tipo de admissão, fonte de admissão e destino da alta foram tratados como categorias (one-hot encoding), e não como quantidades.
9. Valores ausentes restantes: imputação pela mediana nas variáveis numéricas e pela categoria mais frequente nas categóricas. Gênero registrado como desconhecido ou inválido foi tratado como ausente.

Ao final, restaram 24 atributos: 14 numéricos e 10 categóricos antes da codificação one-hot.

## 5. Divisão treino e teste

Divisão aleatória estratificada pelo alvo, com seed fixa 42:

- Treino: 55.978 registros (80%)
- Teste: 13.995 registros (20%), sendo 12.740 da classe 0 e 1.255 da classe 1

O conjunto de teste não foi usado em nenhuma etapa de ajuste. Todas as métricas da seção 7 foram calculadas somente sobre ele, com limiar de classificação padrão de 0,5.

## 6. Modelos e hiperparâmetros

Dois modelos foram treinados, ambos com ponderação de classes para compensar parcialmente o desbalanceamento:

**Regressão logística** (linha de base interpretável)

- `LogisticRegression` do scikit-learn, solver lbfgs e regularização L2 com C igual a 1,0 (padrões da biblioteca)
- `max_iter` igual a 1000
- `class_weight` igual a "balanced"
- Numéricos padronizados com `StandardScaler` após imputação pela mediana
- Categóricos com imputação pela moda e one-hot encoding

**Random forest** (modelo de conjunto, captura não linearidades)

- `RandomForestClassifier` com 300 árvores
- `class_weight` igual a "balanced_subsample"
- Demais hiperparâmetros nos padrões da biblioteca (profundidade ilimitada, mínimo de 2 registros para divisão)
- Numéricos com imputação pela mediana, sem padronização
- Categóricos com imputação pela moda e one-hot encoding

Ambiente da execução registrada: Python 3.12.3, pandas 3.1.2, scikit-learn 1.10.0 e matplotlib 3.11.2.

## 7. Resultados reais da execução

Métricas no conjunto de teste (13.995 registros):

| Modelo | ROC AUC | Acurácia | Precisão | Recall | F1 |
|---|---|---|---|---|---|
| Regressão logística | 0,6477 | 0,6693 | 0,1383 | 0,5139 | 0,2180 |
| Random forest | 0,6372 | 0,9105 | 1,0000 | 0,0024 | 0,0048 |

Matriz de confusão da regressão logística (melhor modelo, linhas são o valor real e colunas são a previsão):

|  | Previsto 0 | Previsto 1 |
|---|---|---|
| Real 0 | 8.722 | 4.018 |
| Real 1 | 610 | 645 |

Matriz de confusão do random forest:

|  | Previsto 0 | Previsto 1 |
|---|---|---|
| Real 0 | 12.740 | 0 |
| Real 1 | 1.252 | 3 |

Variáveis mais importantes segundo o random forest (importância por redução média de impureza, valores do `resultados.json`): número de exames laboratoriais (0,0999), número de medicamentos (0,0874), tempo de internação (0,0648), idade média (0,0523), número de diagnósticos (0,0467), número de procedimentos (0,0452), uso ordinal de insulina (0,0294) e uso de serviços no ano anterior (0,0231). Os gráficos `curva_roc.png` e `importancia_variaveis.png`, gerados na mesma execução, acompanham o projeto.

## 8. Interpretação honesta dos resultados

O melhor modelo foi a regressão logística, com ROC AUC de 0,6477. Esse valor indica capacidade de discriminação modesta: o modelo ordena pacientes por risco melhor do que o acaso, mas longe de uma separação confiável entre quem será e quem não será readmitido.

No limiar padrão de 0,5, a regressão logística sinalizou 4.663 pacientes como prováveis readmissões. Desses, 645 foram de fato readmitidos (precisão de 13,83%) e 610 readmissões reais escaparam (recall de 51,39%). Em linguagem prática: o modelo encontra cerca de metade das readmissões precoces ao custo de muitos alarmes falsos, aproximadamente 6 alarmes falsos para cada acerto.

O random forest ilustra uma armadilha clássica de bases desbalanceadas. A acurácia de 0,9105 parece alta, mas o modelo previu a classe positiva apenas 3 vezes no teste inteiro. Ele praticamente repete a classe majoritária, e a precisão de 1,0000 se apoia nesses únicos 3 casos, sem valor prático. A ROC AUC de 0,6372 mostra que a ordenação por risco dele é parecida com a da regressão logística; o problema está no limiar de 0,5, inadequado para as probabilidades conservadoras que esse algoritmo produz em classes raras. Ajustar o limiar ou calibrar probabilidades seria o passo natural seguinte, mas não foi feito nesta versão e nenhum número alternativo é apresentado aqui.

Os resultados são compatíveis com a literatura sobre este conjunto, em que modelos simples costumam ficar na faixa de 0,60 a 0,68 de ROC AUC. Readmissão precoce depende de fatores que a base não registra, como adesão ao tratamento após a alta, rede de apoio e condições socioeconômicas, o que impõe um teto realista ao desempenho de qualquer modelo treinado só com estas variáveis.

## 9. Limitações

- Recorte e período: dados de 1999 a 2008. Protocolos clínicos, medicamentos disponíveis e perfil epidemiológico mudaram desde então. Nenhum desempenho fora desse recorte é prometido ou deve ser presumido.
- Contexto geográfico e institucional: 130 hospitais dos Estados Unidos, com sistema de saúde, custos e critérios de alta diferentes dos do Brasil. O modelo não é transferível para o contexto brasileiro sem revalidação completa.
- Desbalanceamento: apenas 8,97% de casos positivos na base de análise. Métricas como acurácia são enganosas nesse cenário, e precisão e recall ficam necessariamente limitados.
- Variáveis ausentes ou descartadas: peso, especialidade médica e fonte pagadora tinham ausência alta demais para uso direto. Fatores clínicos e sociais relevantes (adesão, comorbidades detalhadas, suporte familiar, renda) simplesmente não existem na base.
- Primeiro encontro apenas: a filtragem para um registro por paciente reduz a base e descarta o histórico de internações repetidas, que por si só é informativo.
- Avaliação em divisão única: os números vêm de uma única divisão treino e teste com seed 42. Não houve validação cruzada, validação externa em outro hospital ou período, nem análise de calibração das probabilidades.
- Importância de variáveis do random forest é uma medida interna do algoritmo, sujeita a viés para variáveis contínuas, e não deve ser lida como relação causal.

## 10. Uso responsável

- Este projeto é um exercício de portfólio com dados públicos anonimizados, sob licença CC BY 4.0, com atribuição ao UCI Machine Learning Repository.
- O modelo não deve ser usado para decisão clínica, priorização de pacientes, negativa de atendimento ou qualquer finalidade assistencial ou comercial em saúde.
- Probabilidades geradas por um modelo com ROC AUC perto de 0,65 não sustentam decisões individuais. Em um cenário real, qualquer uso exigiria validação prospectiva, análise de viés por grupos populacionais, governança clínica e aprovação ética e regulatória.
- Variáveis como raça constam da base original e foram mantidas apenas como categorias administrativas do conjunto público. Elas não devem ser usadas para justificar diferenças de tratamento entre pacientes.

## 11. Reprodutibilidade

Para reproduzir todos os números deste relatório:

```bash
cd projeto-ml
pip install -r requirements.txt
python analise.py
```

O script baixa os dados da fonte oficial quando o CSV não está presente, executa todas as etapas com seed 42 e regenera `resultados.json`, `curva_roc.png` e `importancia_variaveis.png`. Qualquer divergência entre este relatório e uma nova execução indica mudança de versão das bibliotecas ou dos dados servidos pela fonte, e deve ser investigada antes de citar os números.
