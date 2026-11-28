---
id: str-accessor
titre: Le texte en colonne : .str
categorie: filtrer
ordre: 31
resume: Appliquer les méthodes de texte à toute une colonne : contains, strip, lower, split, replace.
lecon: nettoyer
voir: methodes-texte, masques
motscles: texte, contains, like, str, strip, lower, upper, split, replace, regex
---
## Syntaxe

```syntaxe
df["col"].str.contains("motif", case=False, na=False)
.str.strip()  .str.lower()  .str.upper()  .str.title()
.str.replace("a", "b")   .str.split(" ")   .str[:4]   .str.len()
.str.startswith("x")
```

## Exemples

```python
produits = pd.read_csv("data/produits.csv")
produits[produits["nom"].str.contains("1l|1kg", case=False)][["nom", "prix"]]
```

```python
clients = pd.read_csv("data/clients.csv")
clients["domaine"] = clients["email"].str.split("@").str[1]
clients["domaine"].value_counts()
```

## Pièges

- `.str` ne marche que sur une colonne de texte ; sur des nombres : « Can only use .str accessor with string values ».
- `contains` interprète le motif comme une expression régulière : `regex=False` pour chercher un point ou une parenthèse tels quels.
- `na=False` évite des `NaN` dans le masque quand la colonne a des manquants.

## En SQL

`LIKE '%kg%'`, `TRIM`, `LOWER`, `SUBSTR`.
