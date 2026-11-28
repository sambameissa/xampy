---
id: m2-08
slug: nettoyer
titre: Nettoyer des données réelles
module: 2
ordre: 8
minutes: 25
resume: Espaces et casse, valeurs manquantes déguisées, doublons, dates en plusieurs formats, nombres stockés en texte, JSON imbriqué — la réalité des fichiers.
avant: dates
---
# Pourquoi

Les fichiers réels sont sales : espaces, casse incohérente, « N/A » au lieu de vide, doublons, dates en trois formats, nombres avec des espaces. Nettoyer prend souvent plus de temps que l'analyse elle-même, et c'est là qu'un data engineer fait la différence : chaque règle explicite, chaque résultat vérifié.

# Comment ça marche

Le fichier `data/clients_bruts.csv` ressemble à une vraie saisie : espaces en trop, majuscules incohérentes, villes « N/A », doublons, dates écrites de trois façons.

```python
bruts = pd.read_csv("data/clients_bruts.csv")
bruts.head(8)
```

## Le texte : strip, casse

Les méthodes de texte passent par `.str` :

```python
bruts = pd.read_csv("data/clients_bruts.csv")
bruts["prenom"] = bruts["prenom"].str.strip().str.title()
bruts["nom"] = bruts["nom"].str.strip().str.upper()
bruts[["prenom", "nom"]].head()
```

## Les valeurs manquantes déguisées

« N/A », « inconnu » ou une cellule vide veulent tous dire « pas de valeur ». On les déclare à la lecture avec `na_values` :

```python
bruts = pd.read_csv("data/clients_bruts.csv", na_values=["N/A", "inconnu", ""])
print(bruts["ville"].isna().sum(), "villes manquantes")
bruts["ville"] = bruts["ville"].str.strip().str.title()
bruts["ville"].value_counts(dropna=False)
```

Ensuite : `dropna()` pour supprimer les lignes incomplètes, `fillna(valeur)` pour remplacer.

## Les doublons

```python
bruts = pd.read_csv("data/clients_bruts.csv")
print(bruts.duplicated().sum(), "lignes identiques")
print(bruts["id"].duplicated().sum(), "identifiants en double")
sans_doublons = bruts.drop_duplicates(subset="id", keep="first")
len(bruts), len(sans_doublons)
```

`duplicated()` sans argument ne voit que les lignes **strictement** identiques : un doublon ressaisi avec une autre casse lui échappe. Dédoublonner sur la clé (`subset="id"`) est plus sûr.

## Des dates en plusieurs formats

`2026-02-20`, `20/02/2026` et `2026/02/20` coexistent. On convertit chaque format explicitement, puis on combine :

```python
bruts = pd.read_csv("data/clients_bruts.csv")
d = bruts["date_inscription"]
dates = (pd.to_datetime(d, format="%Y-%m-%d", errors="coerce")
         .fillna(pd.to_datetime(d, format="%d/%m/%Y", errors="coerce"))
         .fillna(pd.to_datetime(d, format="%Y/%m/%d", errors="coerce")))
print(dates.isna().sum(), "dates non reconnues")
dates.head()
```

C'est plus sûr que de laisser pandas deviner : `dayfirst=True` lirait `2025/06/04` comme le 6 avril.

## Des nombres stockés en texte

```python
prix = pd.Series(["7 115", "1440,50", "N/A", "4005"])
pd.to_numeric(prix.str.replace(" ", "").str.replace(",", "."), errors="coerce")
```

`errors="coerce"` transforme ce qui n'est pas un nombre en `NaN` au lieu de tout faire échouer.

## Aplatir un JSON d'API

```python
import json

with open("data/commandes_api.json", encoding="utf-8") as f:
    reponse = json.load(f)

lignes = pd.json_normalize(reponse["resultats"], record_path="lignes", meta=["id", "date", ["client", "ville"]])
lignes.head()
```

`record_path` donne la liste à déplier (une ligne par élément), `meta` les champs du parent à recopier.

## Pièges

- Nettoie une **copie** des données brutes, et garde le fichier d'origine intact : c'est la règle de base d'un pipeline.
- Après nettoyage, vérifie : `info()`, `isna().sum()`, `value_counts()`. Un nettoyage non vérifié est une hypothèse.

# Exemple guidé

Un mini-pipeline sur l'export client brut : lire, normaliser, dédoublonner, convertir les dates, vérifier.

```python
bruts = pd.read_csv("data/clients_bruts.csv", na_values=["N/A", "inconnu", ""])
propres = bruts.copy()
propres["prenom"] = propres["prenom"].str.strip().str.title()
propres["nom"] = propres["nom"].str.strip().str.upper()
propres["ville"] = propres["ville"].str.strip().str.title()
propres["email"] = propres["email"].str.strip().str.lower()
propres = propres.drop_duplicates(subset="email", keep="first")
d = propres["date_inscription"]
propres["date_inscription"] = (pd.to_datetime(d, format="%Y-%m-%d", errors="coerce")
                               .fillna(pd.to_datetime(d, format="%d/%m/%Y", errors="coerce"))
                               .fillna(pd.to_datetime(d, format="%Y/%m/%d", errors="coerce")))
print(len(bruts), "lignes brutes ->", len(propres), "clients")
propres.isna().sum()
```

On travaille sur une copie, on dédoublonne **après** normalisation (sinon « DIOP » et « Diop » restent deux clients) et on termine par une vérification chiffrée.

# À retenir

- `.str.strip()`, `.str.title()`, `.str.lower()` normalisent le texte.
- `na_values=[...]` déclare les valeurs manquantes déguisées dès la lecture.
- `drop_duplicates(subset=…)` après normalisation ; `duplicated()` pour compter.
- `pd.to_datetime(..., format=…, errors="coerce")` par format, combinés avec `fillna`.
- `pd.to_numeric(..., errors="coerce")` pour des nombres stockés en texte.
- `pd.json_normalize` aplatit un JSON imbriqué ; on vérifie toujours le résultat (`info()`, `isna().sum()`).
