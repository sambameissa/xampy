---
id: json-normalize
titre: pd.json_normalize
categorie: lire
ordre: 16
resume: Aplatir un JSON imbriqué (réponse d'API) en tableau.
lecon: nettoyer
voir: json, read-csv
motscles: json, api, imbrique, aplatir, normalize, record_path, meta
---
## Syntaxe

```syntaxe
pd.json_normalize(donnees,
                  record_path="liste_a_deplier",
                  meta=["champ", ["objet", "sous_champ"]],
                  sep="_")
pd.read_json(chemin)          # tableau d'objets simple
```

## Exemples

Un objet par commande ; les sous-objets deviennent des colonnes `client_ville`… :

```python
import json
with open("data/commandes_api.json", encoding="utf-8") as f:
    reponse = json.load(f)
pd.json_normalize(reponse["resultats"], sep="_").drop(columns="lignes").head(3)
```

Une ligne par article, avec des champs du parent recopiés :

```python
import json
with open("data/commandes_api.json", encoding="utf-8") as f:
    reponse = json.load(f)
pd.json_normalize(reponse["resultats"], record_path="lignes", meta=["id", ["client", "ville"]]).head()
```

## Pièges

- Passe la **liste** d'enregistrements (`reponse["resultats"]`), pas l'enveloppe de l'API.
- Les colonnes de `meta` imbriquées sont nommées avec un point (`client.ville`) sauf si tu précises `sep`.
