---
id: colonnes
titre: Sélectionner des colonnes
categorie: selectionner
ordre: 23
resume: df['col'] pour une Series, df[['a', 'b']] pour un DataFrame.
lecon: selectionner
voir: loc, drop, rename
motscles: colonne, selectionner, select, crochets, series, projection
---
## Syntaxe

```syntaxe
df["col"]              # une colonne : Series
df[["col1", "col2"]]   # plusieurs : DataFrame (doubles crochets)
df.filter(like="date")
```

## Exemples

```python
produits = pd.read_csv("data/produits.csv")
print(type(produits["prix"]).__name__, type(produits[["prix"]]).__name__)
produits[["nom", "prix"]].head(3)
```

## Pièges

- `df["nom", "prix"]` (sans liste) provoque une `KeyError`.

```python
produits = pd.read_csv("data/produits.csv")
produits["nom", "prix"]  # erreur attendue
```

- `df.nom` marche en lecture mais pas pour un nom avec espace, ni pour créer une colonne.

## En SQL

`SELECT nom, prix FROM produits`.
