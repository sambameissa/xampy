"""Tests du moteur : erreurs expliquées et comparaison des résultats."""

import json
import os
import shutil
import sys
import tempfile
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src" / "py"))
_W = Path(tempfile.mkdtemp())
shutil.copytree(ROOT / "public" / "data", _W / "data")
os.chdir(_W)

import xampy_runtime as rt  # noqa: E402


def err(code):
    r = json.loads(rt.run(code))
    assert not r["ok"]
    return r["error"]


def test_colonne_inconnue_suggere():
    e = err("df = pd.read_csv('data/produits.csv')\ndf['pirx']")
    assert "pirx" in e["message"] and "prix" in e["hint"]
    assert e["line"] == 2


def test_methode_pyspark():
    e = err("df = pd.read_csv('data/produits.csv')\ndf.groupBy('categorie_id')")
    assert "groupby" in e["hint"]


def test_and_entre_series():
    e = err("df = pd.read_csv('data/produits.csv')\ndf[df['prix'] > 1 and df['cout'] > 1]")
    assert "&" in e["hint"]


def test_syntaxe_deux_points():
    e = err("for i in range(3)\n    print(i)")
    assert "« : »" in e["message"] and e["line"] == 1


def test_nom_mal_ecrit():
    e = err("prix = 3\nprxi + 1")
    assert "prix" in e["hint"]


def test_fichier_introuvable_liste_les_fichiers():
    e = err("pd.read_csv('data/client.csv')")
    assert "clients.csv" in e["hint"] and "content.json" not in e["hint"]


def test_affichage_dernier_expression():
    r = json.loads(rt.run("x = 2\nx * 21"))
    assert r["ok"] and r["display"]["text"] == "42"
    r = json.loads(rt.run("pd.DataFrame({'a': [1, 2]})"))
    assert r["display"]["kind"] == "frame" and r["display"]["rows"] == [[1], [2]]


def test_index_de_groupby_accepte():
    exp = pd.DataFrame({"moyen": ["A", "B"], "total": [3, 4]})
    got = pd.Series([3, 4], index=pd.Index(["A", "B"], name="moyen"), name="total")
    assert rt.compare(got, exp)["score"] == 1


def test_noms_differents_valeurs_justes():
    exp = pd.DataFrame({"moyen": ["A", "B"], "total": [3, 4]})
    got = pd.DataFrame({"moyen": ["A", "B"], "montant": [3, 4]})
    v = rt.compare(got, exp)
    assert v["score"] == 0.5 and "noms de colonnes" in v["diagnostics"][0]["message"]


def test_ordre_exige():
    exp = pd.DataFrame({"a": [3, 1, 2]})
    assert rt.compare(pd.DataFrame({"a": [1, 2, 3]}), exp, {"ordered": True})["score"] == 0.5
    assert rt.compare(pd.DataFrame({"a": [1, 2, 3]}), exp)["score"] == 1


def test_arrondi_et_tolerance():
    assert rt.compare(10.0000001, 10)["score"] == 1
    assert rt.compare(10.04, 10)["score"] == 0.5
    assert rt.compare(12, 10)["score"] == 0


def test_resultat_none():
    v = rt.compare(None, [1, 2])
    assert "None" in v["diagnostics"][0]["message"]


def test_keyerror_liste_de_colonnes():
    import json as _json
    import xampy_runtime as rt
    out = _json.loads(rt.run('df = pd.DataFrame({"nom": ["a"], "prix": [1]})\ndf[["nom", "prixx"]]'))
    assert "« prixx » n'existe pas" in out["error"]["message"]
    assert "« prix »" in out["error"]["hint"]
