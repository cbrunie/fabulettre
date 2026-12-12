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


# --- v2 : la lettre est une BD (issue #18) -----------------------------------
from fabulettre.agents import metriques, noms_autorises  # noqa: E402
from fabulettre.pipeline import contexte, scenes_du_plan  # noqa: E402
from fabulettre.schemas import ChapterText  # noqa: E402


def test_chapitre_en_planches_une_image_par_case(tmp_path):
    ch, _, dossier = lancer(charger("leo-ch4"), tmp_path)
    cases = [c for pl in ch.planches for c in pl.cases]
    assert 6 <= len(cases) <= 8
    assert [i.id for i in ch.illustrations] == [c.illustration_id for c in cases]
    assert all((dossier / f"{c.illustration_id}.png").exists() for c in cases)
    # blocs = ordre de lecture : cartouche puis bulles de chaque case
    attendu = [t for c in cases for t in ([c.cartouche] if c.cartouche else []) + [b.texte for b in c.bulles]]
    assert [b.texte for b in ch.blocs] == attendu


def test_cache_images_et_gardien_cible(tmp_path):
    ch, compteur, dossier = lancer(charger("leo-ch4"), tmp_path)
    it1, it2, it3 = ch.generation.iterations
    # it1 : 7 cases + 1 correction du Gardien ; it2 : seule la case c1 visée par le Relecteur ;
    # it3 : relance du texte seul, scènes inchangées -> aucune image régénérée.
    assert (it1.images, it2.images, it3.images) == (8, 1, 0)
    assert (it2.images_reutilisees, it3.images_reutilisees) == (6, 7)
    assert it3.economie_cache_eur > 0 and it3.cout_images_eur == 0
    gardien = [a for a in compteur.appels if a.agent == "gardien_heros"]
    assert len(gardien) == 6 + 1 + 1  # 6 cases avec le héros (pas le gros plan c4), recontrôle de c2, c1 redessinée
    data = json.loads((dossier / "iterations.json").read_text(encoding="utf-8"))
    assert data["cache_images"]["reutilisees"] == 13


def test_cout_texte_et_images_separes(tmp_path):
    ch, _, dossier = lancer(charger("leo-ch4"), tmp_path)
    gen = ch.generation
    assert gen.cout_texte_eur > 0 and gen.cout_images_eur > 0
    assert gen.cout_texte_eur + gen.cout_images_eur == pytest.approx(gen.cout_eur, abs=1e-3)
    for it in gen.iterations:
        assert it.cout_texte_eur + it.cout_images_eur == pytest.approx(it.cout_eur, abs=1e-3)
    etat = json.loads((dossier / "etat.json").read_text(encoding="utf-8"))
    assert etat["cout_images_eur"] == pytest.approx(gen.cout_images_eur, abs=1e-3)
    data = json.loads((dossier / "iterations.json").read_text(encoding="utf-8"))
    assert data["cout"]["texte_eur"] == pytest.approx(gen.cout_texte_eur, abs=1e-3)


def test_lecteur_egal_au_heros_retire():
    """metrics.py compte le héros aux bulles SANS lecteur : `"lecteur": "Léo"` lui ferait 0 réplique."""
    req = charger("leo-ch4")
    ctx, *_ = contexte(req)
    texte = ChapterText.model_validate({"titre": "T", "accroche": "A", "planches": [{"cases": [
        {"cartouche": "La trappe grince.", "bulles": [
            {"personnage": "Léo", "voix": "enfant", "lecteur": "Léo", "texte": "On y va !"},
            {"personnage": "Tom", "voix": "enfant", "lecteur": "Tom", "texte": "Je te suis !"}]}]}]})
    texte.sans_lecteur_heros("Léo")
    assert [b.lecteur for b in texte.cases()[0].bulles] == [None, "Tom"]
    assert [b.lecteur for b in texte.blocs if b.voix == "enfant"] == [None, "Tom"]
    assert metriques(texte.model_dump(), ctx)["nb_repliques_heros"] == 1


def test_ancien_format_blocs_converti_en_planches():
    texte = ChapterText.model_validate({"titre": "T", "accroche": "A", "blocs": [
        {"voix": "parent", "texte": "Récit 1."}, {"voix": "enfant", "personnage": "Léo", "texte": "Oui !"},
        {"voix": "parent", "texte": "Récit 2."}]})
    assert [c.id for c in texte.cases()] == ["c1", "c2"]
    assert texte.cases()[0].bulles[0].texte == "Oui !" and texte.cases()[0].illustration_id == "ill-c1"


