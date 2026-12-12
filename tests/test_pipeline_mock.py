"""Tests du pipeline en mode mock : sans réseau, sans clé, déterministes."""
import json
from pathlib import Path

import pytest

from fabulettre.agents import Equipe, normaliser_evaluation
from fabulettre.cli import appliquer_choix, main
from fabulettre.llm import Compteur
from fabulettre.mock import MockImage, MockText
from fabulettre.pipeline import generer
from fabulettre.schemas import ChapterRequest, Chapter

FIXTURES = Path(__file__).parent / "fixtures" / "situations"


def charger(sid: str, **reglages) -> ChapterRequest:
    req = ChapterRequest.model_validate_json((FIXTURES / f"{sid}.json").read_text(encoding="utf-8"))
    for k, v in reglages.items():
        setattr(req.reglages, k, v)
    return req


def lancer(req: ChapterRequest, tmp_path: Path):
    compteur = Compteur()
    equipe = Equipe(MockText(req, compteur), MockImage(req, compteur))
    dossier = tmp_path / "leo-ch4"
    ch = generer(req, equipe, compteur, dossier, tmp_path / "_heros", afficher=lambda *_: None)
    return ch, compteur, dossier


def test_la_boucle_converge(tmp_path):
    ch, _, _ = lancer(charger("leo-ch4"), tmp_path)
    scores = [i.score for i in ch.generation.iterations]
    assert scores == sorted(scores) and len(scores) == 3
    assert ch.evaluation.score >= 80
    assert ch.generation.statut == "pret_a_relire"
    assert ch.generation.iteration_retenue == 3


def test_seuls_les_agents_cibles_sont_relances(tmp_path):
    ch, compteur, _ = lancer(charger("leo-ch4"), tmp_path)
    it1, it2, _ = ch.generation.iterations
    assert it1.agents_relances == ["adaptateur", "dessinateur"]
    assert it2.agents_relances == ["adaptateur"]
    agents = [a.agent for a in compteur.appels]
    assert agents.count("scenariste") == 1 and agents.count("redacteur") == 1
    assert agents.count("adaptateur") == 3 and agents.count("relecteur") == 3


def test_iterations_enregistrees_et_cout_cumule(tmp_path):
    ch, compteur, dossier = lancer(charger("leo-ch4"), tmp_path)
    data = json.loads((dossier / "iterations.json").read_text(encoding="utf-8"))
    assert [i["n"] for i in data["iterations"]] == [1, 2, 3]
    for it in data["iterations"]:
        assert it["cout_eur"] > 0 and it["appels_ia"] > 0 and "remarques" in it and "duree_s" in it
    gen = ch.generation
    assert gen.cout_eur == pytest.approx(sum(a.cout_eur for a in compteur.appels), abs=1e-3)
    # total = itérations + planche du héros + Archiviste
    assert gen.cout_eur > sum(i.cout_eur for i in gen.iterations)
    assert gen.appels_ia == len(compteur.appels) == len(data["appels"])
    Chapter.model_validate_json((dossier / "chapter.json").read_text(encoding="utf-8"))


def test_illustrations_et_planche_reutilisee(tmp_path):
    ch, compteur, dossier = lancer(charger("leo-ch4"), tmp_path)
    assert all((dossier / f"{i.id}.png").exists() for i in ch.illustrations)
    assert (tmp_path / "_heros" / "leo-reference.png").exists()
    images_1 = sum(a.images for a in compteur.appels)
    _, compteur2, _ = lancer(charger("leo-ch4"), tmp_path)  # 2e génération : planche déjà là
    assert sum(a.images for a in compteur2.appels) == images_1 - 1


def test_a_arbitrer_si_score_non_atteint(tmp_path):
    ch, _, _ = lancer(charger("leo-ch4", score_min=95, iterations_max=2), tmp_path)
    assert ch.generation.statut == "a_arbitrer"
    assert len(ch.generation.iterations) == 2
    assert ch.generation.iteration_retenue == 2  # meilleur score
    assert ch.generation.iterations[-1].agents_relances == []


