---
id: info-dtypes
titre: info et dtypes
categorie: explorer
ordre: 19
resume: Connaître le type de chaque colonne et le nombre de valeurs renseignées.
lecon: lire-explorer
voir: astype, isna-fillna, head-shape
motscles: types, dtype, info, colonnes, valeurs manquantes, non null
---
## Syntaxe

```syntaxe
df.info()
df.dtypes
df.isna().sum()
df.memory_usage(deep=True)
```

## Exemples

```python
clients = pd.read_csv("data/clients.csv")
clients.info()
```

```python
bruts = pd.read_csv("data/clients_bruts.csv")
bruts.dtypes
```

## Pièges

- Une colonne numérique lue en `object` ou `str` cache des valeurs non numériques (« N/A », espaces, virgules).
- Une colonne d'entiers avec des manquants devient `float64` (`NaN` est un décimal).
