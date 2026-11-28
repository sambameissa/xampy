---
id: m2-02
slug: selectionner
titre: Sélectionner des colonnes et des lignes
module: 2
ordre: 2
minutes: 15
resume: df['col'], df[['a', 'b']], loc et iloc — savoir extraire exactement la partie du tableau dont on a besoin.
---
## Des colonnes

Une colonne seule, entre crochets, donne une **Series** (une colonne avec son index) :

```python
produits = pd.read_csv("data/produits.csv")
produits["prix"].head()
```

Plusieurs colonnes : une **liste** de noms, d'où les doubles crochets. Le résultat est un DataFrame.

```python
produits = pd.read_csv("data/produits.csv")
produits[["nom", "prix"]].head()
```

## Des lignes et des colonnes : loc et iloc

- `loc[lignes, colonnes]` sélectionne par **étiquettes** (valeurs d'index, noms de colonnes) ;
- `iloc[lignes, colonnes]` sélectionne par **positions** (0, 1, 2…).

```python
produits = pd.read_csv("data/produits.csv")
print(produits.iloc[0])                 # première ligne (une Series)
produits.iloc[:3, :2]                   # 3 premières lignes, 2 premières colonnes
```

```python
produits = pd.read_csv("data/produits.csv")
produits.loc[produits["prix"] > 9000, ["nom", "prix"]]
```

Avec `loc`, une condition sélectionne des lignes et une liste choisit les colonnes, en une seule écriture.

## Un index qui a du sens

Par défaut l'index est 0, 1, 2… On peut utiliser une colonne comme index pour retrouver une ligne par sa clé :

```python
produits = pd.read_csv("data/produits.csv").set_index("id")
produits.loc[3, "nom"]
```

## Une valeur unique

```python
produits = pd.read_csv("data/produits.csv")
print(produits["prix"].max())
print(produits.loc[produits["prix"].idxmax(), "nom"])
```

`idxmax()` donne l'étiquette de la ligne où se trouve le maximum.

## Pièges

- `df["nom", "prix"]` (sans liste) cherche une colonne nommée `("nom", "prix")` : erreur. Il faut `df[["nom", "prix"]]`.
- `iloc` exclut la borne de fin (`iloc[0:3]` = 3 lignes) ; `loc` l'inclut (`loc[0:3]` = 4 lignes si l'index est 0, 1, 2, 3).
- `df.nom` marche aussi, mais pas pour un nom avec espace ou accent, ni pour créer une colonne : préfère `df["nom"]`.
