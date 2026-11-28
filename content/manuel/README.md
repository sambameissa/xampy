# Manuel de référence XamPy — format des fiches

Une fiche par fichier `<id>.md`, compilée par `scripts/build-content.mjs` en
`public/data/manuel.json`. Chaque exemple Python est exécuté par `tests/test_content.py`.

```
---
id: groupby                 # identique au nom du fichier
titre: groupby
categorie: agreger          # voir CATEGORIES dans build-content.mjs
ordre: 38                   # ordre de lecture
resume: Une phrase.
lecon: agreger              # slug de la leçon liée (facultatif)
voir: agg, value-counts     # autres fiches (facultatif)
motscles: group by, somme   # pour la recherche (facultatif)
---
Texte Markdown.
```

Blocs de code :

- ` ```syntaxe ` : modèle, non exécutable ;
- ` ```python ` : exemple exécutable sur les fichiers de `data/` (`# erreur attendue` en fin de ligne : l'exemple doit échouer) ;
- ` ```sql ` : équivalent SQL, affiché seulement.

Sections conventionnelles : `## Syntaxe`, `## Exemples`, `## Pièges`, `## En SQL`.
