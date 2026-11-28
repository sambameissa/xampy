# XamPy

Apprendre Python et pandas pour la donnée, en français, dans le navigateur.

En ligne : https://sambameissa.github.io/xampy/

- 13 leçons avec des exemples à exécuter, 49 exercices corrigés automatiquement.
- Module 1, « Python pour la donnée » : types, listes, dictionnaires, boucles, fonctions, CSV et JSON.
- Module 2, « pandas » : lire, explorer, sélectionner, filtrer, trier, agréger, joindre, dates, nettoyer.
- Python s'exécute dans le navigateur avec [Pyodide](https://pyodide.org) (CPython en WebAssembly, chargé depuis jsDelivr). Rien n'est envoyé à un serveur.
- Données : celles de la Boutique de XamSQL, exportées en CSV et JSON, plus des fichiers « sales » à nettoyer.
- La progression reste dans le navigateur (export et import JSON). Révision espacée des exercices réussis.

## Correction

Chaque exercice range sa réponse dans la variable `resultat`. La solution de référence est exécutée dans un espace séparé et les deux valeurs sont comparées par `src/py/xampy_runtime.py` :

- les DataFrame sont comparés sans tenir compte de l'ordre des lignes, sauf si l'exercice l'impose ;
- un index porteur de sens est ramené en colonne, une Series est traitée comme un tableau ;
- les nombres sont comparés avec une tolérance ; un écart d'arrondi ou des colonnes mal nommées valent un demi-point ;
- les erreurs Python sont expliquées en français, avec la colonne ou le nom le plus proche quand c'est une faute de frappe.

Une boucle infinie est arrêtée au bout de 25 secondes : le worker Python est relancé.

## Développer

```bash
npm install
npm run dev            # http://localhost:5176
npm test               # compile le contenu puis lance pytest (CPython + pandas)
npm run typecheck
```

Les tests vérifient que chaque solution obtient 5/5, que chaque code de départ compile, que les exemples des leçons s'exécutent et que les mauvaises réponses citées dans les explications sont bien refusées.

## Contenu

- `content/lecons/*.md` : une leçon par fichier (en-tête id, slug, titre, module, ordre, minutes, resume). Les blocs ```` ```python ```` sont exécutables ; `# erreur attendue` marque un exemple qui doit échouer.
- `content/exercices/<ID>.md` : énoncé, puis sections `## Départ`, `## Solution`, `## Indices`, `## Explication`.
- `scripts/make-data.py` régénère `public/data/` depuis la base `boutique.sqlite` de XamSQL.

## Publier

```bash
node scripts/build-pages.mjs --site ../sambameissa.github.io
```

Construit l'appli dans `xampy/` du dépôt du site (base `/xampy/`), avec le service worker hors ligne. Le cache garde aussi Pyodide après sa première utilisation.
