"""Les agents du pipeline. Chacun charge son prompt Markdown/Jinja2 depuis src/prompts/ (propriété de
head-of-story, creative-director, quality-lead) : on ne les réécrit pas ici.

Si un fichier de prompt manque, un PROMPT DE SECOURS minimal (ci-dessous, marqué) est utilisé et signalé.
Les variables du contexte qui ne figurent pas dans le template sont ajoutées en fin de prompt
(section « Données », JSON), pour que l'agent ait toujours tout ce qu'il faut.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from jinja2 import ChainableUndefined, Environment, FileSystemLoader, meta

from .llm import ROOT, extraire_json
from .schemas import (AGENTS_CIBLES, CRITERES_MAX, ChapterText, Evaluation, Illustration, Memoire)

PROMPTS = ROOT / "src" / "prompts"
DATA = ROOT / "data"

SYSTEM = ("Tu fais partie de l'équipe d'agents de Fabulettre, un feuilleton illustré en français pour "
          "enfants de 6 à 12 ans. Réponds uniquement avec un objet JSON valide, sans texte autour.")

# ---------------------------------------------------------------------------
# PROMPTS DE SECOURS (cto) — utilisés seulement si le fichier de src/prompts/ est absent.
# Ce ne sont PAS les prompts de production : ceux-ci appartiennent aux rôles story / art / review.
# ---------------------------------------------------------------------------
SECOURS = {
    "story/scenariste.md": (
        "[PROMPT DE SECOURS] Tu es le Scénariste. Décide de ce qui se passe dans le chapitre "
        "{{ chapitre_numero }}/{{ chapitres_total }}, en respectant le choix de l'enfant et la mémoire. "
        'Réponds en JSON : {"titre": "", "resume": "", "scenes": [{"id": "s1", "scene": "", "cadrage": "plan moyen", "personnages": []}], '
        '"options_suite": ["", ""], "enigme": {"type": "", "consigne": "", "contenu": "", "solution": ""}}'),
    "story/redacteur.md": (
        "[PROMPT DE SECOURS] Tu es le Rédacteur. Écris le chapitre en bande dessinée d'après le plan : "
        "{{ niveau.cases_par_chapitre }} cases, une scène par case ; le parent lit les cartouches "
        "({{ niveau.mots_par_cartouche_max }} mots maximum), l'enfant lit les bulles de son héros. "
        "Aucun texte n'est dessiné dans l'image. "
        'Réponds en JSON : {"titre": "", "accroche": "", "planches": [{"page": 1, "gabarit": "3-cases", '
        '"cases": [{"id": "c1", "scene": "ce qu\'on voit", "cadrage": "plan_moyen", "personnages": [], '
        '"cartouche": "", "bulles": [{"personnage": "", "voix": "enfant|parent", "lecteur": null, '
        '"type": "parole", "texte": ""}], "onomatopee": ""}]}], "options_suite": ["", ""], "enigme": {...}}'),
    "story/adaptateur.md": (
        "[PROMPT DE SECOURS] Tu es l'Adaptateur de niveau. Ajuste longueur, vocabulaire et part lue par "
        "l'enfant au niveau {{ niveau_nom }} (paramètres fournis) et à son dernier avis ({{ avis }}). "
        "Garde le découpage en planches et en cases (mêmes scènes), ne change que le texte. "
        "Réponds avec le même JSON que le Rédacteur (planches)."),
    "story/archiviste.md": (
        "[PROMPT DE SECOURS] Tu es l'Archiviste. Mets à jour la mémoire de continuité après ce chapitre "
        "validé (résumé cumulé, faits établis, personnages, objets, lieux, fils ouverts). "
        'Réponds en JSON : {"resume": "", "faits_etablis": [], "personnages": [{"nom": "", '
        '"caractere": "", "etat": ""}], "objets": [], "lieux": [], "fils_ouverts": [], '
        '"niveau_courant": {"niveau": "CP", "ajustement": 0}}'),
    "art/dessinateur.md": (
        "[PROMPT DE SECOURS] Children's book illustration, single panel, no text. "
        "Scene: {{ scene.scene }}. Hero {{ heros.prenom }}, copy the attached reference sheet exactly. "
        "{{ fiche_heros }} Distinctive features: {{ heros.signes_distinctifs | join(', ') }}. "
        "{% for r in remarques_gardien %}Fix: {{ r.correction if r is mapping else r }}. {% endfor %}{{ style }}"),
    "art/fiche_heros.md": (
        "[PROMPT DE SECOURS] Character reference sheet, four full-body views, plain background, no text. "
        "{{ fiche_heros }} Hero {{ heros.prenom }}, {{ heros.age }} years old: {{ heros.apparence }}. "
        "Distinctive features: {{ heros.signes_distinctifs | join(', ') }}. {{ style }}"),
    "review/relecteur.md": (
        "[PROMPT DE SECOURS] Tu es le Relecteur. Note le chapitre (texte et illustrations jointes) selon "
        "la grille. Réponds en JSON : {\"score\": 0, \"criteres\": {\"envie_de_lire\": 0, "
        "\"respect_du_choix\": 0, \"continuite\": 0, \"niveau_lecture\": 0, \"adequation_age\": 0, "
        "\"ressemblance_heros\": 0, \"style_graphique\": 0}, \"eliminatoire\": false, \"remarques\": "
        "[{\"critere\": \"\", \"agent_cible\": \"scenariste|redacteur|adaptateur|dessinateur\", "
        "\"probleme\": \"\", \"correction\": \"\"}]}"),
    "review/gardien_heros.md": (
        "[PROMPT DE SECOURS] Tu es le Gardien du héros. Image 1 : feuille de référence du héros. "
        "Image 2 : illustration {{ illustration.id }}. Vérifie chaque signe distinctif : "
        "{{ signes_distinctifs | join(', ') }}. "
        'Réponds en JSON : {"conforme": true, "signes_manquants": [], "correction": ""}'),
}

# Niveaux de secours si data/niveaux.json est absent (valeurs indicatives).
NIVEAUX_SECOURS = {
    "CP": {"mots_par_phrase_max": 8, "mots_par_replique_enfant_max": 5, "part_enfant_pct": 15,
           "nb_mots_chapitre": 250, "taille_police_enfant_pt": 20, "nb_illustrations": 3},
    "CE1": {"mots_par_phrase_max": 10, "mots_par_replique_enfant_max": 8, "part_enfant_pct": 25,
            "nb_mots_chapitre": 400, "taille_police_enfant_pt": 18, "nb_illustrations": 3},
    "CE2": {"mots_par_phrase_max": 12, "mots_par_replique_enfant_max": 12, "part_enfant_pct": 30,
            "nb_mots_chapitre": 550, "taille_police_enfant_pt": 16, "nb_illustrations": 2},
    "CM1": {"mots_par_phrase_max": 15, "mots_par_replique_enfant_max": 15, "part_enfant_pct": 35,
            "nb_mots_chapitre": 700, "taille_police_enfant_pt": 14, "nb_illustrations": 2},
    "CM2": {"mots_par_phrase_max": 18, "mots_par_replique_enfant_max": 20, "part_enfant_pct": 40,
            "nb_mots_chapitre": 850, "taille_police_enfant_pt": 13, "nb_illustrations": 2},
}
ORDRE_NIVEAUX = ["CP", "CE1", "CE2", "CM1", "CM2"]
# Découpage BD par défaut, tant que data/niveaux.json (head-of-story) ne les fournit pas.
DEFAUTS_BD = {"CP_debut": (6, 15), "CP": (6, 20), "CE1": (7, 25), "CE2": (8, 30), "CM1": (8, 35), "CM2": (8, 40)}

# Critère -> agent à relancer, quand le Relecteur oublie ou se trompe d'agent_cible.
AGENT_PAR_CRITERE = {"envie_de_lire": "scenariste", "respect_du_choix": "scenariste",
                     "continuite": "scenariste", "niveau_lecture": "adaptateur",
                     "adequation_age": "redacteur", "ressemblance_heros": "dessinateur",
                     "style_graphique": "dessinateur"}


# Variables équivalentes (le contrat et les prompts n'emploient pas toujours le même nom).
# `gouts` = hero["preferences"] : déjà présent dans le dict héros, inutile de le recopier en annexe.
ALIAS = [{"hero", "heros", "gouts"}, {"niveau", "niveau_params"}]


def _evals_metrics():
    """evals/metrics.py (quality-lead) : source unique des paramètres de niveau et des métriques."""
    try:
        if str(ROOT) not in sys.path:
            sys.path.append(str(ROOT))
        from evals import metrics
        return metrics
    except Exception:
        return None


def parametres_niveau(base: str, ajustement: int) -> dict:
    m = _evals_metrics()
    if m:
        params = m.parametres_niveau(base, None, ajustement)
    else:
        table = niveaux()
        table = table.get("niveaux", table)
        nom = niveau_decale(base, ajustement)
        params = {**NIVEAUX_SECOURS[nom], **table.get(nom, {}), "niveau_effectif": nom}
    cases, cartouche = DEFAUTS_BD.get(params.get("niveau_effectif", base), DEFAUTS_BD["CP"])
    params.setdefault("cases_par_chapitre", cases)
    params.setdefault("mots_par_cartouche_max", cartouche)
    return params


def nb_cases_max(params: dict) -> int:
    """`cases_par_chapitre` : entier ou [min, max]. Plafond d'images (coût), avec une marge de 2 cases."""
    v = params.get("cases_par_chapitre", 8)
    return (max(v) if isinstance(v, list) and v else int(v)) + 2


