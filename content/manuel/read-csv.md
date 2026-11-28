---
id: read-csv
titre: pd.read_csv
categorie: lire
ordre: 15
resume: Charger un fichier CSV dans un DataFrame, avec les bons séparateurs, types et valeurs manquantes.
lecon: lire-explorer
voir: to-csv, info-dtypes, to-datetime
motscles: lire, charger, csv, import, separateur, sep, decimal, encoding
---
## Syntaxe

```syntaxe
pd.read_csv(chemin,
            sep=",",                  # ";" pour un export français
            decimal=".",              # "," pour une virgule décimale
            encoding="utf-8",
            usecols=[...],            # colonnes à garder
            dtype={"col": str},       # forcer un type
            parse_dates=[...],        # colonnes de dates
            na_values=["N/A", ...])   # valeurs à traiter comme manquantes
```

## Exemples

```python
clients = pd.read_csv("data/clients.csv", usecols=["id", "prenom", "ville"])
clients.head(3)
```

```python
stocks = pd.read_csv("data/stocks_fr.csv", sep=";", decimal=",", parse_dates=["Dernier inventaire"], dayfirst=True)
stocks.dtypes
```

## Pièges

- Mauvais séparateur : tout arrive dans une seule colonne. Regarde `df.shape` juste après la lecture.
- Un identifiant comme `"00123"` perd ses zéros s'il est lu en nombre : `dtype={"code": str}`.

```python
pd.read_csv("data/stocks_fr.csv").shape
```

## En SQL

Pas d'équivalent : en SQL la table existe déjà ; c'est l'étape d'**ingestion** d'un pipeline.
