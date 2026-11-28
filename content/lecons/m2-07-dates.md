---
id: m2-07
slug: dates
titre: Travailler avec des dates
module: 2
ordre: 7
minutes: 15
resume: Convertir en datetime, extraire l'année ou le mois avec .dt, regrouper par période, calculer des écarts en jours.
---
Lu depuis un CSV, une date est du **texte**. On la convertit avec `pd.to_datetime` (ou `parse_dates` à la lecture) :

```python
commandes = pd.read_csv("data/commandes.csv", parse_dates=["date_commande"])
print(commandes.dtypes)
commandes.head(3)
```

## Extraire avec .dt

```python
commandes = pd.read_csv("data/commandes.csv", parse_dates=["date_commande"])
commandes["annee"] = commandes["date_commande"].dt.year
commandes["mois"] = commandes["date_commande"].dt.month
commandes["jour_semaine"] = commandes["date_commande"].dt.day_name()
commandes[["date_commande", "annee", "mois", "jour_semaine"]].head()
```

## Regrouper par mois

`dt.to_period("M")` ramène chaque date à son mois :

```python
commandes = pd.read_csv("data/commandes.csv", parse_dates=["date_commande"])
par_mois = commandes.groupby(commandes["date_commande"].dt.to_period("M")).size()
par_mois.tail(6)
```

## Écarts entre dates

La différence de deux dates donne une durée (`Timedelta`) ; `.dt.days` la convertit en jours :

```python
commandes = pd.read_csv("data/commandes.csv", parse_dates=["date_commande"])
paiements = pd.read_csv("data/paiements.csv", parse_dates=["date_paiement"])
m = paiements.merge(commandes, left_on="commande_id", right_on="id")
m["delai_jours"] = (m["date_paiement"] - m["date_commande"]).dt.days
m["delai_jours"].describe().round(1)
```

## Filtrer sur une période

```python
commandes = pd.read_csv("data/commandes.csv", parse_dates=["date_commande"])
mars = commandes[(commandes["date_commande"] >= "2026-03-01") & (commandes["date_commande"] < "2026-04-01")]
len(mars)
```

## Pièges

- `.dt` ne marche que sur une colonne de type `datetime64` : sur du texte, erreur « Can only use .dt accessor with datetimelike values ».
- Une date `05/03/2026` est ambiguë (5 mars ou 3 mai) : précise `format="%d/%m/%Y"` ou `dayfirst=True`.
- Une date invalide fait échouer `to_datetime` ; `errors="coerce"` la remplace par `NaT` (la valeur manquante des dates).
