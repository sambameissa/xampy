---
id: m2-01
slug: lire-explorer
titre: Lire et explorer un fichier
module: 2
ordre: 1
minutes: 15
resume: Charger un CSV dans un DataFrame, regarder sa forme, ses colonnes, ses types et ses statistiques — le premier réflexe face à toute donnée.
---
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
