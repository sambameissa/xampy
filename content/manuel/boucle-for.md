---
id: boucle-for
titre: Boucle for, range, enumerate, zip
categorie: python-bases
ordre: 6
resume: Répéter une action pour chaque élément ; position avec enumerate, listes parallèles avec zip.
lecon: boucles-conditions
voir: comprehensions, listes
motscles: for, while, range, enumerate, zip, boucle, iterer, break, continue
---
## Syntaxe

```syntaxe
for element in iterable:
    ...
for i in range(debut, fin, pas):
for i, x in enumerate(liste, start=1):
for a, b in zip(liste_a, liste_b):
while condition:
```

## Exemples

```python
produits = ["riz", "huile", "sucre"]
prix = [7115, 1440, 4005]
for i, (p, px) in enumerate(zip(produits, prix), start=1):
    print(f"{i}. {p} : {px} FCFA")
```

Accumuler :

```python
total = 0
for m in [55540, 4860, 67010]:
    total += m
total
```

`break` sort de la boucle, `continue` passe à l'élément suivant.

## Pièges

- `range(3)` donne 0, 1, 2 (pas 3).
- Une boucle `while` dont la condition ne devient jamais fausse ne s'arrête pas (XamPy l'arrête au bout de 25 secondes).
- Sur un DataFrame, une boucle sur les lignes est lente : préfère les opérations sur les colonnes.