def noms_autorises(hero: dict) -> list[str]:
    """Prénom du héros et noms des proches : jamais comptés comme mots difficiles (quality-lead)."""
    return [hero["prenom"]] + [p["nom"] for p in hero.get("proches", [])]


def metriques(chapitre: dict, ctx: dict) -> dict:
    m = _evals_metrics()
    if not m:
        return {}
    try:
        return m.compute_metrics(chapitre, ctx["niveau_base"], None, ctx["ajustement"],
                                 noms_autorises=noms_autorises(ctx["hero"]))
    except Exception as e:  # une métrique cassée ne doit pas bloquer la génération
        return {"erreur": str(e)}


def lire_texte(chemin: Path) -> str:
    return chemin.read_text(encoding="utf-8") if chemin.exists() else ""


def niveaux() -> dict:
    f = DATA / "niveaux.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else NIVEAUX_SECOURS


def niveau_decale(niveau: str, ajustement: int) -> str:
    i = ORDRE_NIVEAUX.index(niveau) + ajustement
    return ORDRE_NIVEAUX[max(0, min(len(ORDRE_NIVEAUX) - 1, i))]


def fiche_canon(hero_id: str) -> tuple[str, str]:
    """Texte canonique (anglais) de brand/heros/<id>.md entre les balises canon, et la section Proches."""
    md = lire_texte(ROOT / "brand" / "heros" / f"{hero_id}.md")
    canon = re.search(r"^<!-- canon:debut -->\s*$(.*?)^<!-- canon:fin -->", md, re.S | re.M)  # balises seules sur leur ligne
    proches = re.search(r"## Proches[^\n]*\n(.*?)(?:\n## |<!--|\Z)", md, re.S)
    return (canon.group(1).strip() if canon else ""), (proches.group(1) if proches else "")


