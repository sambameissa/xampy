---
id: unique
titre: unique et nunique
categorie: explorer
ordre: 22
resume: Lister ou compter les valeurs distinctes.
lecon: lire-explorer
voir: value-counts, duplicates
motscles: distinct, valeurs distinctes, unique, nunique, compter
---
## Syntaxe

```syntaxe
serie.unique()       # tableau des valeurs distinctes
serie.nunique()      # leur nombre (sans les manquants)
df.nunique()
```

## Exemples

```python
clients = pd.read_csv("data/clients.csv")
print(clients["ville"].nunique())
sorted(clients["ville"].dropna().unique())
```

## Pièges

- `nunique()` ignore les `NaN`, `unique()` les inclut.

## En SQL

`SELECT DISTINCT ville`, `COUNT(DISTINCT ville)`.
