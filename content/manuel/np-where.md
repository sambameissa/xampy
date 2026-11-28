---
id: np-where
titre: np.where et select
categorie: transformer
ordre: 36
resume: Une colonne dont la valeur dépend d'une condition (le CASE WHEN de pandas).
lecon: trier-calculer
voir: cut, nouvelle-colonne, conditions
motscles: case when, condition, si alors, where, select, categorie
---
## Syntaxe

```syntaxe
np.where(condition, valeur_si_vrai, valeur_si_faux)
np.select([cond1, cond2], [val1, val2], default=autre)
```

## Exemples

```python
produits = pd.read_csv("data/produits.csv")
produits["gamme"] = np.where(produits["prix"] >= 5000, "haut", "standard")
produits["gamme"].value_counts()
```

Plusieurs cas :

```python
paiements = pd.read_csv("data/paiements.csv")
conditions = [paiements["montant"] < 0, paiements["montant"] >= 50000]
paiements["type"] = np.select(conditions, ["remboursement", "gros paiement"], default="normal")
paiements["type"].value_counts()
```

## Pièges

- `np.select` évalue les conditions dans l'ordre : la première vraie l'emporte.

## En SQL

`CASE WHEN prix >= 5000 THEN 'haut' ELSE 'standard' END`.
