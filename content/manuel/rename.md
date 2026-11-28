---
id: rename
titre: rename
categorie: transformer
ordre: 39
resume: Renommer des colonnes (ou des étiquettes d'index).
lecon: joindre
voir: drop, merge
motscles: renommer, rename, alias, nom de colonne, as
---
## Syntaxe

```syntaxe
df.rename(columns={"ancien": "nouveau", ...})
df.columns = [...]                              # tout renommer
df.columns.str.lower().str.replace(" ", "_")    # normaliser
```

## Exemples

```python
stocks = pd.read_csv("data/stocks_fr.csv", sep=";", decimal=",")
stocks.columns = (stocks.columns.str.lower()
                  .str.replace(" ", "_")
                  .str.normalize("NFKD").str.encode("ascii", "ignore").str.decode("ascii"))
list(stocks.columns)
```

```python
clients = pd.read_csv("data/clients.csv")
clients.rename(columns={"id": "client_id"}).columns[:3].tolist()
```

## Pièges

- `rename` renvoie une copie : réaffecte le résultat.
- Une clé absente du dictionnaire est ignorée sans erreur : vérifie le résultat.

## En SQL

`SELECT id AS client_id`.
