---
id: merge
titre: merge
categorie: joindre
ordre: 45
resume: Associer deux tables sur une clé commune (le JOIN de pandas).
lecon: joindre
voir: concat, isin, rename
motscles: jointure, join, merge, left join, inner join, cle, associer, relier
---
## Syntaxe

```syntaxe
a.merge(b, on="cle", how="inner")          # "left", "right", "outer"
a.merge(b, left_on="x", right_on="y")
a.merge(b, on="cle", suffixes=("", "_b"), indicator=True, validate="many_to_one")
```

## Exemples

```python
commandes = pd.read_csv("data/commandes.csv")
clients = pd.read_csv("data/clients.csv")[["id", "ville"]].rename(columns={"id": "client_id"})
commandes.merge(clients, on="client_id", how="left").head(3)
```

Les lignes sans correspondance (l'anti-jointure) :

```python
clients = pd.read_csv("data/clients.csv")
commandes = pd.read_csv("data/commandes.csv")
m = clients.merge(commandes[["client_id"]].drop_duplicates(), left_on="id", right_on="client_id", how="left", indicator=True)
len(m[m["_merge"] == "left_only"])
```

## Pièges

- Une clé en double à droite **multiplie** les lignes de gauche ; `validate="many_to_one"` fait échouer la jointure dans ce cas.
- Des clés de types différents (texte contre nombre) ne correspondent jamais.
- Compare toujours `len()` avant et après une jointure.

## En SQL

`FROM commandes LEFT JOIN clients ON clients.id = commandes.client_id`.
