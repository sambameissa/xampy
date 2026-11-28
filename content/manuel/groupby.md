---
id: groupby
titre: groupby
categorie: agreger
ordre: 42
resume: Découper le tableau en groupes et calculer un agrégat par groupe.
lecon: agreger
voir: agg, value-counts, pivot-table
motscles: group by, grouper, agreger, somme, moyenne, par, having
---
## Syntaxe

```syntaxe
df.groupby("cle")["col"].sum()          # .mean() .count() .size() .min() .max() .nunique()
df.groupby(["a", "b"], as_index=False)["col"].sum()
df.groupby("cle").size()                # nombre de lignes par groupe
```

## Exemples

```python
paiements = pd.read_csv("data/paiements.csv")
paiements.groupby("moyen", as_index=False)["montant"].sum().sort_values("montant", ascending=False)
```

Filtrer après agrégation (le `HAVING`) :

```python
commandes = pd.read_csv("data/commandes.csv")
par_client = commandes.groupby("client_id").size()
par_client[par_client >= 8]
```

## Pièges

- Sans `as_index=False` (ou `reset_index()`), les clés sont dans l'index.
- `count()` ignore les valeurs manquantes ; `size()` compte toutes les lignes.
- Les lignes dont la clé est manquante sont écartées par défaut (`dropna=False` pour les garder).

## En SQL

`SELECT moyen, SUM(montant) FROM paiements GROUP BY moyen HAVING …`.
