---
id: describe
titre: describe
categorie: explorer
ordre: 20
resume: Statistiques rapides : moyenne, écart-type, quartiles, extrêmes.
lecon: lire-explorer
voir: value-counts, groupby
motscles: statistiques, moyenne, mediane, quartile, ecart-type, resume
---
## Syntaxe

```syntaxe
df.describe()                      # colonnes numériques
df.describe(include="all")         # toutes les colonnes
serie.describe()
df["col"].mean() .median() .std() .min() .max() .quantile(0.9)
```

## Exemples

```python
produits = pd.read_csv("data/produits.csv")
produits[["prix", "cout"]].describe().round(0)
```

```python
paiements = pd.read_csv("data/paiements.csv")
print(paiements["montant"].median(), paiements["montant"].quantile(0.9))
paiements["moyen"].describe()
```

## Pièges

- `describe()` ignore les colonnes de texte par défaut.
- Une moyenne seule cache les extrêmes : regarde aussi `min`, `max` et la médiane (ici, des montants négatifs signalent des remboursements).