def proches_canon(hero: dict, section: str) -> list[dict]:
    """[{nom, description}] : description figée de brand/ si elle existe, sinon l'apparence de data/heros."""
    desc = {m.group(1).strip(): m.group(2).strip()
            for m in re.finditer(r"^- \*\*(.+?)\*\*[^:]*:\s*(.+)$", section, re.M)}
    sortie = []
    for p in hero.get("proches", []):
        trouve = next((d for nom, d in desc.items() if p["nom"] in nom or nom.split(" /")[0] in p["nom"]), None)
        sortie.append({"nom": p["nom"], "description": trouve or p.get("apparence") or p.get("role", "")})
    return sortie


def proches_de(art: dict, scene: dict) -> list[dict]:
    """Proches présents dans la scène (liste `personnages` du plan, sinon nom cité dans la description)."""
    noms = scene.get("personnages") or []
    texte = scene.get("scene", "")
    return [p for p in art.get("proches_canon", [])
            if p["nom"] in noms or p["nom"].split()[-1] in texte]


class Equipe:
    """Les 7 agents. `texte` : client texte (complete), `image` : client image (generate)."""

    def __init__(self, texte, image):
        self.texte, self.image = texte, image
        # ChainableUndefined : une variable absente s'affiche vide au lieu de faire planter le rendu.
        self.env = Environment(loader=FileSystemLoader(str(PROMPTS)), keep_trailing_newline=True,
                               undefined=ChainableUndefined)
        self.env.filters["tojson"] = lambda o: json.dumps(o, ensure_ascii=False, indent=2)  # garde les apostrophes
        self.secours_utilises: set[str] = set()

    # --- prompts ------------------------------------------------------------
    def rendre(self, chemin: str, variables: dict, donnees: bool = True) -> str:
        fichier = PROMPTS / chemin
        if fichier.exists():
            source = fichier.read_text(encoding="utf-8")
        else:
            source = SECOURS[chemin]
            self.secours_utilises.add(chemin)
        utilisees = meta.find_undeclared_variables(self.env.parse(source))
        texte = self.env.from_string(source).render(**variables)
        for alias in ALIAS:  # ne pas dupliquer une donnée que le template utilise sous un autre nom
            if utilisees & alias:
                utilisees |= alias
        reste = {k: v for k, v in variables.items() if k not in utilisees and v not in (None, "", [], {})}
        if donnees and reste:
            texte += "\n\n## Données\n```json\n" + json.dumps(reste, ensure_ascii=False, indent=1) + "\n```\n"
        return texte

    def scene_var(self, scene: dict):
        """Le prompt du Dessinateur lit `scene.scene` (v1) ou `scene` seul (v2, avec `cadrage` et
        `personnages` à part) : on passe le dict ou la description selon le template présent."""
        f = PROMPTS / "art" / "dessinateur.md"
        source = f.read_text(encoding="utf-8") if f.exists() else SECOURS["art/dessinateur.md"]
        return scene if re.search(r"\bscene\s*(\.|\[)", source) else scene["scene"]

    def _json(self, agent: str, chemin: str, variables: dict, images=(), review=False, modele=None):
        """Appel texte -> JSON, avec une relance si la réponse n'est pas valide."""
        prompt = self.rendre(chemin, variables)
        derniere = None
        for essai in range(2):
            rep = self.texte.complete(agent, SYSTEM, prompt, images=list(images), review=review)
            try:
                data = extraire_json(rep)
                return modele.model_validate(data) if modele else data
            except Exception as e:  # JSON invalide ou non conforme : on redemande une fois
                derniere = e
                prompt += f"\n\nTa réponse précédente était invalide ({str(e)[:200]}). Renvoie uniquement le JSON demandé."
        raise RuntimeError(f"{agent} : réponse invalide après 2 essais : {derniere}")

    # --- agents texte -------------------------------------------------------
    def scenariste(self, ctx: dict, remarques: list, precedent: dict | None) -> dict:
        return self._json("scenariste", "story/scenariste.md",
                          {**ctx, "remarques": remarques, "version_precedente": precedent})

    def redacteur(self, ctx: dict, plan: dict, remarques: list, precedent: ChapterText | None) -> ChapterText:
        # exemple_reference : l'étalon de qualité de head-of-story (data/exemples/leo-ch4-reference.md).
        texte = self._json("redacteur", "story/redacteur.md",
                           {**ctx, "plan": plan, "remarques": remarques,
                            "exemple_reference": lire_texte(DATA / "exemples" / "leo-ch4-reference.md"),
                            "version_precedente": precedent.model_dump() if precedent else None},
                           modele=ChapterText)
        return texte.sans_lecteur_heros(ctx["hero"]["prenom"])

    def adaptateur(self, ctx: dict, chapitre: ChapterText, remarques: list) -> ChapterText:
        texte = self._json("adaptateur", "story/adaptateur.md",
                           {**ctx, "chapitre": chapitre.model_dump(), "remarques": remarques},
                           modele=ChapterText)
        return texte.sans_lecteur_heros(ctx["hero"]["prenom"])

    def archiviste(self, ctx: dict, chapitre: ChapterText) -> Memoire:
        return self._json("archiviste", "story/archiviste.md",
                          {**ctx, "chapitre": chapitre.model_dump()}, modele=Memoire)

    # --- agents image (prompts d'image du creative-director, pas d'appel texte) ------
    def fiche_heros(self, art: dict, sortie: Path) -> Path:
        """Planche de référence du héros : générée une fois par héros, réutilisée ensuite."""
        prompt = self.rendre("art/fiche_heros.md", art, donnees=False)
        return self.image.generate("dessinateur", prompt, sortie)

    def dessiner_case(self, art: dict, case, refs: list[dict], remarques: list, sortie: Path) -> Illustration:
        """Une image pour une case. `refs` : planche du héros (n°1), puis la case d'ancrage du style."""
        scene = {"id": case.illustration_id, "scene": case.scene, "cadrage": case.cadrage,
                 "personnages": case.personnages}
        bulles = [{"personnage": b.personnage, "type": b.type} for b in case.bulles]  # jamais le texte
        prompt = self.rendre("art/dessinateur.md", {
            **art, "scene": self.scene_var(scene), "cadrage": case.cadrage, "personnages": case.personnages,
            "bulles": bulles, "nb_bulles": len(bulles), "cartouche": bool(case.cartouche.strip()),
            "references": refs, "proches": proches_de(art, scene), "remarques_gardien": remarques}, donnees=False)
        self.image.generate("dessinateur", prompt, sortie, [Path(r["fichier"]) for r in refs])
        return Illustration(id=case.illustration_id, scene=case.scene, prompt=prompt, fichier=str(sortie))

    def corriger(self, art: dict, ill: Illustration, fiche: Path, remarques_gardien: list, sortie: Path) -> None:
        """Mode ÉDITION du prompt dessinateur : corrige l'image refusée par le Gardien."""
        refs = [{"fichier": str(fiche), "role": "planche de référence officielle du héros"},
                {"fichier": ill.fichier, "role": "illustration refusée, à corriger"}]
        prompt = self.rendre("art/dessinateur.md", {
            **art, "scene": self.scene_var({"id": ill.id, "scene": ill.scene}), "references": refs, "proches": [],
            "remarques_gardien": remarques_gardien, "image_a_corriger": ill.fichier}, donnees=False)
        self.image.generate("dessinateur", prompt, sortie, [Path(r["fichier"]) for r in refs])
        ill.fichier, ill.prompt = str(sortie), prompt

    # --- contrôle -----------------------------------------------------------
    def gardien(self, ctx: dict, art: dict, ill: Illustration, fiche: Path) -> dict:
        """Compare une illustration (image 2) à la planche de référence (image 1). Verdict + "id"."""
        r = self._json("gardien_heros", "review/gardien_heros.md",
                       {"hero": ctx["hero"], "signes_distinctifs": ctx["hero"]["signes_distinctifs"],
                        "style_description": art["style"], "a_reference": fiche.exists(),
                        "illustration": ill.model_dump(include={"id", "scene", "prompt"})},
                       images=[p for p in (fiche, Path(ill.fichier)) if p.exists()], review=True)
        signes = r.get("signes") or {}
        manquants = [k for k, ok in signes.items() if not ok] or list(r.get("signes_manquants", []))
        return {**r, "id": ill.id, "conforme": bool(r.get("conforme", not manquants)),
                "signes_manquants": manquants, "correction": r.get("correction", "")}

    def relecteur(self, ctx: dict, plan: dict, chapitre: ChapterText, ills: list[Illustration],
                  verdicts_gardien: list[dict], iteration: int, score_min: int,
                  remarques_precedentes: list) -> Evaluation:
        ch = {**chapitre.model_dump(), "illustrations": [i.model_dump(include={"id", "scene"}) for i in ills]}
        mesures = metriques(ch, ctx)
        data = self._json("relecteur", "review/relecteur.md",
                          {**ctx, "plan": plan, "chapitre": ch, "metriques": mesures,
                           "illustrations": [i.model_dump(include={"id", "scene", "prompt"}) for i in ills],
                           "verdicts_gardien": verdicts_gardien, "iteration": iteration, "score_min": score_min,
                           "remarques_precedentes": remarques_precedentes},
                          images=[Path(i.fichier) for i in ills], review=True)
        return normaliser_evaluation(data, mesures)


