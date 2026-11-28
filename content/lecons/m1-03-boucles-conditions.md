---
id: m1-03
slug: boucles-conditions
titre: Conditions, boucles et compréhensions
module: 1
ordre: 3
minutes: 15
resume: if / elif / else, la boucle for, enumerate et zip, puis les compréhensions de liste, la façon pythonique de filtrer et transformer.
avant: listes-dictionnaires
---
# Pourquoi

Classer un panier, appliquer une règle à chaque ligne, garder seulement les valeurs utiles : c'est le quotidien d'un traitement de données. Les conditions et les boucles l'expriment pas à pas, les compréhensions de liste en une ligne lisible.

# Comment ça marche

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

# Exemple guidé

On segmente des paniers, puis on compte les paniers par segment.

```python
montants = [55540, 4860, 67010, 12500, 8300, 23000]

def segment(m):
    if m >= 50000:
        return "gros"
    elif m >= 10000:
        return "moyen"
    return "petit"

segments = [segment(m) for m in montants]
print(segments)
{s: segments.count(s) for s in ["gros", "moyen", "petit"]}
```

La condition est écrite une seule fois, dans une fonction ; la compréhension l'applique à toute la liste, puis une compréhension de dictionnaire fait le décompte.

# À retenir

- `if` / `elif` / `else`, deux-points en fin de ligne, bloc indenté de 4 espaces.
- `for x in liste:` parcourt une liste ; `range(n)` donne 0 à n-1.
- `enumerate` ajoute la position, `zip` parcourt deux listes ensemble.
- `[f(x) for x in liste if condition]` transforme et filtre en une ligne.
- Comparer, c'est `==` ; `=` affecte.
