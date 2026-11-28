---
id: m2-01
slug: lire-explorer
titre: Lire et explorer un fichier
module: 2
ordre: 1
minutes: 15
resume: Charger un CSV dans un DataFrame, regarder sa forme, ses colonnes, ses types et ses statistiques — le premier réflexe face à toute donnée.
avant: fichiers-csv-json
---
# Pourquoi

Face à un nouveau fichier, la première question n'est pas « que calculer ? » mais « qu'y a-t-il dedans ? ». Combien de lignes, quelles colonnes, quels types, quelles valeurs manquantes : quelques commandes pandas répondent en secondes, et évitent de bâtir une analyse sur une colonne mal lue.

# Comment ça marche

pandas organise les données en **DataFrame** : un tableau dont chaque colonne a un nom et un type. `pd` est déjà importé dans XamPy (`import pandas as pd`).

```python
clients = pd.read_csv("data/clients.csv")
clients.head()
```

`head()` montre les 5 premières lignes (`head(10)` pour 10). `tail()` montre les dernières.

## Les premiers réflexes

```python
produits = pd.read_csv("data/produits.csv")
print(produits.shape)          # (lignes, colonnes)
print(list(produits.columns))
produits.dtypes
```

`info()` résume tout : nombre de lignes, valeurs non nulles par colonne, types.

```python
clients = pd.read_csv("data/clients.csv")
clients.info()
```

`describe()` calcule les statistiques des colonnes numériques :

```python
produits = pd.read_csv("data/produits.csv")
produits[["prix", "cout"]].describe().round(1)
```

## Les types de colonnes

| dtype | Contenu |
| --- | --- |
| `int64` | entiers |
| `float64` | décimaux (et entiers avec des valeurs manquantes) |
| `str` / `object` | texte |
| `bool` | vrai / faux |
| `datetime64` | dates (après conversion, voir la leçon sur les dates) |

## Un CSV « à la française »

Un export Excel français utilise `;` comme séparateur et la virgule comme décimale. Sans le dire à pandas, tout tombe dans une seule colonne :

```python
stocks = pd.read_csv("data/stocks_fr.csv", sep=";", decimal=",")
print(stocks.dtypes)
stocks.head(3)
```

## Lire du JSON

`pd.read_json` lit un tableau d'objets ; pour une réponse d'API imbriquée, on verra `pd.json_normalize` dans la leçon sur le nettoyage.

## Pièges

- Une colonne de nombres lue en `object` (texte) signale un problème : séparateur, virgule décimale, valeurs comme « N/A ».
- `df.shape` sans parenthèses : c'est un attribut, pas une méthode. `df.head()` avec parenthèses.

# Exemple guidé

On découvre le fichier des paiements : forme, types, trous, ordres de grandeur.

```python
paiements = pd.read_csv("data/paiements.csv")
print(paiements.shape)
print(paiements.dtypes)
print(paiements.isna().sum().sum(), "valeurs manquantes")
paiements["montant"].describe().round(0)
```

En quatre lignes : 451 paiements, des montants entiers, aucune valeur manquante… et un minimum négatif (−90 415). Il y a donc des remboursements dans ce fichier : à savoir avant de faire la moindre somme.

# À retenir

- `pd.read_csv(chemin)` charge un CSV dans un DataFrame ; `sep=";"`, `decimal=","` pour un export français.
- `head()`, `shape`, `columns`, `dtypes`, `info()`, `describe()` : les réflexes d'exploration.
- Une colonne de nombres lue en texte (`object` / `str`) signale un problème de lecture.
- `isna().sum()` compte les valeurs manquantes par colonne.
