---
id: apply-map
titre: map et apply
categorie: transformer
ordre: 38
resume: Appliquer une fonction ou une correspondance à chaque valeur.
lecon: fonctions
voir: fonctions, lambda, np-where
motscles: map, apply, replace, correspondance, fonction, transformer
---
## Syntaxe

```syntaxe
serie.map({ancienne: nouvelle, ...})     # correspondance (absentes -> NaN)
serie.map(fonction)
serie.replace({ancienne: nouvelle})      # remplace, garde les autres
df.apply(fonction, axis=1)               # par ligne (lent)
```

## Exemples

```python
commandes = pd.read_csv("data/commandes.csv")
libelles = {"payee": "Payée", "annulee": "Annulée", "remboursee": "Remboursée"}
commandes["statut"].map(libelles).value_counts()
```

```python
def initiale(nom):
    return nom[0].upper() + "."

clients = pd.read_csv("data/clients.csv")
(clients["prenom"] + " " + clients["nom"].map(initiale)).head(3)
```

## Pièges

- `map` avec un dictionnaire met `NaN` pour toute valeur absente du dictionnaire ; `replace` les laisse intactes.
- `apply(axis=1)` est lent : cherche d'abord une opération sur les colonnes.
