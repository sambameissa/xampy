---
id: m2-05
slug: agreger
titre: Agréger avec groupby
module: 2
ordre: 5
minutes: 20
resume: Compter, sommer, faire des moyennes par groupe — value_counts, groupby, agg avec des agrégations nommées, tableaux croisés.
---
## Résumer une colonne

```python
paiements = pd.read_csv("data/paiements.csv")
print(paiements["montant"].sum(), paiements["montant"].mean().round(1))
paiements["moyen"].value_counts()
```

## groupby

`groupby` découpe le tableau en groupes, puis on calcule un agrégat par groupe — l'équivalent de `GROUP BY` en SQL.

```python
paiements = pd.read_csv("data/paiements.csv")
paiements.groupby("moyen")["montant"].sum().sort_values(ascending=False)
```

Le résultat a les groupes en **index**. `reset_index()` les remet en colonne, ce qui est souvent plus pratique pour la suite :

```python
paiements = pd.read_csv("data/paiements.csv")
paiements.groupby("moyen")["montant"].sum().reset_index()
```

## Plusieurs agrégats : agg avec des noms

```python
paiements = pd.read_csv("data/paiements.csv")
(paiements
 .groupby("moyen", as_index=False)
 .agg(nb=("id", "count"), total=("montant", "sum"), panier_moyen=("montant", "mean"))
 .round(0)
 .sort_values("total", ascending=False))
```

La forme `nom=("colonne", "fonction")` nomme directement les colonnes du résultat. Fonctions courantes : `sum`, `mean`, `median`, `min`, `max`, `count`, `nunique`, `first`.

## Plusieurs clés de groupe

```python
commandes = pd.read_csv("data/commandes.csv")
commandes["annee"] = commandes["date_commande"].str[:4]
commandes.groupby(["annee", "statut"]).size().reset_index(name="nb")
```

`size()` compte les lignes de chaque groupe.

## Tableau croisé

```python
commandes = pd.read_csv("data/commandes.csv")
commandes["annee"] = commandes["date_commande"].str[:4]
pd.pivot_table(commandes, index="annee", columns="statut", values="id", aggfunc="count", fill_value=0)
```

## Filtrer après agrégation

L'équivalent de `HAVING` : on filtre le résultat du groupby.

```python
commandes = pd.read_csv("data/commandes.csv")
par_client = commandes.groupby("client_id").size()
par_client[par_client >= 7].sort_values(ascending=False)
```

## Pièges

- `count` ignore les valeurs manquantes, `size` compte toutes les lignes.
- Sans `as_index=False` ou `reset_index()`, les clés de groupe sont dans l'index : `resultat["moyen"]` provoque alors une `KeyError`.
