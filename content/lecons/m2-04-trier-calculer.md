---
id: m2-04
slug: trier-calculer
titre: Trier et créer des colonnes
module: 2
ordre: 4
minutes: 15
resume: sort_values, nlargest, colonnes calculées, assign, conditions vectorisées avec np.where — et pourquoi éviter les boucles sur les lignes.
avant: filtrer
---
# Pourquoi

Une fois les bonnes lignes choisies, on les ordonne et on les enrichit : une marge, un montant de ligne, une tranche de prix. pandas calcule une colonne entière d'un coup, ce qui est plus court à écrire et des centaines de fois plus rapide qu'une boucle.

# Comment ça marche

## Trier

```python
produits = pd.read_csv("data/produits.csv")
produits.sort_values("prix", ascending=False)[["nom", "prix"]].head()
```

Plusieurs critères, chacun avec son sens :

```python
clients = pd.read_csv("data/clients.csv")
clients.sort_values(["ville", "nom"], ascending=[True, True])[["ville", "nom", "prenom"]].head(8)
```

`nlargest` et `nsmallest` donnent directement le « top n » :

```python
produits = pd.read_csv("data/produits.csv")
produits.nlargest(3, "prix")[["nom", "prix"]]
```

## Créer des colonnes

Un calcul sur des colonnes s'applique à **toutes les lignes d'un coup** (calcul « vectorisé ») :

```python
lignes = pd.read_csv("data/lignes_commande.csv")
lignes["montant"] = lignes["quantite"] * lignes["prix_unitaire"]
lignes.head()
```

`assign` fait la même chose sans modifier le DataFrame d'origine, et s'enchaîne bien :

```python
produits = pd.read_csv("data/produits.csv")
(produits
 .assign(marge=lambda d: d["prix"] - d["cout"],
         taux_marge=lambda d: (d["marge"] / d["prix"] * 100).round(1))
 .sort_values("taux_marge", ascending=False)
 [["nom", "prix", "marge", "taux_marge"]]
 .head())
```

## Une colonne selon une condition

```python
import numpy as np

produits = pd.read_csv("data/produits.csv")
produits["gamme"] = np.where(produits["prix"] >= 5000, "haut", "standard")
produits["gamme"].value_counts()
```

Pour plusieurs tranches, `pd.cut` :

```python
produits = pd.read_csv("data/produits.csv")
produits["tranche"] = pd.cut(produits["prix"], bins=[0, 2000, 5000, 10000], labels=["petit", "moyen", "élevé"])
produits["tranche"].value_counts()
```

## Pièges

- `sort_values` renvoie un nouveau DataFrame : `df.sort_values("prix")` seul ne change pas `df`. Écris `df = df.sort_values("prix")`.
- Évite `for i, ligne in df.iterrows()` pour calculer : c'est des centaines de fois plus lent qu'une opération sur les colonnes.
- `apply(fonction, axis=1)` est pratique mais lent ; réserve-le aux cas qu'aucune opération vectorisée ne couvre.

# Exemple guidé

Le top 5 des produits par taux de marge, avec une gamme « haut » ou « standard ».

```python
import numpy as np

produits = pd.read_csv("data/produits.csv")
produits["marge"] = produits["prix"] - produits["cout"]
produits["taux_marge"] = (produits["marge"] / produits["prix"] * 100).round(1)
produits["gamme"] = np.where(produits["prix"] >= 5000, "haut", "standard")
produits.nlargest(5, "taux_marge")[["nom", "prix", "taux_marge", "gamme"]]
```

Chaque nouvelle colonne s'appuie sur les précédentes ; `nlargest` combine le tri et la limite.

# À retenir

- `sort_values("col", ascending=False)` ; plusieurs critères avec des listes.
- `nlargest(n, "col")` / `nsmallest` pour un « top n ».
- `df["nouvelle"] = calcul sur des colonnes` : calcul vectorisé sur toutes les lignes.
- `assign(...)` crée des colonnes sans modifier l'original et s'enchaîne bien.
- `np.where(condition, a, b)` et `pd.cut` pour des colonnes conditionnelles.
