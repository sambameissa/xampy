---
id: to-csv
titre: to_csv et écrire un résultat
categorie: lire
ordre: 17
resume: Enregistrer un DataFrame dans un fichier CSV ou JSON.
lecon: lire-explorer
voir: read-csv
motscles: ecrire, sauvegarder, exporter, to_csv, to_json, fichier
---
## Syntaxe

```syntaxe
df.to_csv(chemin, index=False, sep=",", encoding="utf-8")
df.to_json(chemin, orient="records", force_ascii=False)
df.to_dict(orient="records")
```

## Exemples

```python
synthese = pd.DataFrame({"ville": ["Dakar", "Thiès"], "ca": [120000, 45000]})
synthese.to_csv("data/synthese.csv", index=False)
open("data/synthese.csv", encoding="utf-8").read()
```

```python
pd.DataFrame({"ville": ["Thiès"], "ca": [45000]}).to_dict(orient="records")
```

## Pièges

- Sans `index=False`, l'index (0, 1, 2…) devient une colonne sans nom dans le fichier.
- Pour Excel en français : `sep=";"`, `decimal=","` et `encoding="utf-8-sig"`.
