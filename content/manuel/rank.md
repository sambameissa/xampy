---
id: rank
titre: rank et cumsum
categorie: transformer
ordre: 34
resume: Rang dans un classement, cumul et décalage : les calculs « de fenêtre » de pandas.
lecon: trier-calculer
voir: sort-values, groupby
motscles: rang, classement, cumul, cumsum, shift, lag, fenetre, window, moyenne mobile
---
## Syntaxe

```syntaxe
serie.rank(ascending=False, method="dense")
df.groupby("g")["col"].rank()
serie.cumsum()     serie.shift(1)     serie.pct_change()
serie.rolling(3).mean()
```

## Exemples

```python
produits = pd.read_csv("data/produits.csv")
produits["rang_prix"] = produits["prix"].rank(ascending=False, method="dense").astype(int)
produits.sort_values("rang_prix")[["nom", "prix", "rang_prix"]].head()
```

Chiffre d'affaires mensuel, cumulé et évolution :

```python
paiements = pd.read_csv("data/paiements.csv", parse_dates=["date_paiement"])
mois = paiements.groupby(paiements["date_paiement"].dt.to_period("M"))["montant"].sum().to_frame("ca")
mois["cumul"] = mois["ca"].cumsum()
mois["evolution_%"] = (mois["ca"].pct_change() * 100).round(1)
mois.tail(4)
```

## En SQL

`RANK() OVER (ORDER BY prix DESC)`, `SUM(ca) OVER (ORDER BY mois)`, `LAG(ca)`.