def test_memoire_mise_a_jour_et_avis_applique(tmp_path):
    ch, _, _ = lancer(charger("leo-ch4"), tmp_path)
    assert "clé dorée" in ch.memoire.objets
    assert ch.memoire.niveau_courant.ajustement == -1  # avis « trop dur »


def test_premier_chapitre_sans_memoire(tmp_path):
    ch, _, _ = lancer(charger("nina-ch1"), tmp_path)
    assert ch.generation.statut == "pret_a_relire" and ch.memoire.resume


def test_choix_par_numero_ou_idee_libre():
    req = charger("leo-ch4")
    assert appliquer_choix(req, "2") == "option2" and req.choix.valeur == "Prévenir la Reine d'abord"
    assert appliquer_choix(req, "On réveille le dragon !") == "on-reveille-le-dragon"
    assert req.choix.type == "idee_libre"


def test_score_plafonne_et_agent_cible_repare():
    ev = normaliser_evaluation({"score": 99, "criteres": {"envie_de_lire": 9, "respect_du_choix": 15,
                                "continuite": 15, "niveau_lecture": 15, "adequation_age": 10,
                                "ressemblance_heros": 10, "style_graphique": 99},
                                "remarques": [{"critere": "niveau_lecture", "agent_cible": "inconnu",
                                               "probleme": "trop long"}]})
    assert ev.criteres.style_graphique == 10 and ev.score == 70
    assert ev.remarques[0].agent_cible == "adaptateur"


def test_cli_mock(tmp_path, monkeypatch, capsys):
    monkeypatch.setenv("MOCK_DELAY_S", "0")
    assert main(["generate", "--situation", "leo-ch4", "--mock", "--choix", "2", "--out", str(tmp_path)]) == 0
    assert (tmp_path / "leo-ch4-option2" / "chapter.json").exists()
    assert "pret_a_relire" in capsys.readouterr().out


def test_clients_reels_sans_reseau(tmp_path, monkeypatch):
    """Câblage des vrais clients : requête Gemini (références jointes) et calcul du coût, sans réseau."""
    import base64

    import httpx

    from fabulettre.llm import AnthropicText, Config, GeminiImage

    monkeypatch.setenv("GEMINI_API_KEY", "fausse-cle-de-test")
    monkeypatch.setenv("ANTHROPIC_API_KEY", "fausse-cle-de-test")
    config, compteur = Config.depuis_env(), Compteur()
    ref = tmp_path / "ref.png"
    ref.write_bytes(b"\x89PNG fake")
    vus = {}

    def repondre(requete: httpx.Request):
        vus["corps"] = json.loads(requete.content)
        vus["cle"] = requete.headers["x-goog-api-key"]
        png = base64.b64encode(b"\x89PNG image").decode()
        return httpx.Response(200, json={"candidates": [{"content": {"parts": [{"inlineData": {
            "mimeType": "image/png", "data": png}}]}}], "usageMetadata": {"promptTokenCount": 1000}})

    img = GeminiImage(config, compteur)
    img.http = httpx.Client(transport=httpx.MockTransport(repondre))
    sortie = img.generate("dessinateur", "un chevalier", tmp_path / "ill.png", [ref])
    assert sortie.read_bytes() == b"\x89PNG image"
    parts = vus["corps"]["contents"][0]["parts"]
    assert "inlineData" in parts[0] and parts[-1] == {"text": "un chevalier"}
    assert compteur.appels[0].cout_eur == pytest.approx(1000 * config.image_in_mtok / 1e6 + config.image_par_image)

    class FauxSDK:
        class messages:
            @staticmethod
            def create(**kw):
                vus["modele"] = kw["model"]
                bloc = type("B", (), {"type": "text", "text": '{"ok": true}'})
                usage = type("U", (), {"input_tokens": 1_000_000, "output_tokens": 0})
                return type("R", (), {"content": [bloc], "usage": usage})

    txt = AnthropicText(config, compteur)
    txt.client = FauxSDK
    assert txt.complete("relecteur", "sys", "user", images=[ref], review=True) == '{"ok": true}'
    assert vus["modele"] == config.review_model
    assert compteur.appels[1].cout_eur == pytest.approx(config.review_in_mtok)
