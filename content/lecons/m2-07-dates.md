---
id: m2-07
slug: dates
titre: Travailler avec des dates
module: 2
ordre: 7
minutes: 15
resume: Convertir en datetime, extraire l'année ou le mois avec .dt, regrouper par période, calculer des écarts en jours.
avant: joindre
---
# Pourquoi

Presque toute analyse a une dimension temporelle : ventes du mois, évolution d'une année sur l'autre, délai de paiement. Lues depuis un fichier, les dates sont du texte ; converties en `datetime`, elles se découpent, se regroupent et se soustraient.

# Comment ça marche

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

# Exemple guidé

Le nombre de commandes et le total des paiements (remboursements déduits) par mois, en 2026.

```python
commandes = pd.read_csv("data/commandes.csv", parse_dates=["date_commande"])
paiements = pd.read_csv("data/paiements.csv")
m = commandes.merge(paiements, left_on="id", right_on="commande_id", how="left")
m = m[m["date_commande"].dt.year == 2026]
(m.groupby(m["date_commande"].dt.to_period("M"))
  .agg(commandes=("id_x", "nunique"), ca=("montant", "sum"))
  .tail(6))
```

`parse_dates` convertit à la lecture, `.dt.year` filtre l'année, `.dt.to_period("M")` regroupe par mois. `id_x` vient de la jointure : les deux tables avaient une colonne `id`.

# À retenir

- `pd.to_datetime(col)` ou `parse_dates=[...]` à la lecture : texte → `datetime64`.
- `.dt.year`, `.dt.month`, `.dt.day_name()`, `.dt.to_period("M")` découpent une date.
- La différence de deux dates est une durée ; `.dt.days` la donne en jours.
- On compare une colonne de dates à une chaîne ISO : `df["d"] >= "2026-03-01"`.
- `format="%d/%m/%Y"` et `errors="coerce"` pour les dates ambiguës ou invalides.
