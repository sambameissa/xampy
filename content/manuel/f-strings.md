---
id: f-strings
titre: f-strings et format
categorie: python-bases
ordre: 2
resume: Fabriquer un texte avec des valeurs : f"…{x}…" et les formats de nombres.
lecon: variables-types
voir: types, methodes-texte
motscles: format, texte, print, arrondi, pourcentage, milliers
---
## Syntaxe

```syntaxe
f"texte {expression} texte"
f"{x:.2f}"    # 2 décimales
f"{x:,.0f}"   # séparateur de milliers, 0 décimale
f"{x:.1%}"    # pourcentage
f"{x:>8}"     # aligné à droite sur 8 caractères
```

## Exemples

```python
client, total, taux = "Awa", 125780.456, 0.1834
print(f"{client} : {total:,.0f} FCFA")
print(f"{client} : {total:.2f} FCFA")
print(f"Taux de marge : {taux:.1%}")
f"{'riz':<8}|{7115:>8}|"
```

Le séparateur de milliers est une virgule ; pour un affichage à la française, remplace-la :

```python
f"{125780:,}".replace(",", " ")
```

## Pièges

- Sans le `f` devant les guillemets, `{total}` s'affiche tel quel.
- Dans une f-string entre guillemets doubles, utilise des guillemets simples pour une clé : `f"{client['nom']}"`.
