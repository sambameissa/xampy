---
id: methodes-texte
titre: Méthodes de texte
categorie: python-bases
ordre: 10
resume: strip, lower, upper, title, replace, split, join, startswith : manipuler des chaînes.
lecon: fonctions
voir: str-accessor, f-strings
motscles: texte, chaine, string, strip, lower, upper, split, replace, join
---
## Syntaxe

```syntaxe
s.strip()   s.lower()   s.upper()   s.title()
s.replace(ancien, nouveau)
s.split(separateur)     separateur.join(liste)
s.startswith(x)   s.endswith(x)   x in s
len(s)   s[debut:fin]
```

## Exemples

```python
saisie = "  awa DIOP  "
propre = saisie.strip().title()
print(propre, propre.split(" "), propre.upper())
"7 115 FCFA".replace(" ", "").replace("FCFA", "")
```

```python
email = "Coumba.Sall@Mail.SN"
print(email.lower(), email.lower().endswith(".sn"))
"-".join(["2026", "03", "15"])
```

## Pièges

- Les chaînes sont immuables : `s.strip()` renvoie une nouvelle chaîne, `s` ne change pas.
- Sur une colonne pandas, ces méthodes passent par `.str` : `df["nom"].str.strip()`.
