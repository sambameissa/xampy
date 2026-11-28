---
id: loc
titre: loc
categorie: selectionner
ordre: 24
resume: Sélectionner par étiquettes et par conditions : df.loc[lignes, colonnes].
lecon: selectionner
voir: iloc, masques, set-index
motscles: loc, etiquette, selection, ligne, colonne, modifier, condition
---
## Syntaxe

```syntaxe
df.loc[etiquette]
df.loc[condition, ["col1", "col2"]]
df.loc[debut:fin, "col"]          # borne de fin incluse
df.loc[condition, "col"] = valeur  # modifier une partie
```

## Exemples

```python
produits = pd.read_csv("data/produits.csv")
produits.loc[produits["prix"] > 9000, ["nom", "prix"]]
```

Modifier seulement certaines lignes :

```python
produits = pd.read_csv("data/produits.csv")
produits.loc[produits["actif"] == 0, "prix"] = 0
produits.loc[produits["actif"] == 0, ["nom", "prix"]]
```

## Pièges

- `df[cond]["col"] = x` ne modifie pas `df` de façon fiable : écris `df.loc[cond, "col"] = x`.
- Avec `loc`, la borne de fin d'une tranche est **incluse**.
