---
id: drop
titre: drop
categorie: transformer
ordre: 40
resume: Supprimer des colonnes ou des lignes.
lecon: selectionner
voir: colonnes, isna-fillna
motscles: supprimer, enlever, retirer, colonne, ligne, drop
---
## Syntaxe

```syntaxe
df.drop(columns=["a", "b"])
df.drop(index=[0, 1])
df.drop(columns=["a"], errors="ignore")
```

## Exemples

```python
clients = pd.read_csv("data/clients.csv")
clients.drop(columns=["email", "date_inscription"]).head(3)
```

## Pièges

- `drop("col")` sans `columns=` cherche une **ligne** nommée « col » : erreur.

```python
clients = pd.read_csv("data/clients.csv")
clients.drop("email")  # erreur attendue
```
