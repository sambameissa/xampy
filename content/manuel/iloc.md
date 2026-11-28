---
id: iloc
titre: iloc
categorie: selectionner
ordre: 25
resume: Sélectionner par positions : df.iloc[lignes, colonnes].
lecon: selectionner
voir: loc, head-shape
motscles: iloc, position, ligne, indice, premiere ligne
---
## Syntaxe

```syntaxe
df.iloc[0]          # première ligne
df.iloc[-1]         # dernière
df.iloc[:3, :2]     # 3 premières lignes, 2 premières colonnes (fin exclue)
df.iloc[[0, 5], [1]]
```

## Exemples

```python
produits = pd.read_csv("data/produits.csv")
print(produits.iloc[0]["nom"], produits.iloc[-1]["nom"])
produits.iloc[:3, :3]
```

## Pièges

- Après un tri ou un filtre, la position 0 n'est plus l'étiquette 0 : `iloc[0]` et `loc[0]` diffèrent.
- `iloc` n'accepte pas de condition ni de nom de colonne.
