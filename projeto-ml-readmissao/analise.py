#!/usr/bin/env python3
"""
Projeto de portfólio: previsão de readmissão hospitalar em menos de 30 dias.

Dataset público: "Diabetes 130-US hospitals for years 1999-2008"
UCI Machine Learning Repository (licença CC BY 4.0).
https://archive.ics.uci.edu/dataset/296/diabetes+130-us+hospitals+for+years+1999-2008

O script é reproduzível: seed fixa (42), baixa os dados da fonte oficial se o
CSV não estiver presente, limpa, separa treino e teste com estratificação,
treina regressão logística e random forest, avalia e salva resultados.json
e os gráficos curva_roc.png e importancia_variaveis.png na pasta do projeto.

Aviso: projeto demonstrativo com dados públicos anonimizados. O modelo NÃO
deve ser usado para decisão clínica.
"""

import json
import urllib.request
import zipfile
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

SEED = 42
BASE_DIR = Path(__file__).resolve().parent
URL_ZIP = (
    "https://archive.ics.uci.edu/ml/machine-learning-databases/00296/"
    "dataset_diabetes.zip"
)

COLUNAS_MEDICAMENTOS = [
    "metformin", "repaglinide", "nateglinide", "chlorpropamide",
    "glimepiride", "acetohexamide", "glipizide", "glyburide",
    "tolbutamide", "pioglitazone", "rosiglitazone", "acarbose",
    "miglitol", "troglitazone", "tolazamide", "examide", "citoglipton",
    "glyburide-metformin", "glipizide-metformin",
    "glimepiride-pioglitazone", "metformin-rosiglitazone",
    "metformin-pioglitazone",
]

# Códigos de alta em que a readmissão é impossível (óbito ou cuidados
# paliativos), conforme a metodologia do estudo original (Strack et al., 2014).
ALTAS_SEM_READMISSAO = {11, 13, 14, 19, 20, 21}


def obter_dados() -> pd.DataFrame:
    """Lê o CSV local ou baixa o zip oficial do UCI."""
    candidatos = [
        BASE_DIR / "dataset_diabetes" / "diabetic_data.csv",
        BASE_DIR / "diabetic_data.csv",
        BASE_DIR / "dados" / "diabetic_data.csv",
    ]
    for caminho in candidatos:
        if caminho.exists():
            print(f"Lendo dados locais: {caminho}")
            return pd.read_csv(caminho, na_values="?", low_memory=False)
    zip_path = BASE_DIR / "dataset_diabetes.zip"
    print(f"Baixando dados de {URL_ZIP}")
    urllib.request.urlretrieve(URL_ZIP, zip_path)
    with zipfile.ZipFile(zip_path) as zf:
        zf.extractall(BASE_DIR / "dataset_diabetes")
    return pd.read_csv(candidatos[0], na_values="?", low_memory=False)


def faixa_etaria_para_ponto_medio(valor: str) -> float:
    """Converte intervalos como '[70-80)' no ponto médio (75)."""
    if pd.isna(valor):
        return np.nan
    numeros = valor.strip("[]()").split("-")
    return (int(numeros[0]) + int(numeros[1])) / 2.0


def grupo_diagnostico(codigo) -> str:
    """Agrupa códigos ICD-9 dos diagnósticos em categorias clínicas."""
    if pd.isna(codigo):
        return "Ausente"
    texto = str(codigo)
    if texto.startswith("250"):
        return "Diabetes"
    if texto.startswith(("V", "E")):
        return "Outro"
    try:
        numero = float(texto)
    except ValueError:
        return "Outro"
    if 390 <= numero < 460 or numero == 785:
        return "Circulatório"
    if 460 <= numero < 520 or numero == 786:
        return "Respiratório"
    if 520 <= numero < 580 or numero == 787:
        return "Digestivo"
    if 580 <= numero < 630 or numero == 788:
        return "Geniturinário"
    if 710 <= numero < 740:
        return "Musculoesquelético"
    if 800 <= numero < 1000:
        return "Lesão"
    if 140 <= numero < 240:
        return "Neoplasia"
    return "Outro"


