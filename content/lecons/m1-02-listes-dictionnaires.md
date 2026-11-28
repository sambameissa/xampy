---
id: m1-02
slug: listes-dictionnaires
titre: Listes et dictionnaires
module: 1
ordre: 2
minutes: 15
resume: Les deux structures qu'on manipule sans cesse en data — une liste de valeurs, un dictionnaire clé → valeur — et leur combinaison, la liste d'enregistrements.
---
## Les listes

Une liste est une suite ordonnée de valeurs, entre crochets.

```python
ventes = [12000, 8500, 23000, 4100]
print(len(ventes), sum(ventes), max(ventes))
print(ventes[0], ventes[-1])   # premier, dernier
print(ventes[1:3])             # tranche : positions 1 et 2
```

Les positions commencent à **0**. `-1` désigne le dernier élément.

```python
ventes = [12000, 8500, 23000, 4100]
ventes.append(9900)            # ajouter à la fin
print(sorted(ventes))          # nouvelle liste triée
print(sorted(ventes, reverse=True)[:3])  # les 3 plus grandes
```

## Les dictionnaires

Un dictionnaire associe des **clés** à des **valeurs** : c'est une fiche.

```python
client = {"id": 1, "prenom": "Coumba", "nom": "Sall", "ville": "Dakar"}
print(client["ville"])
client["ville"] = "Thiès"          # modifier
client["email"] = "c.sall@mail.sn" # ajouter
print(client.get("telephone", "non renseigné"))  # lecture sans erreur
client
```

On parcourt clés et valeurs avec `.items()` :

```python
stock = {"riz": 120, "huile": 0, "sucre": 45}
for produit, qte in stock.items():
    print(produit, qte)
```

## La liste d'enregistrements

C'est la forme des données renvoyées par une API ou lues dans un fichier JSON : une **liste de dictionnaires**, un par ligne. C'est aussi ce que pandas transforme en tableau.

```python
commandes = [
    {"id": 1, "ville": "Dakar", "montant": 55540},
    {"id": 2, "ville": "Thiès", "montant": 4860},
    {"id": 3, "ville": "Dakar", "montant": 67010},
]
total_dakar = sum(c["montant"] for c in commandes if c["ville"] == "Dakar")
total_dakar
```

## Pièges

- `ventes[4]` sur une liste de 4 éléments provoque une `IndexError` (le dernier est à la position 3).
- `client["telephone"]` provoque une `KeyError` si la clé n'existe pas : utilise `.get()`.
- `sorted(liste)` renvoie une nouvelle liste ; `liste.sort()` modifie la liste et renvoie `None`.
