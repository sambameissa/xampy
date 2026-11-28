---
id: nlargest
titre: nlargest et nsmallest
categorie: transformer
ordre: 33
resume: Le « top n » d'une colonne, en une instruction.
lecon: trier-calculer
voir: sort-values, rank
motscles: top, meilleurs, plus grands, plus petits, limit, classement
---
## Syntaxe

```syntaxe
df.nlargest(n, "col")
df.nsmallest(n, "col")
serie.nlargest(n)
```

## Exemples

```python
produits = pd.read_csv("data/produits.csv")
produits.nlargest(3, "prix")[["nom", "prix"]]
```

Top 3 par groupe :

```python
paiements = pd.read_csv("data/paiements.csv")
paiements.sort_values("montant", ascending=False).groupby("moyen").head(1)[["moyen", "montant"]]
```

## Pièges

- En cas d'égalité, `keep="all"` garde toutes les lignes ex æquo.

## En SQL

`ORDER BY prix DESC LIMIT 3`.
