---
id: astype
titre: astype
categorie: transformer
ordre: 41
resume: Changer le type d'une colonne.
lecon: nettoyer
voir: to-numeric, info-dtypes, types
motscles: type, convertir, cast, astype, int, float, str, category
---
## Syntaxe

```syntaxe
df["col"].astype(int)    .astype(float)    .astype(str)
.astype("category")      .astype("Int64")   # entier qui accepte les manquants
```

## Exemples

```python
produits = pd.read_csv("data/produits.csv")
produits["actif"] = produits["actif"].astype(bool)
produits["categorie_id"] = produits["categorie_id"].astype(str)
produits.dtypes
```

## Pièges

- `astype(int)` échoue s'il y a des `NaN` : utilise `"Int64"` (avec majuscule) ou traite les manquants d'abord.
- `astype(float)` échoue sur `"7 115"` ou `"N/A"` : `pd.to_numeric(..., errors="coerce")` est plus tolérant.

## En SQL

`CAST(col AS INTEGER)`.
