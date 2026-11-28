---
id: sort-values
titre: sort_values
categorie: transformer
ordre: 32
resume: Trier les lignes selon une ou plusieurs colonnes.
lecon: trier-calculer
voir: nlargest, rank
motscles: trier, tri, ordre, order by, croissant, decroissant
---
## Syntaxe

```syntaxe
df.sort_values("col", ascending=False)
df.sort_values(["a", "b"], ascending=[True, False])
df.sort_index()
```

## Exemples

```python
clients = pd.read_csv("data/clients.csv")
clients.sort_values(["ville", "nom"], ascending=[True, True])[["ville", "nom", "prenom"]].head()
```

## Pièges

- `sort_values` renvoie un nouveau DataFrame : `df.sort_values("prix")` seul ne change pas `df`.
- Les valeurs manquantes sont placées à la fin (`na_position="first"` pour les mettre au début).

## En SQL

`ORDER BY ville, nom DESC`.
