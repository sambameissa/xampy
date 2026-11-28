---
id: m1-01
slug: variables-types
titre: Variables, types et calculs
module: 1
ordre: 1
minutes: 12
resume: Stocker des valeurs, reconnaître leur type (nombre, texte, booléen, None) et calculer avec.
---
Une **variable** est un nom donné à une valeur. On la crée avec `=` (une affectation) :

```python
prix = 7115
quantite = 3
montant = prix * quantite
montant
```

La dernière ligne, seule, affiche sa valeur (comme dans un notebook). Ailleurs, on utilise `print(…)`.

## Les types de base

| Type | Exemple | Sert à |
| --- | --- | --- |
| `int` | `42` | nombres entiers |
| `float` | `3.5` | nombres décimaux (point, pas virgule) |
| `str` | `'Dakar'` | du texte |
| `bool` | `True`, `False` | vrai / faux |
| `NoneType` | `None` | absence de valeur |

`type(x)` donne le type d'une valeur :

```python
print(type(42), type(3.5), type("Dakar"), type(True), type(None))
```

## Calculer

```python
print(7 / 2)    # division : toujours un float
print(7 // 2)   # division entière
print(7 % 2)    # reste
print(2 ** 10)  # puissance
print(round(2 / 3, 2))
```

## Convertir

Une donnée lue dans un fichier arrive souvent en texte : il faut la convertir avant de calculer.

```python
prix_texte = "7115"
prix = int(prix_texte)
taux = float("0.18")
print(prix * (1 + taux))
print(str(prix) + " FCFA")
```

## Les f-strings

Pour fabriquer un texte avec des valeurs, le plus lisible est la *f-string* :

```python
client = "Awa"
total = 25780.5
print(f"{client} a dépensé {total:,.0f} FCFA")
print(f"Taux : {0.1834:.1%}")
```

`:.2f` affiche 2 décimales, `:,.0f` ajoute les séparateurs de milliers, `:.1%` affiche un pourcentage.

## Pièges

- `"7115" + 1` provoque une erreur : on n'additionne pas du texte et un nombre.
- `0.1 + 0.2` ne vaut pas exactement `0.3` (représentation des décimaux) : on compare avec `round` ou une tolérance.
- Un nom de variable ne commence pas par un chiffre et ne contient pas d'espace : `montant_total`, pas `montant total`.
