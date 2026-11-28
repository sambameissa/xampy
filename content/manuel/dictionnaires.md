---
id: dictionnaires
titre: Dictionnaires
categorie: python-bases
ordre: 4
resume: Associer des clés à des valeurs : lire, modifier, parcourir, lire sans erreur avec get.
lecon: listes-dictionnaires
voir: listes, json, value-counts
motscles: dict, cle, valeur, get, items, keys, compter
---
## Syntaxe

```syntaxe
d = {"cle": valeur, ...}
d["cle"]            d.get("cle", defaut)
d["cle"] = valeur   del d["cle"]
d.keys()   d.values()   d.items()
"cle" in d
```

## Exemples

```python
client = {"id": 1, "prenom": "Coumba", "ville": "Dakar"}
client["ville"] = "Thiès"
client["email"] = "c.sall@mail.sn"
print(client.get("telephone", "non renseigné"), "email" in client)
client
```

Compter par clé, le motif de base de toute agrégation :

```python
moyens = ["Wave", "Espèces", "Wave", "Orange Money", "Wave"]
compte = {}
for m in moyens:
    compte[m] = compte.get(m, 0) + 1
compte
```

## Pièges

- `d["absente"]` provoque une `KeyError` ; `d.get("absente")` renvoie `None`.
- Les clés sont sensibles à la casse : `"Ville"` et `"ville"` sont deux clés.
