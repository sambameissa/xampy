---
id: m2-03
slug: filtrer
titre: Filtrer des lignes
module: 2
ordre: 3
minutes: 15
resume: Garder les lignes qui vérifient une condition, combiner des conditions avec & | ~, et utiliser isin, between, str.contains et query.
avant: selectionner
---
# Pourquoi

Analyser, c'est d'abord choisir les lignes qui comptent : les commandes payées, les paiements Wave de plus de 50 000 FCFA, les clients sans ville. Le filtrage pandas repose sur une idée simple, le masque de booléens, et sur quelques règles d'écriture qu'il faut connaître pour éviter les erreurs les plus déroutantes.

# Comment ça marche

Un filtre est une **colonne de booléens** (un « masque ») : `True` pour les lignes à garder.

```python
commandes = pd.read_csv("data/commandes.csv")
masque = commandes["statut"] == "annulee"
print(masque.head())
commandes[masque].head()
```

En pratique, on écrit directement `commandes[commandes["statut"] == "annulee"]`.

## Combiner des conditions

En pandas, on n'utilise pas `and`, `or`, `not`, mais **`&`, `|`, `~`**, avec des **parenthèses** autour de chaque condition :

```python
paiements = pd.read_csv("data/paiements.csv")
paiements[(paiements["moyen"] == "Wave") & (paiements["montant"] > 50000)].head()
```

```python
commandes = pd.read_csv("data/commandes.csv")
commandes[~(commandes["statut"] == "payee")].head()
```

## Raccourcis utiles

```python
clients = pd.read_csv("data/clients.csv")
clients[clients["ville"].isin(["Thiès", "Mbour", "Kaolack"])].head()
```

```python
produits = pd.read_csv("data/produits.csv")
produits[produits["prix"].between(2000, 5000)][["nom", "prix"]]
```

```python
produits = pd.read_csv("data/produits.csv")
produits[produits["nom"].str.contains("kg", case=False)][["nom", "prix"]]
```

`query` permet d'écrire la condition comme une phrase :

```python
paiements = pd.read_csv("data/paiements.csv")
paiements.query("moyen == 'Wave' and montant > 50000").head()
```

## Les valeurs manquantes

```python
clients = pd.read_csv("data/clients.csv")
clients[clients["ville"].isna()][["prenom", "nom"]]
```

## Pièges

- `df[df["a"] > 1 and df["b"] < 5]` provoque l'erreur « The truth value of a Series is ambiguous » : utilise `&` et des parenthèses.
- Sans parenthèses, `df["a"] > 1 & df["b"] < 5` est mal interprété (`&` est prioritaire sur `>`).
- `== None` ou `== np.nan` ne trouve jamais rien : utilise `isna()`.

# Exemple guidé

Les gros paiements mobiles : Wave ou Orange Money, au-delà de 50 000 FCFA, triés du plus élevé au plus faible.

```python
paiements = pd.read_csv("data/paiements.csv")
mobile = paiements["moyen"].isin(["Wave", "Orange Money"])
gros = paiements["montant"] > 50000
selection = paiements[mobile & gros].sort_values("montant", ascending=False)
print(len(selection), "paiements")
selection.head()
```

Nommer chaque condition (`mobile`, `gros`) rend le filtre lisible et facile à vérifier séparément avant de les combiner.

# À retenir

- Un filtre est un masque de booléens : `df[df["col"] > 10]`.
- `&` (et), `|` (ou), `~` (non), avec des parenthèses autour de chaque condition.
- `isin([...])`, `between(a, b)`, `str.contains("…")`, `isna()` couvrent la plupart des besoins.
- `query("moyen == 'Wave' and montant > 50000")` écrit la condition comme une phrase.
