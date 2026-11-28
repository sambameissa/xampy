---
id: query
titre: query
categorie: filtrer
ordre: 30
resume: Écrire un filtre comme une phrase, avec les noms de colonnes et des variables Python.
lecon: filtrer
voir: masques
motscles: query, filtre, requete, condition texte
---
## Syntaxe

```syntaxe
df.query("col > 10 and autre == 'texte'")
df.query("col in @liste")          # @ pour une variable Python
df.query("`nom avec espace` > 0")  # accents ou espaces : entre accents graves
```

## Exemples

```python
paiements = pd.read_csv("data/paiements.csv")
seuil = 90000
paiements.query("moyen == 'Orange Money' and montant > @seuil")
```

## Pièges

- Le texte doit être entre guillemets simples à l'intérieur de la requête.
- Pratique pour lire, mais une faute de frappe dans un nom de colonne n'apparaît qu'à l'exécution.
