---
id: pathlib
titre: pathlib
categorie: python-fichiers
ordre: 14
resume: Construire des chemins et lister des fichiers de façon portable.
lecon: fichiers-csv-json
voir: fichiers-csv, read-csv
motscles: chemin, fichier, dossier, glob, path, lister
---
## Syntaxe

```syntaxe
from pathlib import Path
p = Path("data") / "clients.csv"
p.exists()   p.name   p.stem   p.suffix   p.parent
Path("data").glob("*.csv")
p.read_text(encoding="utf-8")
```

## Exemples

```python
from pathlib import Path
p = Path("data") / "clients.csv"
print(p, p.exists(), p.stem, p.suffix)
sorted(f.name for f in Path("data").glob("*.csv"))
```

Lire tous les CSV d'un dossier dans un dictionnaire de DataFrames :

```python
from pathlib import Path
tables = {f.stem: pd.read_csv(f) for f in Path("data").glob("*.csv") if f.stem != "stocks_fr"}
{nom: len(df) for nom, df in tables.items()}
```

## Pièges

- `/` assemble les morceaux de chemin, quel que soit le système (Windows ou Linux).