def preparar(df: pd.DataFrame):
    """Limpeza e engenharia de atributos. Retorna X, y e metadados."""
    etapas = {"linhas_brutas": int(len(df))}

    # Um registro por paciente: apenas o primeiro encontro, como no estudo
    # original, para não misturar encontros do mesmo paciente entre treino
    # e teste.
    df = df.sort_values("encounter_id").drop_duplicates(
        subset="patient_nbr", keep="first"
    )
    etapas["apos_primeiro_encontro_por_paciente"] = int(len(df))

    # Remove altas em que a readmissão é impossível (óbito ou paliativo).
    df = df[~df["discharge_disposition_id"].isin(ALTAS_SEM_READMISSAO)]
    etapas["apos_remover_altas_sem_readmissao"] = int(len(df))

    df = df.copy()
    # Alvo binário: 1 se readmitido em menos de 30 dias.
    df["alvo"] = (df["readmitted"] == "<30").astype(int)

    # Códigos de admissão, origem e alta são categorias, não quantidades:
    # converter para texto para receberem one-hot encoding.
    for coluna in [
        "admission_type_id", "admission_source_id",
        "discharge_disposition_id",
    ]:
        df[coluna] = df[coluna].astype(str)

    # Colunas removidas: identificadores e colunas com ausência muito alta
    # (weight: cerca de 97% ausente; payer_code: cerca de 40%;
    # medical_specialty: cerca de 49%).
    df = df.drop(
        columns=[
            "encounter_id", "patient_nbr", "weight", "payer_code",
            "medical_specialty", "readmitted",
        ]
    )

    # Idade como ponto médio da faixa.
    df["idade_media"] = df["age"].map(faixa_etaria_para_ponto_medio)
    df = df.drop(columns=["age"])

    # Diagnósticos agrupados por sistema.
    for coluna in ["diag_1", "diag_2", "diag_3"]:
        df[coluna + "_grupo"] = df[coluna].map(grupo_diagnostico)
    df = df.drop(columns=["diag_1", "diag_2", "diag_3"])

    # Uso de serviços no ano anterior (soma das visitas).
    df["uso_servicos_ano_anterior"] = (
        df["number_outpatient"] + df["number_emergency"]
        + df["number_inpatient"]
    )

    # Quantidade de medicamentos com dose aumentada ou reduzida no encontro.
    meds = [c for c in COLUNAS_MEDICAMENTOS if c in df.columns]
    df["n_meds_ajustados"] = df[meds].isin(["Up", "Down"]).sum(axis=1)
    df = df.drop(columns=meds)

    # Insulina como variável ordinal.
    mapa_insulina = {"No": 0, "Down": 1, "Steady": 2, "Up": 3}
    df["insulina_ord"] = df["insulin"].map(mapa_insulina)
    df = df.drop(columns=["insulin"])

    # Exames laboratoriais como ordinais.
    df["max_glu_serum_ord"] = df["max_glu_serum"].map(
        {"None": 0, "Norm": 1, ">200": 2, ">300": 3}
    )
    df["a1c_ord"] = df["A1Cresult"].map(
        {"None": 0, "Norm": 1, ">7": 2, ">8": 3}
    )
    df = df.drop(columns=["max_glu_serum", "A1Cresult"])

    df["genero"] = df["gender"].replace({"Unknown/Invalid": np.nan})
    df = df.drop(columns=["gender"])

    y = df["alvo"]
    X = df.drop(columns=["alvo"])
    return X, y, etapas


def avaliar(nome, modelo, X_teste, y_teste):
    proba = modelo.predict_proba(X_teste)[:, 1]
    pred = modelo.predict(X_teste)
    metricas = {
        "roc_auc": round(float(roc_auc_score(y_teste, proba)), 4),
        "acuracia": round(float(accuracy_score(y_teste, pred)), 4),
        "precisao": round(
            float(precision_score(y_teste, pred, zero_division=0)), 4
        ),
        "recall": round(float(recall_score(y_teste, pred)), 4),
        "f1": round(float(f1_score(y_teste, pred)), 4),
        "matriz_confusao": confusion_matrix(y_teste, pred).tolist(),
    }
    return metricas, proba


