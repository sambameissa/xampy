---
id: concat
titre: concat
categorie: joindre
ordre: 46
resume: Empiler des tables de même forme (ou les coller côte à côte).
lecon: joindre
voir: merge
motscles: empiler, union, concat, ajouter des lignes, assembler
---
## Syntaxe

```syntaxe
pd.concat([df1, df2], ignore_index=True)      # l'une sous l'autre
pd.concat([df1, df2], axis=1)                 # côte à côte, alignées sur l'index
```

## Exemples

```python
janvier = pd.DataFrame({"ville": ["Dakar", "Thiès"], "ca": [120, 45]})
fevrier = pd.DataFrame({"ville": ["Dakar", "Mbour"], "ca": [98, 30]})
pd.concat([janvier.assign(mois=1), fevrier.assign(mois=2)], ignore_index=True)
```

## Pièges

- Des colonnes de noms différents ne s'alignent pas : on obtient des `NaN`.
- Sans `ignore_index=True`, l'index garde des doublons (0, 1, 0, 1).

## En SQL

`UNION ALL`.
