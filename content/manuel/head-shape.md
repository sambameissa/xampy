---
id: head-shape
titre: head, tail, shape, columns
categorie: explorer
ordre: 18
resume: Voir le début d'un tableau, sa taille et ses colonnes.
lecon: lire-explorer
voir: info-dtypes, describe
motscles: apercu, debut, fin, taille, nombre de lignes, colonnes, head, tail, shape
---
## Syntaxe

```syntaxe
df.head(n=5)    df.tail(n=5)    df.sample(n, random_state=0)
df.shape        # (lignes, colonnes) — un attribut, sans parenthèses
df.columns      len(df)
```

## Exemples

```python
commandes = pd.read_csv("data/commandes.csv")
print(commandes.shape, len(commandes), list(commandes.columns))
commandes.tail(3)
```

## Pièges

- `df.shape()` provoque une erreur : `shape` n'est pas une méthode.
- `head()` montre un aperçu, pas un échantillon représentatif : `sample()` tire au hasard.

## En SQL

`SELECT * FROM t LIMIT 5`, `SELECT COUNT(*) FROM t`.
