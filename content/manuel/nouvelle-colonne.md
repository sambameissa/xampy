---
id: nouvelle-colonne
titre: Créer une colonne et assign
categorie: transformer
ordre: 35
resume: Calculer une colonne à partir des autres, sur toutes les lignes d'un coup.
lecon: trier-calculer
voir: np-where, apply-map, lambda
motscles: colonne calculee, assign, calcul, vectorise, ajouter une colonne
---
## Syntaxe

```syntaxe
df["nouvelle"] = df["a"] * df["b"]
df.assign(nouvelle=lambda d: d["a"] * d["b"], autre=...)
```

## Exemples

```python
lignes = pd.read_csv("data/lignes_commande.csv")
lignes["montant"] = lignes["quantite"] * lignes["prix_unitaire"]
lignes.head(3)
```

`assign` renvoie une copie et s'enchaîne :

```python
produits = pd.read_csv("data/produits.csv")
(produits
 .assign(marge=lambda d: d["prix"] - d["cout"],
         taux=lambda d: (d["marge"] / d["prix"] * 100).round(1))
 .nlargest(3, "taux")[["nom", "marge", "taux"]])
```

## Pièges

- Évite les boucles `for i, ligne in df.iterrows()` pour calculer : le calcul sur les colonnes est bien plus rapide.
- Dans `assign`, `lambda d:` donne accès aux colonnes créées juste avant dans le même appel.
