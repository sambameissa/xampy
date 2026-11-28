---
id: m1-04
slug: fonctions
titre: Fonctions
module: 1
ordre: 4
minutes: 12
resume: Regrouper une transformation réutilisable — nettoyer un texte, convertir un montant — dans une fonction claire et testable.
avant: boucles-conditions
---
# Pourquoi

Une règle de nettoyage ou de calcul sert rarement une seule fois. La ranger dans une fonction lui donne un nom, la rend réutilisable et testable : c'est la brique de base de tout pipeline, et ce qu'on passera plus tard à pandas avec `apply` ou `map`.

# Comment ça marche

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

# Exemple guidé

Des villes saisies à la main doivent être normalisées avant d'être comptées.

```python
def nettoyer_ville(ville):
    """Ville sans espaces superflus, avec une majuscule, ou None si inconnue."""
    if ville is None:
        return None
    ville = ville.strip().title()
    return None if ville in ("", "N/A", "Inconnu") else ville

saisies = [" dakar", "DAKAR", "Thiès ", "N/A", None, "mbour", "Dakar"]
propres = [nettoyer_ville(v) for v in saisies]
connues = [v for v in propres if v is not None]
print(propres)
{v: connues.count(v) for v in sorted(set(connues))}
```

Une fonction courte, un nom explicite, un cas particulier (`None`) traité en premier : c'est le modèle à suivre pour chaque règle de nettoyage.

# À retenir

- `def nom(parametres):` puis `return` ; sans `return`, la fonction renvoie `None`.
- Un paramètre avec valeur par défaut (`taux=0.18`) devient facultatif.
- Une fonction peut renvoyer plusieurs valeurs : `mini, maxi = stats(x)`.
- `lambda x: …` : une petite fonction en une ligne, pour `sorted(key=…)` ou pandas.
- Une fonction par règle, avec un nom qui dit ce qu'elle fait.
