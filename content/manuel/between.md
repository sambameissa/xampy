---
id: between
titre: between
categorie: filtrer
ordre: 29
resume: Garder les valeurs comprises entre deux bornes (incluses).
lecon: filtrer
voir: masques, to-datetime
motscles: entre, intervalle, borne, between, plage
---
## Syntaxe

```syntaxe
df[df["col"].between(bas, haut)]                    # bornes incluses
df[df["col"].between(bas, haut, inclusive="left")]  # bas <= x < haut
```

## Exemples

```python
produits = pd.read_csv("data/produits.csv")
produits[produits["prix"].between(2000, 3000)][["nom", "prix"]]
```

Sur des dates :

```python
commandes = pd.read_csv("data/commandes.csv", parse_dates=["date_commande"])
len(commandes[commandes["date_commande"].between("2026-03-01", "2026-03-31")])
```

## Pièges

- Sur des dates avec heures, `between("2026-03-01", "2026-03-31")` exclut le 31 après minuit : préfère `>= début` et `< lendemain`.

## En SQL

`WHERE prix BETWEEN 2000 AND 3000`.
