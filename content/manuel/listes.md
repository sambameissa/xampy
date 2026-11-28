---
id: listes
titre: Listes
categorie: python-bases
ordre: 3
resume: Une suite ordonnée de valeurs : accès par position, tranches, ajout, tri.
lecon: listes-dictionnaires
voir: dictionnaires, comprehensions, boucle-for
motscles: list, tableau, append, index, tranche, slice, sorted
---
## Syntaxe

```syntaxe
liste = [a, b, c]
liste[0]   liste[-1]   liste[1:3]
liste.append(x)    len(liste)    sum(liste)    max(liste)
sorted(liste, reverse=True)
x in liste
```

## Exemples

```python
ventes = [12000, 8500, 23000, 4100]
print(ventes[0], ventes[-1], ventes[1:3])
ventes.append(9900)
print(len(ventes), sum(ventes), max(ventes))
sorted(ventes, reverse=True)[:3]
```

```python
villes = ["Dakar", "Thiès"]
print("Dakar" in villes, villes.index("Thiès"))
villes + ["Mbour"]
```

## Pièges

- Les positions commencent à 0 ; `liste[len(liste)]` provoque une `IndexError`.
- `liste.sort()` trie sur place et renvoie `None` : `x = liste.sort()` donne `x = None`.
- Une tranche exclut la borne de fin : `liste[1:3]` contient les positions 1 et 2.
