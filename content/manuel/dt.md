---
id: dt
titre: L'accesseur .dt
categorie: dates
ordre: 48
resume: Extraire l'année, le mois, le jour de la semaine ; regrouper par période ; calculer des écarts.
lecon: dates
voir: to-datetime, groupby, rank
motscles: annee, mois, jour, semaine, trimestre, periode, ecart, delai, dt
---
## Syntaxe

```syntaxe
s.dt.year  .month  .day  .quarter  .dayofweek  .day_name()
s.dt.to_period("M")     # "Y", "Q", "W"
s.dt.strftime("%m/%Y")
(fin - debut).dt.days
```

## Exemples

```python
commandes = pd.read_csv("data/commandes.csv", parse_dates=["date_commande"])
commandes.groupby(commandes["date_commande"].dt.day_name()).size().sort_values(ascending=False)
```

Délai entre commande et paiement :

```python
commandes = pd.read_csv("data/commandes.csv", parse_dates=["date_commande"])
paiements = pd.read_csv("data/paiements.csv", parse_dates=["date_paiement"])
m = paiements.merge(commandes, left_on="commande_id", right_on="id")
(m["date_paiement"] - m["date_commande"]).dt.days.value_counts().sort_index().head()
```

## Pièges

- `.dt` exige une colonne de type `datetime64` : convertis d'abord.

```python
commandes = pd.read_csv("data/commandes.csv")
commandes["date_commande"].dt.year  # erreur attendue
```

## En SQL

`strftime('%Y', date)`, `julianday(fin) - julianday(debut)` (SQLite).
