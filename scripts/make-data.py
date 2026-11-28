"""
Génère les fichiers de données de XamPy (public/data/) à partir de la base Boutique de XamSQL.

- Fichiers « propres » : une table = un CSV (mêmes données qu'en SQL dans XamSQL).
- Fichiers « réels » pour le nettoyage : clients_bruts.csv (espaces, casse, doublons,
  dates en plusieurs formats, valeurs manquantes écrites de plusieurs façons),
  stocks_fr.csv (séparateur « ; » et virgule décimale, comme un export Excel français),
  commandes_api.json (réponse d'API imbriquée).

Usage : python3 scripts/make-data.py chemin/vers/boutique.sqlite
Le résultat est déterministe (graine fixe) et versionné dans le dépôt.
"""

import csv
import json
import random
import sqlite3
import sys
from pathlib import Path

src = Path(sys.argv[1])
out = Path(__file__).resolve().parent.parent / "public" / "data"
out.mkdir(parents=True, exist_ok=True)
db = sqlite3.connect(src)
rnd = random.Random(221)

TABLES = ["categories", "produits", "clients", "commandes", "lignes_commande", "paiements"]
for t in TABLES:
    cur = db.execute(f"SELECT * FROM {t} ORDER BY id")
    cols = [c[0] for c in cur.description]
    with open(out / f"{t}.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(cols)
        for row in cur:
            w.writerow(["" if v is None else v for v in row])

# ----------------------------------------------------------- clients_bruts.csv
clients = db.execute("SELECT id, prenom, nom, email, ville, date_inscription FROM clients ORDER BY id LIMIT 40").fetchall()
rows = []
for cid, prenom, nom, email, ville, d in clients:
    y, m, j = d.split("-")
    fmt = rnd.choice(["iso", "iso", "fr", "fr", "slash_iso"])
    date = d if fmt == "iso" else f"{j}/{m}/{y}" if fmt == "fr" else f"{y}/{m}/{j}"
    p = rnd.choice([prenom, prenom.upper(), " " + prenom, prenom + "  ", prenom.lower()])
    n = rnd.choice([nom, nom.upper(), nom + " ", nom])
    v = ville if ville else rnd.choice(["", "N/A", "inconnu"])
    if ville and rnd.random() < 0.3:
        v = rnd.choice([ville.upper(), " " + ville, ville.lower()])
    e = email if rnd.random() > 0.1 else ""
    rows.append([cid, p, n, e, v, date])
# doublons (même client ressaisi) : pris parmi les inscrits de 2026, pour qu'ils comptent dans les exercices
recents = [i for i, (_, _, _, _, _, d) in enumerate(clients) if d.startswith("2026")]
for i in recents[:3]:
    rows.append(list(rows[i]))
k = recents[3]
rows.append([rows[k][0], rows[k][1].strip().upper(), rows[k][2], rows[k][3], rows[k][4], rows[k][5]])
rnd.shuffle(rows)
with open(out / "clients_bruts.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["id", "prenom", "nom", "email", "ville", "date_inscription"])
    w.writerows(rows)

# ----------------------------------------------------------- stocks_fr.csv
prods = db.execute("SELECT id, nom, prix, cout FROM produits ORDER BY id").fetchall()
with open(out / "stocks_fr.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f, delimiter=";")
    w.writerow(["Référence", "Désignation", "Prix de vente", "Coût unitaire", "Stock", "Dernier inventaire"])
    for pid, nom, prix, cout in prods:
        stock = rnd.choice([0, rnd.randint(1, 300)])
        day = f"{rnd.randint(1, 28):02d}/{rnd.choice(['09', '10', '11'])}/2026"
        w.writerow([f"P{pid:03d}", nom, f"{prix:.2f}".replace(".", ","), f"{cout:.2f}".replace(".", ","), stock, day])

# ----------------------------------------------------------- commandes_api.json
orders = db.execute(
    "SELECT co.id, co.date_commande, co.statut, cl.id, cl.prenom || ' ' || cl.nom, cl.ville FROM commandes co JOIN clients cl ON cl.id = co.client_id ORDER BY co.id DESC LIMIT 25"
).fetchall()
items = []
for oid, d, statut, cid, name, ville in orders:
    lignes = db.execute(
        "SELECT p.nom, l.quantite, l.prix_unitaire FROM lignes_commande l JOIN produits p ON p.id = l.produit_id WHERE l.commande_id = ? ORDER BY l.id", (oid,)
    ).fetchall()
    items.append(
        {
            "id": oid,
            "date": d,
            "statut": statut,
            "client": {"id": cid, "nom": name, "ville": ville},
            "lignes": [{"produit": p, "quantite": q, "prix_unitaire": pu} for p, q, pu in lignes],
        }
    )
with open(out / "commandes_api.json", "w", encoding="utf-8") as f:
    json.dump({"page": 1, "par_page": 25, "total": len(items), "resultats": items}, f, ensure_ascii=False, indent=2)

files = sorted(p.name for p in out.iterdir() if p.suffix in (".csv", ".json") and p.name not in ("content.json", "manifest.json"))
print("données :", ", ".join(files))
