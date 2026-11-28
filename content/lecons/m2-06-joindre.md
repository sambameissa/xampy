---
id: m2-06
slug: joindre
titre: Joindre des tables avec merge
module: 2
ordre: 6
minutes: 20
resume: merge pour associer deux tables sur une clé (inner, left), concat pour les empiler — et les vérifications qui évitent les doublons silencieux.
avant: agreger
---
# Pourquoi

Les données d'une entreprise sont réparties en plusieurs tables : les commandes ne contiennent qu'un numéro de client, les lignes qu'un numéro de produit. Pour répondre à « quel chiffre d'affaires par ville ? », il faut les rassembler. `merge` est le `JOIN` de pandas, avec les mêmes pièges : clés en double et lignes perdues.

# Comment ça marche

`merge` est le `JOIN` de pandas.

```python
commandes = pd.read_csv("data/commandes.csv")
clients = pd.read_csv("data/clients.csv")
commandes.merge(clients, left_on="client_id", right_on="id", suffixes=("", "_client")).head()
```

`left_on` / `right_on` quand les clés n'ont pas le même nom ; `on="cle"` quand elles l'ont.

## Garder seulement les colonnes utiles

Renommer avant de joindre évite les colonnes en double (`id_x`, `id_y`) :

```python
commandes = pd.read_csv("data/commandes.csv")
clients = pd.read_csv("data/clients.csv")[["id", "ville"]].rename(columns={"id": "client_id"})
commandes.merge(clients, on="client_id").head()
```

## Le type de jointure : how

| how | Garde |
| --- | --- |
| `"inner"` (défaut) | les lignes présentes des deux côtés |
| `"left"` | toutes les lignes de gauche, `NaN` si pas de correspondance |
| `"right"`, `"outer"` | toutes les lignes de droite / des deux |

Les clients qui n'ont jamais commandé :

```python
clients = pd.read_csv("data/clients.csv")
commandes = pd.read_csv("data/commandes.csv")
m = clients.merge(commandes[["client_id"]].drop_duplicates(), left_on="id", right_on="client_id", how="left", indicator=True)
m[m["_merge"] == "left_only"][["prenom", "nom"]]
```

`indicator=True` ajoute une colonne `_merge` qui dit d'où vient chaque ligne.

## Enchaîner les jointures

```python
lignes = pd.read_csv("data/lignes_commande.csv")
produits = pd.read_csv("data/produits.csv")[["id", "nom", "categorie_id"]].rename(columns={"id": "produit_id"})
categories = pd.read_csv("data/categories.csv")[["id", "nom"]].rename(columns={"id": "categorie_id", "nom": "categorie"})
(lignes
 .merge(produits, on="produit_id")
 .merge(categories, on="categorie_id")
 .assign(montant=lambda d: d["quantite"] * d["prix_unitaire"])
 .groupby("categorie", as_index=False)["montant"].sum()
 .sort_values("montant", ascending=False))
```

## Empiler : concat

```python
a = pd.DataFrame({"ville": ["Dakar"], "ca": [120]})
b = pd.DataFrame({"ville": ["Thiès"], "ca": [45]})
pd.concat([a, b], ignore_index=True)
```

## Pièges

- **Une clé en double multiplie les lignes.** Si la table de droite a deux lignes pour un même client, chaque commande de ce client apparaît deux fois. `validate="many_to_one"` lève une erreur dans ce cas : c'est une bonne habitude.
- Des clés de types différents (texte d'un côté, nombre de l'autre) ne correspondent jamais : vérifie `dtypes`.

# Exemple guidé

Le chiffre d'affaires des commandes payées, par ville du client.

```python
commandes = pd.read_csv("data/commandes.csv")
clients = pd.read_csv("data/clients.csv")[["id", "ville"]].rename(columns={"id": "client_id"})
lignes = pd.read_csv("data/lignes_commande.csv")

ca = (lignes
      .assign(montant=lambda d: d["quantite"] * d["prix_unitaire"])
      .groupby("commande_id", as_index=False)["montant"].sum())
payees = commandes[commandes["statut"] == "payee"].rename(columns={"id": "commande_id"})
(payees
 .merge(ca, on="commande_id")
 .merge(clients, on="client_id", how="left")
 .groupby("ville", as_index=False)["montant"].sum()
 .sort_values("montant", ascending=False)
 .head())
```

On agrège les lignes **avant** de joindre (une ligne par commande), on renomme les clés pour joindre avec `on=`, et `how="left"` garde les commandes d'un client sans ville.

# À retenir

- `a.merge(b, on="cle")` ; `left_on` / `right_on` si les noms diffèrent.
- `how="inner"` (défaut) garde les correspondances, `"left"` toutes les lignes de gauche.
- Renommer et ne garder que les colonnes utiles avant de joindre évite les `_x` / `_y`.
- Une clé en double à droite multiplie les lignes : vérifier les tailles avant et après.
- `pd.concat([a, b], ignore_index=True)` empile des tables de même forme.
