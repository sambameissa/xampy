---
id: to-datetime
titre: pd.to_datetime
categorie: dates
ordre: 47
resume: Convertir du texte en dates, avec un format explicite si besoin.
lecon: dates
voir: dt, between
motscles: date, datetime, convertir, format, parse_dates, timestamp, NaT
---
## Syntaxe

```syntaxe
pd.to_datetime(serie, format="%Y-%m-%d", errors="coerce", dayfirst=False)
pd.read_csv(..., parse_dates=["col"])
pd.Timestamp("2026-03-01")    pd.Timedelta(days=7)
```

Codes de format : `%Y` année, `%m` mois, `%d` jour, `%H:%M` heure.

## Exemples

```python
dates = pd.Series(["2026-02-20", "20/02/2026", "pas une date"])
print(pd.to_datetime(dates, format="%Y-%m-%d", errors="coerce"))
pd.to_datetime(dates, format="%d/%m/%Y", errors="coerce")
```

```python
commandes = pd.read_csv("data/commandes.csv", parse_dates=["date_commande"])
print(commandes["date_commande"].min(), commandes["date_commande"].max())
(commandes["date_commande"].max() - commandes["date_commande"].min()).days
```

## Pièges

- `05/03/2026` : 5 mars ou 3 mai ? Précise `format` ou `dayfirst=True`.
- Sans `errors="coerce"`, une seule date invalide fait échouer toute la conversion.
- `NaT` est la valeur manquante des dates.
