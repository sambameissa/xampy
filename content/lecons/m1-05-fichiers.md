---
id: m1-05
slug: fichiers-csv-json
titre: Lire des fichiers CSV et JSON
module: 1
ordre: 5
minutes: 15
resume: Ouvrir un fichier, le lire ligne à ligne avec le module csv, charger un JSON d'API, et écrire un résultat — sans pandas.
avant: fonctions
---
# Pourquoi

Les données arrivent dans des fichiers : exports CSV, réponses d'API en JSON. Savoir les ouvrir avec Python seul permet de comprendre ce que pandas fera ensuite à votre place, et de traiter les cas où un fichier ne rentre pas dans un tableau.

# Comment ça marche

Les fichiers de la Boutique sont dans le dossier `data/` : `clients.csv`, `commandes.csv`, `produits.csv`, `paiements.csv`… et une réponse d'API, `commandes_api.json`.

## Lire un CSV avec le module csv

`csv.DictReader` renvoie chaque ligne sous forme de dictionnaire (en-tête → valeur) :

```python
import csv

with open("data/produits.csv", encoding="utf-8") as f:
    produits = list(csv.DictReader(f))

print(len(produits))
produits[0]
```

Toutes les valeurs sont du **texte** : il faut convertir pour calculer.

```python
import csv

with open("data/produits.csv", encoding="utf-8") as f:
    prix = [float(ligne["prix"]) for ligne in csv.DictReader(f)]
round(sum(prix) / len(prix), 2)
```

`with open(…) as f:` ferme le fichier automatiquement à la fin du bloc.

## Lire du JSON

```python
import json

with open("data/commandes_api.json", encoding="utf-8") as f:
    reponse = json.load(f)

print(reponse.keys())
premiere = reponse["resultats"][0]
print(premiere["client"]["ville"], len(premiere["lignes"]), "lignes")
premiere["lignes"][0]
```

Les objets JSON deviennent des dictionnaires, les tableaux des listes : on y accède par clés et positions.

## Écrire un fichier

```python
import csv

lignes = [{"ville": "Dakar", "total": 120000}, {"ville": "Thiès", "total": 45000}]
with open("data/synthese.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["ville", "total"])
    w.writeheader()
    w.writerows(lignes)

open("data/synthese.csv", encoding="utf-8").read()
```

## pathlib

Pour manipuler des chemins et lister des fichiers :

```python
from pathlib import Path

sorted(p.name for p in Path("data").glob("*.csv"))
```

## Pièges

- Toujours préciser `encoding="utf-8"` : sans lui, les accents peuvent être mal lus selon le système.
- Un CSV français utilise souvent `;` comme séparateur : `csv.reader(f, delimiter=";")`.
- Pour un vrai traitement de données, pandas lit tout cela en une ligne (`pd.read_csv`) : c'est le module suivant.

# Exemple guidé

Combien de produits actifs, et quel est leur prix moyen ? Le CSV est lu ligne par ligne, chaque valeur convertie avant le calcul.

```python
import csv

with open("data/produits.csv", encoding="utf-8") as f:
    actifs = [ligne for ligne in csv.DictReader(f) if ligne["actif"] == "1"]

prix = [float(p["prix"]) for p in actifs]
print(len(actifs), "produits actifs")
round(sum(prix) / len(prix), 2)
```

Remarquez la comparaison avec le **texte** `"1"` : `csv` ne convertit rien, toutes les valeurs sont des chaînes.

# À retenir

- `with open(chemin, encoding="utf-8") as f:` ouvre et referme le fichier proprement.
- `csv.DictReader` donne une ligne = un dictionnaire, avec des valeurs **texte**.
- `json.load(f)` transforme un JSON en dictionnaires et listes Python.
- `csv.DictWriter` écrit un CSV avec en-tête ; `newline=""` évite les lignes vides sous Windows.
- `pathlib.Path("data").glob("*.csv")` liste des fichiers.
