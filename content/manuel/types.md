---
id: types
titre: Types et conversions
categorie: python-bases
ordre: 1
resume: int, float, str, bool, None : reconnaître le type d'une valeur et la convertir.
lecon: variables-types
voir: f-strings, to-numeric, astype
motscles: int, float, str, bool, None, convertir, cast, type
---
## Syntaxe

```syntaxe
type(valeur)
int(x)    float(x)    str(x)    bool(x)
isinstance(valeur, (int, float))
```

## Exemples

```python
print(type(42), type(3.5), type("Dakar"), type(True), type(None))
print(int("7115") + 1, float("0,18".replace(",", ".")), str(7115) + " FCFA")
isinstance(3.5, (int, float))
```

`bool` vaut `False` pour `0`, `""`, `[]`, `{}` et `None`, `True` pour le reste :

```python
[bool(x) for x in [0, 1, "", "non", [], None]]
```

## Pièges

- `int("7 115")` échoue (espace) et `float("0,18")` aussi (virgule) : nettoie le texte avant de convertir.
- `int(3.9)` tronque (3), il n'arrondit pas : utilise `round`.
- `0.1 + 0.2 == 0.3` est faux ; compare avec `round` ou `math.isclose`.

```python
int("7 115")  # erreur attendue
```

## En SQL

`CAST(x AS INTEGER)`, `CAST(x AS REAL)`, `typeof(x)` (SQLite).
