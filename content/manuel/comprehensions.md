---
id: comprehensions
titre: Compréhensions
categorie: python-bases
ordre: 7
resume: Transformer et filtrer une liste ou un dictionnaire en une ligne.
lecon: boucles-conditions
voir: boucle-for, listes, dictionnaires
motscles: comprehension, liste, filtrer, transformer, generateur, set
---
## Syntaxe

```syntaxe
[expression for x in iterable if condition]
{cle: valeur for x in iterable}
{x for x in iterable}          # ensemble (sans doublons)
sum(x for x in iterable)       # générateur
```

## Exemples

```python
montants = [55540, 4860, 67010, 12500]
gros = [m for m in montants if m > 10000]
en_milliers = [round(m / 1000, 1) for m in montants]
print(gros, en_milliers)
sum(m for m in montants if m > 10000)
```

```python
prix = {"riz": 7115, "huile": 1440}
{p: round(v * 1.18) for p, v in prix.items()}
```

## Pièges

- Le `if` de filtre se place à la fin ; un `if … else` de transformation se place au début : `[x if x > 0 else 0 for x in l]`.
- Au-delà d'une ligne lisible, reviens à une boucle `for` classique.
