---
id: to-numeric
titre: pd.to_numeric
categorie: nettoyer
ordre: 51
resume: Convertir du texte en nombres en tolérant les valeurs invalides.
lecon: nettoyer
voir: astype, isna-fillna, exceptions
motscles: nombre, numerique, convertir, texte en nombre, coerce, to_numeric, virgule
---
## Syntaxe

```syntaxe
pd.to_numeric(serie, errors="coerce")     # invalide -> NaN
serie.str.replace(" ", "").str.replace(",", ".")
```

## Exemples

```python
prix = pd.Series(["7 115", "1440,50", "N/A", "4005"])
propre = pd.to_numeric(prix.str.replace(" ", "").str.replace(",", "."), errors="coerce")
print(propre)
propre.sum()
```

## Pièges

- Sans `errors="coerce"`, la première valeur invalide fait échouer toute la conversion.

```python
pd.to_numeric(pd.Series(["7115", "N/A"]))  # erreur attendue
```

- Compte les `NaN` créés : ce sont les valeurs que la conversion n'a pas comprises.
