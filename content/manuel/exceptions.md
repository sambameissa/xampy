---
id: exceptions
titre: try et except
categorie: python-bases
ordre: 11
resume: Intercepter une erreur prévisible au lieu de laisser tout le traitement s'arrêter.
lecon: fonctions
voir: to-numeric, types
motscles: erreur, exception, try, except, ValueError, robustesse
---
## Syntaxe

```syntaxe
try:
    ...
except ValueError:
    ...
except (KeyError, IndexError) as e:
    ...
finally:
    ...
```

## Exemples

```python
def en_nombre(texte):
    try:
        return float(texte.replace(",", "."))
    except ValueError:
        return None

[en_nombre(x) for x in ["7115", "0,18", "N/A", ""]]
```

## Pièges

- N'écris pas `except:` tout seul : il avale toutes les erreurs, y compris tes fautes de frappe.
- Sur des colonnes pandas, préfère `pd.to_numeric(..., errors="coerce")` à une boucle avec `try`.
