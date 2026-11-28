---
id: set-index
titre: set_index et reset_index
categorie: selectionner
ordre: 26
resume: Utiliser une colonne comme index, ou remettre l'index en colonne.
lecon: selectionner
voir: loc, groupby
motscles: index, set_index, reset_index, cle, renumeroter
---
## Syntaxe

```syntaxe
df.set_index("col")
df.reset_index()              # index -> colonne
df.reset_index(drop=True)     # repart de 0, 1, 2… sans garder l'ancien
```

## Exemples

```python
produits = pd.read_csv("data/produits.csv").set_index("id")
produits.loc[3, "nom"]
```

Après un `groupby`, les clés sont en index :

```python
paiements = pd.read_csv("data/paiements.csv")
paiements.groupby("moyen")["montant"].sum().reset_index()
```

## Pièges

- Après un filtre, l'index garde des trous (0, 4, 7…) : `reset_index(drop=True)` le renumérote.
