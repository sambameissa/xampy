---
id: json
titre: json
categorie: python-fichiers
ordre: 13
resume: Lire et écrire du JSON : objets → dictionnaires, tableaux → listes.
lecon: fichiers-csv-json
voir: json-normalize, dictionnaires, fichiers-csv
motscles: json, api, load, dump, imbrique
---
## Syntaxe

```syntaxe
json.load(f)        json.loads(texte)
json.dump(obj, f, ensure_ascii=False, indent=2)
json.dumps(obj)
```

## Exemples

```python
import json
with open("data/commandes_api.json", encoding="utf-8") as f:
    reponse = json.load(f)
print(list(reponse), reponse["total"])
c = reponse["resultats"][0]
c["client"]["ville"], [l["produit"] for l in c["lignes"]]
```

```python
import json
json.dumps({"ville": "Thiès", "total": 45000}, ensure_ascii=False)
```

## Pièges

- `ensure_ascii=False` garde les accents lisibles à l'écriture.
- Une clé absente dans un objet provoque une `KeyError` : utilise `.get()` sur des données d'API.
- Pour mettre un JSON imbriqué dans un tableau, voir `pd.json_normalize`.
