---
id: duplicates
titre: duplicated et drop_duplicates
categorie: nettoyer
ordre: 50
resume: Repérer et supprimer les doublons, entiers ou sur une clé.
lecon: nettoyer
voir: unique, str-accessor
motscles: doublon, duplique, dedoublonner, distinct, drop_duplicates, duplicated
---
## Syntaxe

```syntaxe
df.duplicated().sum()                         # lignes strictement identiques
df.duplicated(subset=["cle"], keep=False)     # toutes les lignes d'une clé en double
df.drop_duplicates(subset=["cle"], keep="first")
```

## Exemples

```python
bruts = pd.read_csv("data/clients_bruts.csv")
print(bruts.duplicated().sum(), "lignes identiques,", bruts["id"].duplicated().sum(), "id en double")
bruts[bruts["id"].duplicated(keep=False)].sort_values("id")[["id", "prenom", "nom"]].head(6)
```

Normaliser avant de dédoublonner :

```python
bruts = pd.read_csv("data/clients_bruts.csv")
cle = bruts["email"].str.strip().str.lower()
len(bruts), len(bruts[~cle.duplicated()])
```

## Pièges

- « DIOP » et « Diop » ne sont pas des doublons tant que le texte n'est pas normalisé.
- `keep="last"` garde la dernière occurrence, utile quand les lignes récentes sont à la fin.

## En SQL

`SELECT DISTINCT`, ou `ROW_NUMBER() OVER (PARTITION BY cle) = 1`.
