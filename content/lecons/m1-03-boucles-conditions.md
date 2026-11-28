---
id: m1-03
slug: boucles-conditions
titre: Conditions, boucles et compréhensions
module: 1
ordre: 3
minutes: 15
resume: if / elif / else, la boucle for, enumerate et zip, puis les compréhensions de liste, la façon pythonique de filtrer et transformer.
---
## Conditions

```python
montant = 67010
if montant >= 50000:
    segment = "gros panier"
elif montant >= 10000:
    segment = "panier moyen"
else:
    segment = "petit panier"
segment
```

Le bloc qui dépend de la condition est **indenté** de 4 espaces, après `:`.

## Boucles

```python
villes = ["Dakar", "Thiès", "Mbour"]
for ville in villes:
    print(ville.upper())

for i in range(3):        # 0, 1, 2
    print(i)
```

`enumerate` donne la position, `zip` parcourt deux listes en parallèle :

```python
produits = ["riz", "huile", "sucre"]
prix = [7115, 1440, 4005]
for i, (p, px) in enumerate(zip(produits, prix), start=1):
    print(i, p, px)
```

Accumuler dans une boucle :

```python
montants = [55540, 4860, 67010, 12500]
total = 0
for m in montants:
    if m > 10000:
        total += m
total
```

## Compréhensions de liste

La même chose, en une ligne : `[expression for element in liste if condition]`.

```python
montants = [55540, 4860, 67010, 12500]
gros = [m for m in montants if m > 10000]
en_milliers = [round(m / 1000, 1) for m in montants]
print(gros, sum(gros))
en_milliers
```

Il existe aussi des compréhensions de dictionnaire :

```python
prix = {"riz": 7115, "huile": 1440, "sucre": 4005}
avec_tva = {p: round(v * 1.18) for p, v in prix.items()}
avec_tva
```

## Pièges

- `if x = 5:` est une erreur de syntaxe : la comparaison s'écrit `==`.
- Oublier les `:` en fin de ligne `if`, `for`, `def` → erreur de syntaxe.
- En data, une boucle sur des milliers de lignes est souvent le signe qu'il faut passer à pandas (module 2).