def main():
    np.random.seed(SEED)
    df = obter_dados()
    n_colunas_brutas = int(df.shape[1])
    X, y, etapas = preparar(df)

    numericas = X.select_dtypes(include=[np.number]).columns.tolist()
    categoricas = [c for c in X.columns if c not in numericas]
    print(f"Atributos: {len(numericas)} numéricos, {len(categoricas)} categóricos")
    print(f"Distribuição do alvo: {y.value_counts().to_dict()}")

    X_treino, X_teste, y_treino, y_teste = train_test_split(
        X, y, test_size=0.20, stratify=y, random_state=SEED
    )

    pre_num = Pipeline([
        ("imput", SimpleImputer(strategy="median")),
        ("escala", StandardScaler()),
    ])
    pre_cat = Pipeline([
        ("imput", SimpleImputer(strategy="most_frequent")),
        ("onehot", OneHotEncoder(handle_unknown="ignore")),
    ])
    pre_rf = ColumnTransformer([
        ("num", SimpleImputer(strategy="median"), numericas),
        ("cat", pre_cat, categoricas),
    ])
    pre_lr = ColumnTransformer([
        ("num", pre_num, numericas),
        ("cat", pre_cat, categoricas),
    ])

    modelos = {
        "regressao_logistica": Pipeline([
            ("pre", pre_lr),
            ("clf", LogisticRegression(
                max_iter=1000, class_weight="balanced", random_state=SEED
            )),
        ]),
        "random_forest": Pipeline([
            ("pre", pre_rf),
            ("clf", RandomForestClassifier(
                n_estimators=300, class_weight="balanced_subsample",
                n_jobs=-1, random_state=SEED,
            )),
        ]),
    }

    resultados = {
        "dataset": {
            "nome": "Diabetes 130-US hospitals for years 1999-2008",
            "fonte": "UCI Machine Learning Repository",
            "url": "https://archive.ics.uci.edu/dataset/296/"
                   "diabetes+130-us+hospitals+for+years+1999-2008",
            "licenca": "CC BY 4.0",
            "linhas_brutas": etapas["linhas_brutas"],
            "colunas_brutas": n_colunas_brutas,
            "etapas_filtragem": etapas,
            "linhas_analise": int(len(X)),
            "n_atributos": int(X.shape[1]),
            "distribuicao_alvo": {
                "nao_readmitido_30d": int((y == 0).sum()),
                "readmitido_30d": int((y == 1).sum()),
                "pct_positivos": round(float(y.mean() * 100), 2),
            },
        },
        "divisao": {
            "treino": int(len(X_treino)),
            "teste": int(len(X_teste)),
            "proporcao_teste": 0.20,
            "estratificada": True,
            "seed": SEED,
        },
        "modelos": {},
    }

    probabilidades = {}
    for nome, modelo in modelos.items():
        print(f"Treinando {nome}...")
        modelo.fit(X_treino, y_treino)
        metricas, proba = avaliar(nome, modelo, X_teste, y_teste)
        resultados["modelos"][nome] = metricas
        probabilidades[nome] = proba
        print(f"  ROC AUC: {metricas['roc_auc']}  F1: {metricas['f1']}")

    melhor = max(
        resultados["modelos"],
        key=lambda n: resultados["modelos"][n]["roc_auc"],
    )
    resultados["melhor_modelo"] = melhor

    # Gráfico 1: curvas ROC dos dois modelos.
    plt.figure(figsize=(7, 6))
    for nome, proba in probabilidades.items():
        fpr, tpr, _ = roc_curve(y_teste, proba)
        auc = resultados["modelos"][nome]["roc_auc"]
        plt.plot(fpr, tpr, label=f"{nome} (AUC = {auc:.3f})")
    plt.plot([0, 1], [0, 1], "k--", label="Aleatório")
    plt.xlabel("Taxa de falsos positivos")
    plt.ylabel("Taxa de verdadeiros positivos (recall)")
    plt.title("Curva ROC: readmissão em menos de 30 dias")
    plt.legend(loc="lower right")
    plt.tight_layout()
    plt.savefig(BASE_DIR / "curva_roc.png", dpi=150)
    plt.close()

    # Gráfico 2: importância das variáveis do random forest.
    rf = modelos["random_forest"]
    nomes = rf.named_steps["pre"].get_feature_names_out()
    importancias = rf.named_steps["clf"].feature_importances_
    ordem = np.argsort(importancias)[::-1][:15]
    resultados["importancia_variaveis_top15"] = [
        {"variavel": str(nomes[i]), "importancia": round(float(importancias[i]), 4)}
        for i in ordem
    ]
    plt.figure(figsize=(8, 6))
    plt.barh(
        [str(nomes[i]) for i in ordem][::-1],
        importancias[ordem][::-1],
    )
    plt.xlabel("Importância (redução média de impureza)")
    plt.title("15 variáveis mais importantes: random forest")
    plt.tight_layout()
    plt.savefig(BASE_DIR / "importancia_variaveis.png", dpi=150)
    plt.close()

    with open(BASE_DIR / "resultados.json", "w", encoding="utf-8") as f:
        json.dump(resultados, f, indent=2, ensure_ascii=False)
    print("resultados.json, curva_roc.png e importancia_variaveis.png salvos.")
    print(f"Melhor modelo: {melhor}")


if __name__ == "__main__":
    main()
