"""Tests des métriques objectives, des paires de calibrage et du rendu des prompts de relecture.

Lancer : python3 -m pytest evals/ -q   (ou : python3 evals/test_metrics.py)
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))

from metrics import compute_metrics, mots, parametres_niveau, phrases, syllabes  # noqa: E402

PAIRES = ICI / "paires" / "leo-ch4"
PROMPTS = ICI.parent / "src" / "prompts" / "review"


def charge(nom: str) -> dict:
    return json.loads((PAIRES / nom).read_text(encoding="utf-8"))


def test_conventions_de_comptage():
    assert mots("L'épée est-ce la tienne ?") == ["L'épée", "est-ce", "la", "tienne"]
    assert len(phrases("Crac ! La trappe s'ouvre. Hop…")) == 3
    assert syllabes("chat") == 1
    assert syllabes("couronne") == 2
    assert syllabes("mystérieusement") >= 3


def test_defauts_sans_niveaux_json():
    p = parametres_niveau("CP", niveaux={})
    assert p["mots_par_replique_enfant_max"] == 6
    p_dur = parametres_niveau("CP", niveaux={}, ajustement=-1)
    assert p_dur["niveau_effectif"] == "CP_debut"
    assert p_dur["mots_par_replique_enfant_max"] == 4
    assert parametres_niveau("CE1", niveaux={}, ajustement=-1)["niveau_effectif"] == "CP"
    assert parametres_niveau("CM2", niveaux={}, ajustement=1)["niveau_effectif"] == "CM2"
    # table plate et surcharge partielle
    assert parametres_niveau("CP", niveaux={"CP": {"mots_par_replique_enfant_max": 5}})["mots_par_replique_enfant_max"] == 5


def test_lit_data_niveaux_json_si_present():
    p = parametres_niveau("CP", ajustement=-1)  # charge data/niveaux.json, ou les défauts
    assert p["niveau_effectif"] == "CP_debut"
    assert p["mots_par_replique_enfant_max"] <= 4


def test_graphemes_et_exceptions():
    ch = {"blocs": [{"voix": "enfant", "personnage": "Léo", "texte": "Une lune ! Tom, vite ! J'entends Moustache."}]}
    g = compute_metrics(ch, "CP", niveaux={}, ajustement=-1, noms_autorises=["Moustache"])["graphemes_complexes_enfant"]
    assert "une" not in g and "lune" not in g and "tom" not in g and "moustache" not in g
    assert "en" in g["j'entends"]


def test_chapitre_minimal():
    ch = {"accroche": "Vite !", "blocs": [{"voix": "parent", "texte": "Il court."},
                                          {"voix": "enfant", "personnage": "Léo", "texte": "On y va !"}]}
    m = compute_metrics(ch, "CP", niveaux={})
    assert m["nb_mots_total"] == 5
    assert m["nb_mots_enfant"] == 3
    assert m["part_enfant_pct"] == 60.0
    assert m["mots_par_replique_enfant"]["max"] == 3


def test_bon_chapitre_sans_depassement():
    m = compute_metrics(charge("bon.json"), "CP", niveaux={}, ajustement=-1)
    assert m["depassements"] == [], m["depassements"]
    assert m["plafond_niveau_lecture"] == 15


def test_chapitre_trop_dur_detecte():
    m = compute_metrics(charge("trop_dur.json"), "CP", niveaux={}, ajustement=-1)
    alertes = {d["metrique"] for d in m["depassements"] if d["gravite"] == "forte"}
    assert {"mots_par_replique_enfant", "graphemes_complexes_enfant", "mots_longs_enfant_pct"} <= alertes
    assert m["plafond_niveau_lecture"] <= 5
    assert all(d["agent_cible"] in {"scenariste", "redacteur", "adaptateur", "dessinateur"} for d in m["depassements"])


def test_chapitre_plat_passe_les_metriques():
    """Limite assumée : les métriques ne voient pas l'ennui. C'est le travail du Relecteur."""
    m = compute_metrics(charge("plat.json"), "CP", niveaux={}, ajustement=-1)
    assert m["plafond_niveau_lecture"] >= 12


def test_attendus_coherents():
    att = charge("attendus.json")["chapitres"]
    for nom, a in att.items():
        assert sum(a["criteres_attendus"].values()) == a["score_attendu"], nom
        assert a["score_min"] <= a["score_attendu"] <= a["score_max"], nom
    assert att["plat"]["score_max"] <= 70
    assert att["bon"]["score_min"] >= att["plat"]["score_max"]
    assert att["bon"]["score_attendu"] >= att["plat"]["score_attendu"] + 15
    assert att["plat"]["score_attendu"] > att["trop_dur"]["score_attendu"]


def test_prompts_se_rendent():
    try:
        import jinja2
    except ImportError:  # jinja2 est une dépendance du pipeline, pas des métriques
        return
    env = jinja2.Environment(loader=jinja2.FileSystemLoader(str(PROMPTS)), undefined=jinja2.StrictUndefined)
    env.filters["tojson"] = lambda o: json.dumps(o, ensure_ascii=False, indent=2)
    sit = charge("situation.json")
    ch = charge("trop_dur.json")
    m = compute_metrics(ch, "CP", niveaux={}, ajustement=-1)
    txt = env.get_template("relecteur.md").render(
        hero=sit["hero"], chapitre=ch, chapitre_numero=4, chapitres_total=12, memoire=sit["memoire"],
        options_proposees=sit["options_proposees"], choix=sit["choix"], avis=sit["avis"],
        niveau_params=parametres_niveau("CP", {}, -1), metriques=m, illustrations=None, verdicts_gardien=None,
        score_min=80, iteration=1, remarques_precedentes=None)
    assert "Descendre par la trappe" in txt and "Moustache" in txt and "{{" not in txt
    assert "s'engouffra" in txt  # apostrophes non échappées
    txt = env.get_template("gardien_heros.md").render(
        hero=sit["hero"], style_description=None, a_reference=True,
        illustration={"id": "ill-1", "scene": "Léo descend l'échelle", "prompt": "…"})
    assert '"lunettes rondes rouges": <true|false>' in txt


if __name__ == "__main__":
    fails = 0
    for nom, f in list(globals().items()):
        if nom.startswith("test_") and callable(f):
            try:
                f()
                print("ok  ", nom)
            except AssertionError as e:
                fails += 1
                print("FAIL", nom, e)
    sys.exit(1 if fails else 0)
