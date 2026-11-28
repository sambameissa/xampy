---
id: value-counts
titre: value_counts
categorie: explorer
ordre: 21
resume: Compter les occurrences de chaque valeur d'une colonne.
lecon: agreger
voir: groupby, unique
motscles: compter, frequence, occurrences, repartition, effectif, value_counts
---
## Syntaxe

```syntaxe
serie.value_counts(normalize=False, dropna=True, ascending=False)
df.value_counts(["a", "b"])
```

## Exemples

```python
commandes = pd.read_csv("data/commandes.csv")
commandes["statut"].value_counts()
```

En proportion :

```python
paiements = pd.read_csv("data/paiements.csv")
paiements["moyen"].value_counts(normalize=True).round(3)
```

## Pièges

- Les valeurs manquantes ne sont pas comptées : `dropna=False` pour les voir.
- Le résultat a les valeurs en **index** ; `.reset_index()` pour un tableau à deux colonnes.

## En SQL

`SELECT statut, COUNT(*) FROM commandes GROUP BY statut ORDER BY 2 DESC`.
