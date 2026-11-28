---
id: agg
titre: agg
categorie: agreger
ordre: 43
resume: Plusieurs agrégats nommés d'un coup.
lecon: agreger
voir: groupby, describe
motscles: agregation, agg, plusieurs agregats, nommer, somme, moyenne
---
## Syntaxe

```syntaxe
df.groupby("cle").agg(nom=("colonne", "fonction"), ...)
df.agg({"col1": "sum", "col2": ["min", "max"]})
```

Fonctions : `"sum"`, `"mean"`, `"median"`, `"min"`, `"max"`, `"count"`, `"size"`, `"nunique"`, `"first"`, `"last"`, ou une fonction Python.

## Exemples

```python
paiements = pd.read_csv("data/paiements.csv")
(paiements.groupby("moyen", as_index=False)
 .agg(nb=("id", "count"), total=("montant", "sum"), moyen_paiement=("montant", "mean"))
 .round(0))
```

```python
commandes = pd.read_csv("data/commandes.csv")
commandes.groupby("client_id").agg(nb=("id", "size"), premiere=("date_commande", "min"), derniere=("date_commande", "max")).head()
```

## Pièges

- La forme `nom=("colonne", "fonction")` donne des colonnes à un seul niveau, faciles à utiliser ensuite ; `agg({"col": ["min", "max"]})` crée des colonnes à deux niveaux.
