---
id: m1-04
slug: fonctions
titre: Fonctions
module: 1
ordre: 4
minutes: 12
resume: Regrouper une transformation réutilisable — nettoyer un texte, convertir un montant — dans une fonction claire et testable.
---
Une fonction se définit avec `def`, reçoit des **paramètres** et **renvoie** un résultat avec `return`.

```python
def ttc(prix_ht, taux=0.18):
    """Prix toutes taxes comprises, arrondi à l'unité."""
    return round(prix_ht * (1 + taux))

print(ttc(1000))
print(ttc(1000, taux=0.10))
```

`taux=0.18` est une **valeur par défaut** : le paramètre devient facultatif.

## Des fonctions de nettoyage

C'est l'usage le plus courant en data : une petite fonction par règle.

```python
def nettoyer_ville(ville):
    if ville is None:
        return None
    ville = ville.strip().title()
    return None if ville in ("", "N/A", "Inconnu") else ville

[nettoyer_ville(v) for v in [" dakar", "THIÈS ", "N/A", "", None, "Mbour"]]
```

## Renvoyer plusieurs valeurs

```python
def stats(valeurs):
    return min(valeurs), max(valeurs), sum(valeurs) / len(valeurs)

mini, maxi, moyenne = stats([12, 7, 30, 11])
print(mini, maxi, round(moyenne, 2))
```

## lambda

Une fonction anonyme d'une ligne, souvent passée en argument (tri, pandas `apply`) :

```python
produits = [("riz", 7115), ("huile", 1440), ("sucre", 4005)]
sorted(produits, key=lambda p: p[1], reverse=True)
```

## Pièges

- Une fonction sans `return` renvoie `None` : `x = print(…)` donne `x = None`.
- Les variables créées dans la fonction n'existent pas à l'extérieur.
- Garder une fonction courte, avec un nom qui dit ce qu'elle fait : `nettoyer_ville`, pas `f1`.
