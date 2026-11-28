---
id: isna-fillna
titre: isna, fillna, dropna
categorie: nettoyer
ordre: 49
resume: Repérer, remplacer ou supprimer les valeurs manquantes.
lecon: nettoyer
voir: read-csv, duplicates, to-numeric
motscles: manquant, null, nan, vide, fillna, dropna, isna, na_values, coalesce
---
## Syntaxe

```syntaxe
df.isna().sum()                  # manquants par colonne
df["col"].fillna(valeur)
df["col"].ffill()                # valeur précédente
df.dropna(subset=["col"])
pd.read_csv(..., na_values=["N/A", "inconnu"])
```

## Exemples

```python
bruts = pd.read_csv("data/clients_bruts.csv", na_values=["N/A", "inconnu"])
print(bruts.isna().sum())
bruts["ville"].fillna("Non renseignée").value_counts().head(3)
```

```python
clients = pd.read_csv("data/clients.csv")
print(len(clients), len(clients.dropna(subset=["ville"])))
```

## Pièges

- `df[df["col"] == None]` ne trouve rien : utilise `isna()`.
- « N/A », « - » ou « inconnu » ne sont pas des manquants pour pandas tant que tu ne les déclares pas.
- Remplacer par 0 change les moyennes : choisis la valeur de remplacement avec le métier.

## En SQL

`IS NULL`, `COALESCE(ville, 'Non renseignée')`.
