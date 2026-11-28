---
id: masques
titre: Filtrer avec un masque
categorie: filtrer
ordre: 27
resume: Garder les lignes où une condition est vraie ; combiner avec & | ~.
lecon: filtrer
voir: isin, between, query, loc
motscles: filtrer, where, condition, masque, booleen, et, ou, non
---
## Syntaxe

```syntaxe
df[df["col"] > valeur]
df[(cond1) & (cond2)]     # et
df[(cond1) | (cond2)]     # ou
df[~(cond)]               # non
```

## Exemples

```python
paiements = pd.read_csv("data/paiements.csv")
paiements[(paiements["moyen"] == "Wave") & (paiements["montant"] > 50000)].head()
```

```python
commandes = pd.read_csv("data/commandes.csv")
masque = commandes["statut"] != "payee"
print(masque.sum(), "commandes non payées")
commandes[masque].head(3)
```

## Pièges

- `and` / `or` provoquent « The truth value of a Series is ambiguous ».

```python
paiements = pd.read_csv("data/paiements.csv")
paiements[paiements["montant"] > 0 and paiements["moyen"] == "Wave"]  # erreur attendue
```

- Les parenthèses sont obligatoires autour de chaque condition.
- `masque.sum()` compte les lignes qui passent le filtre.

## En SQL

`WHERE moyen = 'Wave' AND montant > 50000`.
