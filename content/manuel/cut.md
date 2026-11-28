---
id: cut
titre: pd.cut
categorie: transformer
ordre: 37
resume: Ranger des valeurs numériques dans des tranches.
lecon: trier-calculer
voir: np-where, value-counts
motscles: tranche, intervalle, classe, bins, cut, qcut, quartile
---
## Syntaxe

```syntaxe
pd.cut(serie, bins=[0, 10, 20, 50], labels=["a", "b", "c"], right=True)
pd.qcut(serie, q=4)          # quartiles : tranches d'effectifs égaux
```

## Exemples

```python
produits = pd.read_csv("data/produits.csv")
produits["tranche"] = pd.cut(produits["prix"], bins=[0, 2000, 5000, 10000], labels=["petit", "moyen", "élevé"])
produits["tranche"].value_counts().sort_index()
```

## Pièges

- Par défaut l'intervalle est ouvert à gauche, fermé à droite : `(2000, 5000]`. Une valeur égale à la première borne (0) tombe hors des tranches → `NaN`.
