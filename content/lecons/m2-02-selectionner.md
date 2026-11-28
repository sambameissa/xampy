---
id: m2-02
slug: selectionner
titre: Sélectionner des colonnes et des lignes
module: 2
ordre: 2
minutes: 15
resume: df['col'], df[['a', 'b']], loc et iloc — savoir extraire exactement la partie du tableau dont on a besoin.
avant: lire-explorer
---
# Pourquoi

Un fichier réel a souvent bien plus de colonnes et de lignes qu'il n'en faut pour une question donnée. Extraire précisément la bonne partie, une colonne, quelques lignes, une cellule, est le geste le plus fréquent en pandas, et la source de beaucoup d'erreurs de crochets.

# Comment ça marche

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

# Exemple guidé

On veut le nom et le prix des produits de la catégorie 11, puis le plus cher d'entre eux.

```python
produits = pd.read_csv("data/produits.csv")
cat11 = produits.loc[produits["categorie_id"] == 11, ["nom", "prix"]]
print(cat11)
cat11.loc[cat11["prix"].idxmax(), "nom"]
```

`loc` fait les deux sélections d'un coup : une condition pour les lignes, une liste pour les colonnes. `idxmax` donne l'étiquette de la ligne du maximum, qu'on relit avec `loc`.

# À retenir

- `df["col"]` donne une Series ; `df[["a", "b"]]` (doubles crochets) un DataFrame.
- `loc[lignes, colonnes]` par étiquettes et conditions ; `iloc[lignes, colonnes]` par positions.
- `set_index("id")` permet de retrouver une ligne par sa clé : `df.loc[3]`.
- `idxmax()` / `idxmin()` : l'étiquette de la ligne du maximum / minimum.
