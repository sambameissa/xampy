---
id: conditions
titre: if, elif, else
categorie: python-bases
ordre: 5
resume: Exécuter un bloc selon une condition ; comparaisons et opérateurs logiques.
lecon: boucles-conditions
voir: boucle-for, masques, np-where
motscles: if, else, elif, condition, comparaison, and, or, not, ternaire
---
## Syntaxe

```syntaxe
if condition:
    ...
elif autre_condition:
    ...
else:
    ...
valeur_si_vrai if condition else valeur_si_faux
```

Comparaisons : `==`, `!=`, `<`, `<=`, `>`, `>=`, `in`, `is None`. Logique : `and`, `or`, `not`.

## Exemples

```python
montant, moyen = 67010, "Wave"
if montant >= 50000 and moyen in ("Wave", "Orange Money"):
    segment = "gros panier mobile"
elif montant >= 50000:
    segment = "gros panier"
else:
    segment = "autre"
segment
```

```python
stock = 0
"rupture" if stock == 0 else "disponible"
```

## Pièges

- `=` affecte, `==` compare : `if x = 5:` est une erreur de syntaxe.
- Les deux-points et l'indentation (4 espaces) sont obligatoires.
- Sur une colonne pandas, `and` / `or` ne marchent pas : utilise `&` / `|` (voir la fiche masques).
