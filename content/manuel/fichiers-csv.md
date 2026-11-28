---
id: fichiers-csv
titre: open et le module csv
categorie: python-fichiers
ordre: 12
resume: Lire et écrire un CSV sans pandas, ligne par ligne.
lecon: fichiers-csv-json
voir: read-csv, json, pathlib
motscles: csv, open, with, fichier, lire, ecrire, DictReader, DictWriter
---
## Syntaxe

```syntaxe
with open(chemin, encoding="utf-8") as f:
    lignes = list(csv.DictReader(f))            # ou csv.reader(f, delimiter=";")
with open(chemin, "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=[...])
    w.writeheader(); w.writerows(lignes)
```

## Exemples

```python
import csv
with open("data/categories.csv", encoding="utf-8") as f:
    categories = list(csv.DictReader(f))
print(len(categories))
categories[:2]
```

```python
import csv
with open("data/stocks_fr.csv", encoding="utf-8") as f:
    lecteur = csv.reader(f, delimiter=";")
    entete = next(lecteur)
    premiere = next(lecteur)
dict(zip(entete, premiere))
```

## Pièges

- Toutes les valeurs lues sont du texte.
- Oublier `encoding="utf-8"` peut abîmer les accents selon le système.
- Oublier `newline=""` à l'écriture ajoute des lignes vides sous Windows.
