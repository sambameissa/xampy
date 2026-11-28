"""
Vérifie le contenu avec un vrai Python + pandas :
- chaque solution d'exercice obtient 5/5 avec le moteur de correction ;
- le code de départ, s'il est complet, s'exécute sans erreur de syntaxe ;
- chaque exemple de leçon s'exécute (sauf ceux marqués « # erreur attendue ») ;
- les « erreurs fréquentes » d'un exercice n'obtiennent pas 5/5.

Lancer : npm run build:content && python3 -m pytest tests/ -q
"""

import json
import os
import re
import shutil
import sys
import tempfile
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src" / "py"))
# Copie des données dans un dossier temporaire : les exemples peuvent écrire des fichiers.
_WORK = Path(tempfile.mkdtemp(prefix="xampy-"))
shutil.copytree(ROOT / "public" / "data", _WORK / "data")
os.chdir(_WORK)

import xampy_runtime as rt  # noqa: E402

CONTENT = json.loads((ROOT / "public" / "data" / "content.json").read_text(encoding="utf-8"))


@pytest.mark.parametrize("exo", CONTENT["exercices"], ids=lambda e: e["id"])
def test_solution_obtient_5_sur_5(exo):
    v = json.loads(rt.check(exo["solution"], exo["solution"], json.dumps({"ordered": exo["ordonne"]})))
    assert v["status"] == "ok", (v["diagnostics"], v["error"])


@pytest.mark.parametrize("exo", CONTENT["exercices"], ids=lambda e: e["id"])
def test_depart_syntaxe(exo):
    if exo["depart"]:
        compile(exo["depart"].replace("...", "None"), "<depart>", "exec")


def _blocks(md):
    return re.findall(r"```python\n(.*?)\n```", md, re.S)


@pytest.mark.parametrize("lecon", CONTENT["lecons"], ids=lambda l: l["id"])
def test_exemples_de_lecon(lecon):
    for code in _blocks("\n".join(lecon[k] for k in ("pourquoi", "explication", "exemple", "retenir"))):
        r = json.loads(rt.run(code))
        if "# erreur attendue" in code:
            assert not r["ok"], f"une erreur était attendue :\n{code}"
        else:
            assert r["ok"], f"{r['error']}\n{code}"


@pytest.mark.parametrize("exo", [e for e in CONTENT["exercices"] if "```python" in e["explication"]], ids=lambda e: e["id"])
def test_erreurs_frequentes_refusees(exo):
    for wrong in _blocks(exo["explication"]):
        v = json.loads(rt.check(wrong, exo["solution"], json.dumps({"ordered": exo["ordonne"]})))
        assert v["status"] != "ok", f"cette erreur fréquente obtient 5/5 :\n{wrong}"


@pytest.mark.parametrize("q", CONTENT["test"], ids=lambda q: q["id"])
def test_question_de_niveau(q):
    v = json.loads(rt.check(q["solution"], q["solution"], json.dumps({"ordered": q["ordonne"]})))
    assert v["status"] == "ok", (v["diagnostics"], v["error"])
    compile(q["depart"].replace("...", "None"), "<depart>", "exec")
    # Le code de départ seul ne doit jamais réussir.
    d = json.loads(rt.check(q["depart"], q["solution"], json.dumps({"ordered": q["ordonne"]})))
    assert d["score"] == 0


MANUEL = json.loads((ROOT / "public" / "data" / "manuel.json").read_text(encoding="utf-8"))


@pytest.mark.parametrize("fiche", MANUEL["entries"], ids=lambda f: f["id"])
def test_exemples_du_manuel(fiche):
    blocs = _blocks(fiche["corps"])
    assert blocs, "une fiche doit avoir au moins un exemple exécutable"
    for code in blocs:
        r = json.loads(rt.run(code))
        if "# erreur attendue" in code:
            assert not r["ok"], f"une erreur était attendue :\n{code}"
        else:
            assert r["ok"], f"{r['error']}\n{code}"