def normaliser_evaluation(data: dict, metriques: dict | None = None) -> Evaluation:
    """Borne les critères, recalcule le score (= somme des critères, sur 100) et répare agent_cible.
    `niveau_lecture` est aussi borné par `metriques.plafond_niveau_lecture` (evals/metrics.py) : le Relecteur
    ne peut pas noter le niveau au-dessus de ce que mesurent les métriques objectives."""
    crit = {k: max(0, min(CRITERES_MAX[k], int(data.get("criteres", {}).get(k, 0)))) for k in CRITERES_MAX}
    plafond = (metriques or {}).get("plafond_niveau_lecture")
    if isinstance(plafond, (int, float)):
        crit["niveau_lecture"] = min(crit["niveau_lecture"], int(plafond))
    remarques = []
    for r in data.get("remarques", []):
        cible = r.get("agent_cible")
        if cible not in AGENTS_CIBLES:
            cible = AGENT_PAR_CRITERE.get(r.get("critere", ""), "redacteur")
        remarques.append({**r, "agent_cible": cible, "critere": r.get("critere", ""),
                          "probleme": r.get("probleme", "")})
    eliminatoire = bool(data.get("eliminatoire", False))
    score = sum(crit.values())  # règle quality-lead : somme des critères, puis plafonds
    if crit["envie_de_lire"] <= 10:
        score = min(score, 70)
    if eliminatoire:
        score = min(score, 40)
    return Evaluation(score=score, criteres=crit, eliminatoire=eliminatoire, remarques=remarques)
