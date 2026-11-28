---
id: fonctions
titre: def et return
categorie: python-bases
ordre: 8
resume: Définir une fonction réutilisable : paramètres, valeurs par défaut, valeur de retour.
lecon: fonctions
voir: lambda, apply-map
motscles: def, return, fonction, parametre, argument, defaut, docstring
---
## Syntaxe

```syntaxe
def nom(param1, param2=defaut):
    """Ce que fait la fonction."""
    ...
    return resultat
```

## Exemples

```python
def ttc(prix_ht, taux=0.18):
    """Prix toutes taxes comprises, arrondi à l'unité."""
    return round(prix_ht * (1 + taux))

print(ttc(1000), ttc(1000, taux=0.10))
[ttc(p) for p in [1440, 7115]]
```

Plusieurs valeurs de retour :

```python
def stats(valeurs):
    return min(valeurs), max(valeurs), sum(valeurs) / len(valeurs)

mini, maxi, moyenne = stats([12, 7, 30, 11])
mini, maxi, round(moyenne, 1)
```

## Pièges

- Sans `return`, la fonction renvoie `None`.
- `print` affiche, `return` renvoie : seul `return` permet de réutiliser le résultat.
- Ne mets pas une liste comme valeur par défaut (`def f(x=[])`) : elle est partagée entre les appels.
