---
id: lambda
titre: lambda
categorie: python-bases
ordre: 9
resume: Une petite fonction anonyme, passée en argument à sorted, map ou pandas.
lecon: fonctions
voir: fonctions, nouvelle-colonne, apply-map
motscles: lambda, fonction anonyme, key, sorted
---
## Syntaxe

```syntaxe
lambda parametres: expression
```

## Exemples

```python
produits = [("riz", 7115), ("huile", 1440), ("sucre", 4005)]
sorted(produits, key=lambda p: p[1], reverse=True)
```

Avec pandas, dans `assign` ou `apply` :

```python
produits = pd.read_csv("data/produits.csv")
produits.assign(marge=lambda d: d["prix"] - d["cout"])[["nom", "marge"]].head(3)
```

## Pièges

- Une lambda ne contient qu'une expression, pas d'instructions (`if` en bloc, boucle) : au-delà, écris une fonction avec `def`.