def test_scenes_du_plan_formats():
    v2 = {"scenes": [{"id": "s1", "scene": "Léo ouvre la trappe", "cadrage": "plan_large", "action": "…"}]}
    v1 = {"scenes": [{"id": "s1", "action": "Léo descend"}],
          "illustrations": [{"id": "ill-1", "scene": "Léo dans l'escalier"}]}
    assert scenes_du_plan(v2)[0]["scene"] == "Léo ouvre la trappe"
    assert scenes_du_plan(v1)[0]["scene"] == "Léo dans l'escalier"
    assert scenes_du_plan({"scenes": [{"action": "Léo court"}]})[0]["scene"] == "Léo court"


def test_niveau_lecture_borne_par_les_metriques():
    data = {"criteres": {"envie_de_lire": 22, "niveau_lecture": 15}}
    assert normaliser_evaluation(data, {"plafond_niveau_lecture": 9}).criteres.niveau_lecture == 9
    assert normaliser_evaluation(data, {"plafond_niveau_lecture": 9}).score == 31
    assert normaliser_evaluation(data).criteres.niveau_lecture == 15


def test_noms_autorises_passes_aux_metriques(monkeypatch):
    import evals.metrics as m

    vus = {}
    monkeypatch.setattr(m, "compute_metrics", lambda *a, **kw: vus.update(kw) or {})
    ctx, *_ = contexte(charger("leo-ch4"))
    metriques({"blocs": []}, ctx)
    assert vus["noms_autorises"] == ["Léo", "Mme Dupuis", "Tom", "Moustache"] == noms_autorises(ctx["hero"])


def test_cases_par_chapitre_par_defaut():
    ctx, *_ = contexte(charger("leo-ch4"))
    assert ctx["niveau"]["cases_par_chapitre"] and ctx["niveau"]["mots_par_cartouche_max"]


def test_redacteur_recoit_l_exemple_de_reference(tmp_path):
    req = charger("leo-ch4")
    compteur = Compteur()
    texte = MockText(req, compteur)
    prompts = {}
    origine = texte.complete
    texte.complete = lambda agent, s, u, **kw: prompts.setdefault(agent, u) and origine(agent, s, u, **kw)
    generer(req, Equipe(texte, MockImage(req, compteur)), compteur, tmp_path / "x", tmp_path / "_heros",
            afficher=lambda *_: None)
    ref = (Path(__file__).parents[1] / "data" / "exemples" / "leo-ch4-reference.md").read_text(encoding="utf-8")
    assert ref.strip().splitlines()[0] in prompts["redacteur"]


# --- Goûts du formulaire (hero.preferences) -----------------------------------
def test_preferences_conservees_jusqu_a_hero_json(tmp_path):
    req = charger("timeo-ch1")
    assert req.hero.preferences["a_eviter"] == ["fins tristes", "monstres effrayants"]
    _, _, dossier = lancer(req, tmp_path)
    hero = json.loads((dossier / "hero.json").read_text(encoding="utf-8"))
    assert hero["preferences"]["intensite"] == "aventure"
    assert hero["preferences"]["compagnon"]["nom"] == "Pistache"


def test_sujets_a_eviter_dans_les_prompts():
    from fabulettre.pipeline import contexte
    req = charger("timeo-ch1")
    ctx, *_ = contexte(req)
    assert ctx["gouts"]["a_eviter"] == ["fins tristes", "monstres effrayants"]
    equipe = Equipe(MockText(req, Compteur()), MockImage(req, Compteur()))
    for chemin, extra in [("story/scenariste.md", {"remarques": [], "version_precedente": None}),
                          ("story/redacteur.md", {"plan": {"scenes": []}, "remarques": []})]:
        texte = equipe.rendre(chemin, {**ctx, **extra})
        assert "Sujets à ne jamais aborder" in texte and "monstres effrayants" in texte, chemin
        assert "Intensité maximale : aventure" in texte, chemin
    relecteur = equipe.rendre("review/relecteur.md", {**ctx, "chapitre": {}, "metriques": {}})
    assert "demandé d'éviter : **fins tristes, monstres effrayants**" in relecteur
    # Sans préférences, pas de bloc d'interdits (Léo).
    ctx_leo, *_ = contexte(charger("leo-ch4"))
    assert ctx_leo["gouts"] is None
    assert "Sujets à ne jamais aborder" not in equipe.rendre("story/scenariste.md", ctx_leo)


def test_mock_respecte_roles_et_genre_au_chapitre_1(tmp_path):
    ch, _, dossier = lancer(charger("timeo-ch1"), tmp_path)
    texte = (dossier / "chapter.json").read_text(encoding="utf-8")
    assert "a choisi" not in texte  # pas de choix au chapitre 1
    assert "Pistache pose la patte" in texte and "Papa pose la patte" not in texte
    assert "Romane avale sa dernière bouchée de pain. Elle tremble" in texte
    assert "château" not in texte  # univers ninja
