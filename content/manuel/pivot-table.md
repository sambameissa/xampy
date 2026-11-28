---
id: pivot-table
titre: pivot_table et crosstab
categorie: agreger
ordre: 44
resume: Tableau croisé : une dimension en lignes, une autre en colonnes.
lecon: agreger
voir: groupby, agg
motscles: tableau croise, pivot, crosstab, melt, dynamique, matrice
---
## Syntaxe

```syntaxe
pd.pivot_table(df, index="a", columns="b", values="c", aggfunc="sum", fill_value=0, margins=False)
pd.crosstab(df["a"], df["b"])        # comptage
df.melt(id_vars=[...], var_name=..., value_name=...)   # l'inverse : colonnes -> lignes
```

## Exemples

```python
commandes = pd.read_csv("data/commandes.csv")
commandes["annee"] = commandes["date_commande"].str[:4]
pd.crosstab(commandes["annee"], commandes["statut"])
```

```python
paiements = pd.read_csv("data/paiements.csv", parse_dates=["date_paiement"])
paiements["trimestre"] = paiements["date_paiement"].dt.quarter
pd.pivot_table(paiements, index="moyen", columns="trimestre", values="montant", aggfunc="sum", fill_value=0)
```

## Pièges

- `values` non précisé : pandas agrège toutes les colonnes numériques.
- Le résultat a un index et des noms de colonnes : `reset_index()` pour revenir à un tableau plat.
