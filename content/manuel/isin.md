---
id: isin
titre: isin
categorie: filtrer
ordre: 28
resume: Garder les lignes dont la valeur appartient à une liste.
lecon: filtrer
voir: masques, merge
motscles: in, isin, liste de valeurs, appartient, parmi
---
## Syntaxe

```syntaxe
df[df["col"].isin([v1, v2, ...])]
df[~df["col"].isin([...])]        # hors de la liste
```

## Exemples

```python
clients = pd.read_csv("data/clients.csv")
clients[clients["ville"].isin(["Thiès", "Mbour"])][["prenom", "nom", "ville"]].head()
```

Garder les commandes de clients d'une autre table (semi-jointure) :

```python
commandes = pd.read_csv("data/commandes.csv")
clients = pd.read_csv("data/clients.csv")
ids = clients.loc[clients["ville"] == "Dakar", "id"]
len(commandes[commandes["client_id"].isin(ids)])
```

## Pièges

- `isin` attend une liste (ou une Series), même pour une seule valeur : `isin(["Dakar"])`.

## En SQL

`WHERE ville IN ('Thiès', 'Mbour')`, `WHERE client_id IN (SELECT id …)`.
