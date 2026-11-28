---
id: m1-01
slug: variables-types
titre: Variables, types et calculs
module: 1
ordre: 1
minutes: 12
resume: Stocker des valeurs, reconnaître leur type (nombre, texte, booléen, None) et calculer avec.
avant: 
---
# Pourquoi

Toute donnée commence par des valeurs isolées : un prix, une quantité, un nom de ville. Avant de manipuler des tableaux de milliers de lignes, il faut savoir ranger une valeur dans une variable, reconnaître son type et calculer avec. C'est aussi là que naissent la plupart des bugs de données : un nombre lu comme du texte, une division qui tombe juste « à peu près ».

# Comment ça marche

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

# Exemple guidé

Une cliente achète 3 sacs de riz à 7 115 FCFA et 2 bouteilles d'huile à 1 440 FCFA, avec une remise de 5 % sur le total. Le prix du riz arrive d'un formulaire, donc en texte.

```python
prix_riz = int("7115")        # converti : le formulaire envoie du texte
prix_huile = 1440
brut = 3 * prix_riz + 2 * prix_huile
remise = 0.05
net = round(brut * (1 - remise))
print(f"Brut : {brut:,} FCFA, net après remise : {net:,} FCFA")
net
```

Trois réflexes : convertir l'entrée, calculer avec des variables nommées plutôt qu'avec des nombres en dur, arrondir à la fin seulement.

# À retenir

- `=` crée ou remplace une variable ; la dernière expression d'une cellule est affichée.
- Les types de base : `int`, `float`, `str`, `bool`, `None` ; `type(x)` pour vérifier.
- Une valeur lue dans un fichier ou un formulaire est du texte : `int()`, `float()` avant de calculer.
- `/` donne toujours un décimal, `//` une division entière, `%` le reste.
- Les f-strings fabriquent les textes : `f"{montant:,.0f} FCFA"`.
