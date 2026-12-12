"""La boucle de génération d'un chapitre (v2 : la lettre est une BD, issue #18).

Scénariste -> Rédacteur -> Adaptateur (planches et cases) -> Dessinateur : UNE image par case, en parallèle
(pool de IMAGE_CONCURRENCY, 4 par défaut ; la 1re case est dessinée d'abord et sert d'ancre de style) ->
Gardien du héros sur chaque case où le héros apparaît (seules les cases refusées sont corrigées) -> Relecteur.
Cache d'images : une case dont la scène, le style et le héros n'ont pas changé n'est pas redessinée
(hachage), ce qui rend presque gratuites les relances qui ne visent que le texte.
Si score < score_min ou éliminatoire : on relance SEULEMENT les agents visés par `agent_cible`
(+ leurs dépendants : un nouveau plan impose de réécrire, un nouveau texte impose de réadapter),
avec leurs remarques. On garde la meilleure itération, puis l'Archiviste met la mémoire à jour.
Une génération n'échoue pas : faute de score suffisant, statut `a_arbitrer` (relais au gestionnaire).
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from .agents import (ROOT, Equipe, AGENT_PAR_CRITERE, fiche_canon, lire_texte, nb_cases_max, parametres_niveau,
                     proches_canon)
from .llm import Compteur, Config
from .schemas import (CRITERES_MAX, Case, ChapterRequest, Chapter, ChapterText, Generation, Illustration,
                      Iteration, Memoire, NiveauCourant, Remarque)

LIBELLES = {"scenariste": "Scénariste", "redacteur": "Rédacteur", "adaptateur": "Adaptateur de niveau",
            "dessinateur": "Dessinateur", "gardien_heros": "Gardien du héros", "relecteur": "Relecteur",
            "archiviste": "Archiviste"}
# Agent visé -> agents à relancer (dans l'ordre du pipeline).
CASCADE = {"scenariste": ["scenariste", "redacteur", "adaptateur", "dessinateur"],
           "redacteur": ["redacteur", "adaptateur"], "adaptateur": ["adaptateur"], "dessinateur": ["dessinateur"]}
ORDRE = ["scenariste", "redacteur", "adaptateur", "dessinateur"]
DELTA_AVIS = {"trop_dur": -1, "parfait": 0, "trop_facile": 1, None: 0}


def chemin_relatif(p: Path) -> str:
    p = Path(p).resolve()
    return str(p.relative_to(ROOT)) if p.is_relative_to(ROOT) else str(p)


def scenes_du_plan(plan: dict) -> list[dict]:
    """Scènes du Scénariste : `scenes: [{id, scene, cadrage, personnages}]` (v2), sinon `illustrations`,
    sinon `scenes` au format v1 (`action`, `description`)."""
    plan = plan or {}
    candidats = [plan.get("scenes") or [], plan.get("illustrations") or []]
    brutes = next((c for c in candidats if any(isinstance(x, dict) and x.get("scene") for x in c)),
                  plan.get("scenes") or plan.get("illustrations") or [])
    scenes = []
    for x in brutes:
        x = {"scene": x} if isinstance(x, str) else x
        desc = x.get("scene") or x.get("description") or x.get("action") or x.get("prompt") or ""
        if desc:
            scenes.append({**x, "scene": desc})
    return scenes


def completer_cases(texte: ChapterText, plan: dict, nb_max: int, afficher=print) -> list[Case]:
    """Cases à dessiner. Une case sans `scene` la reçoit du plan (au prorata), sinon de son cartouche.
    Au-delà de `nb_max` cases (garde-fou de coût), les cases suivantes reprennent l'image de la précédente."""
    cases, scenes = texte.cases(), scenes_du_plan(plan)
    for k, c in enumerate(cases):
        if not c.scene.strip():
            s = scenes[k * len(scenes) // len(cases)] if scenes else {}
            c.scene = s.get("scene") or c.cartouche or " ".join(b.texte for b in c.bulles)
            c.cadrage = s.get("cadrage") or c.cadrage
            c.personnages = c.personnages or list(s.get("personnages") or [])
    if len(cases) > nb_max:
        afficher(f"      ! {len(cases)} cases pour {nb_max} au plus : les suivantes reprennent l'image précédente")
        for c in cases[nb_max:]:
            c.illustration_id = cases[nb_max - 1].illustration_id
    return cases[:nb_max]


def figer_scenes(adapte: ChapterText, source: ChapterText) -> ChapterText:
    """L'Adaptateur ne touche qu'au texte : une case de même id garde la scène, le cadrage et les personnages
    de sa version d'entrée (sinon une simple reformulation invaliderait le cache d'images)."""
    avant = {c.id: c for c in source.cases()}
    for c in adapte.cases():
        if c.id in avant and avant[c.id].scene.strip():
            c.scene, c.cadrage, c.personnages = avant[c.id].scene, avant[c.id].cadrage, avant[c.id].personnages
    return adapte


def heros_present(case: Case, prenom: str) -> bool:
    """Le héros est dans la case s'il est nommé (scène, personnages, bulles) ou si la case ne dit pas qui y est."""
    p = prenom.lower()
    if p in case.scene.lower() or any(p == x.lower() for x in case.personnages) \
            or any(p == b.personnage.lower() for b in case.bulles):
        return True
    return not case.personnages


def cle_image(case: Case, art: dict) -> str:
    """Hachage de ce qui détermine l'image : scène, cadrage, personnages, style, héros."""
    h = art["heros"]
    brut = json.dumps([case.scene.strip(), case.cadrage, sorted(case.personnages), art["style"], art["fiche_heros"],
                       h["apparence"], h["signes_distinctifs"], art.get("proches_canon")], ensure_ascii=False)
    return hashlib.sha256(brut.encode()).hexdigest()[:16]


def cases_visees(remarques: list[Remarque], cases: list[Case]) -> set[str]:
    """Cases citées par les remarques du Dessinateur (`c3`, `ill-c3`). Aucune citée : toutes."""
    ids = {c.id for c in cases}
    cites = {m for r in remarques for m in re.findall(r"\b(?:ill-)?(c\d+)\b", f"{r.probleme} {r.correction}")}
    return (cites & ids) or ids


def illustrer(equipe: Equipe, ctx: dict, art: dict, cases: list[Case], remarques: list[Remarque],
              forcer: set[str], cache: dict, dossier: Path, n: int, fiche: Path, afficher=print):
    """Une image par case, en parallèle. Renvoie (illustrations, verdicts du Gardien, nb reprises du cache).
    `forcer` : ids des cases à redessiner même si la scène n'a pas changé (remarques du Relecteur)."""
    prenom = ctx["hero"]["prenom"]
    ref_heros = {"fichier": str(fiche), "role": "planche de référence officielle du héros"}
    resultats: dict[str, tuple] = {}
    a_faire = []
    for c in cases:
        cle = cle_image(c, art)
        if cle in cache and c.id not in forcer:
            ill, verdict = cache[cle]
            resultats[c.id] = (ill.model_copy(update={"id": c.illustration_id}), verdict)
        else:
            a_faire.append((c, cle))
    reprises = len(resultats)

    def remarques_de(c: Case) -> list[dict]:
        return [r.model_dump() for r in remarques
                if not re.findall(r"\b(?:ill-)?c\d+\b", f"{r.probleme} {r.correction}")
                or re.search(rf"\b(?:ill-)?{c.id}\b", f"{r.probleme} {r.correction}")]

    def une_case(c: Case, cle: str, ancre: str | None):
        refs = [ref_heros] + ([{"fichier": ancre, "role": "première case du chapitre (même style, mêmes décors)"}]
                              if ancre else [])
        ill = equipe.dessiner_case(art, c, refs, remarques_de(c), dossier / f"{c.illustration_id}-it{n}.png")
        verdict = None
        if heros_present(c, prenom):
            verdict = equipe.gardien(ctx, art, ill, fiche)
            if not verdict["conforme"]:  # renvoi immédiat au Dessinateur, une fois, en mode édition
                afficher(f"      Gardien : {ill.id} sans « {', '.join(verdict['signes_manquants'])} » -> correction")
                equipe.corriger(art, ill, fiche, [{"probleme": "Signes manquants : " + ", ".join(
                    verdict["signes_manquants"]), "correction": verdict["correction"]}],
                    dossier / f"{ill.id}-it{n}-corr.png")
                verdict = equipe.gardien(ctx, art, ill, fiche)
        cache[cle] = (ill.model_copy(), verdict)
        resultats[c.id] = (ill, verdict)

    # Ancre de style : la 1re case (déjà prête, ou dessinée seule d'abord), puis les autres en parallèle.
    if a_faire and a_faire[0][0].id == cases[0].id:
        une_case(*a_faire.pop(0), None)
    ancre = resultats[cases[0].id][0].fichier if cases else None
    with ThreadPoolExecutor(max_workers=max(1, int(os.environ.get("IMAGE_CONCURRENCY", "4")))) as pool:
        for f in [pool.submit(une_case, c, cle, ancre) for c, cle in a_faire]:
            f.result()  # remonte la première erreur
    ills = [resultats[c.id][0] for c in cases]
    verdicts = [resultats[c.id][1] for c in cases if resultats[c.id][1] is not None]
    return ills, verdicts, reprises


def contexte(req: ChapterRequest) -> tuple[dict, dict, Memoire, int]:
    """Contexte des agents texte (`ctx`), des agents image (`art`), mémoire initiale et ajustement de niveau."""
    hero = req.hero
    memoire = req.memoire or Memoire(niveau_courant=NiveauCourant(niveau=hero.niveau))
    base = memoire.niveau_courant.niveau
    ajustement = max(-1, min(1, memoire.niveau_courant.ajustement + DELTA_AVIS[req.avis]))
    params = parametres_niveau(base, ajustement)
    nom = params.get("niveau_effectif", base)
    h = hero.model_dump()
    ctx = {"hero": h, "heros": h, "memoire": memoire.model_dump(), "chapitre_numero": req.chapitre_numero,
           "chapitres_total": req.chapitres_total, "options_proposees": req.options_proposees,
           "choix": req.choix.model_dump() if req.choix else None, "avis": req.avis,
           "niveau_nom": nom, "niveau": params, "niveau_params": params, "niveau_base": base, "ajustement": ajustement,
           "univers": hero.univers, "bible_univers": lire_texte(ROOT / "data" / "univers" / f"{hero.univers}.md"),
           # Formulaire de goûts : ton, intérêts, et surtout les interdits (a_eviter, intensite).
           "gouts": hero.preferences or None}
    canon, section_proches = fiche_canon(hero.id)
    style_md = ROOT / "src" / "prompts" / "art" / "styles" / f"{hero.style_graphique}.md"
    art = {"heros": h, "hero": h, "fiche_heros": canon, "univers": hero.univers,
           "style": "", "proches_canon": proches_canon(h, section_proches), "_style_md": style_md}
    return ctx, art, memoire, ajustement


def generer(req: ChapterRequest, equipe: Equipe, compteur: Compteur, dossier: Path,
            dossier_heros: Path | None = None, afficher=print) -> Chapter:
    t0 = time.monotonic()
    dossier.mkdir(parents=True, exist_ok=True)
    dossier_heros = dossier_heros or dossier.parent / "_heros"
    dossier_heros.mkdir(parents=True, exist_ok=True)
    reg = req.reglages
    ctx, art, memoire, ajustement = contexte(req)
    if art.pop("_style_md").exists():
        art["style"] = equipe.env.get_template(f"art/styles/{req.hero.style_graphique}.md").render()
    etat = {"statut": "en_cours", "agent": None, "iteration": 0, "iterations_max": reg.iterations_max,
            "scores": [], "cout_eur": 0.0, "cout_texte_eur": 0.0, "cout_images_eur": 0.0}
    nb_max = nb_cases_max(ctx["niveau"])
    cout_image = Config.depuis_env().image_par_image  # pour estimer l'économie du cache

    def etape(agent: str, n: int):
        t = compteur.totaux()
        etat.update(agent=agent, iteration=n, cout_eur=t["cout_eur"], cout_texte_eur=t["cout_texte_eur"],
                    cout_images_eur=t["cout_images_eur"])
        (dossier / "etat.json").write_text(json.dumps(etat, ensure_ascii=False, indent=1), encoding="utf-8")
        afficher(f"  [it {n}/{reg.iterations_max}] {LIBELLES[agent]:<22} coût cumulé {etat['cout_eur']:.3f} €")

    # Planche de référence du héros : une fois par héros, partagée entre toutes les générations.
    fiche = dossier_heros / f"{req.hero.id}-reference.png"
    if not fiche.exists():
        etape("dessinateur", 0)
        equipe.fiche_heros(art, fiche)

    plan = brut = adapte = None
    ills: list = []
    rapport: list[dict] = []
    cache: dict[str, tuple] = {}  # hachage de case -> (illustration, verdict du Gardien)
    remarques: list[Remarque] = []
    a_relancer = list(ORDRE)
    historique: list[tuple[Iteration, dict, object, list, object]] = []

    for n in range(1, reg.iterations_max + 1):
        debut_appels, ti = len(compteur.appels), time.monotonic()
        pour = lambda agent: [r.model_dump() for r in remarques if r.agent_cible == agent]  # noqa: E731
        if "scenariste" in a_relancer:
            etape("scenariste", n)
            plan = equipe.scenariste(ctx, pour("scenariste"), plan)
        if "redacteur" in a_relancer:
            etape("redacteur", n)
            brut = equipe.redacteur(ctx, plan, pour("redacteur"), brut)
        if "adaptateur" in a_relancer:
            etape("adaptateur", n)
            # Texte neuf du Rédacteur, sinon on affine la version adaptée précédente.
            source = brut if "redacteur" in a_relancer else adapte
            adapte = figer_scenes(equipe.adaptateur(ctx, source, pour("adaptateur")), source)
        # Une image par case. Toujours appelé : le cache ne redessine que les cases dont la scène a changé,
        # plus celles que le Relecteur vise explicitement quand il relance le Dessinateur.
        etape("dessinateur", n)
        cases = completer_cases(adapte, plan, nb_max, afficher)
        forcer = cases_visees([r for r in remarques if r.agent_cible == "dessinateur"], cases) \
            if "dessinateur" in a_relancer and n > 1 else set()
        ills, rapport, reprises = illustrer(equipe, ctx, art, cases, [r for r in remarques if r.agent_cible ==
                                            "dessinateur"], forcer, cache, dossier, n, fiche, afficher)
        afficher(f"      Dessinateur : {len(cases)} cases, {len(cases) - reprises} dessinée(s), {reprises} reprise(s) "
                 f"du cache (économie ≈ {reprises * cout_image:.3f} €) ; {len(rapport)} verdict(s) du Gardien")
        etape("relecteur", n)
        evaluation = equipe.relecteur(ctx, plan, adapte, ills, rapport, n, reg.score_min,
                                      [r.model_dump() for r in remarques])
        for v in rapport:
            if not v["conforme"]:
                evaluation.remarques.append(Remarque(
                    critere="ressemblance_heros", agent_cible="dessinateur",
                    probleme=f"{v['id']} : signes manquants ({', '.join(v['signes_manquants'])})",
                    correction=v["correction"] or "Respecter la planche de référence du héros."))

        valide = evaluation.score >= reg.score_min and not evaluation.eliminatoire
        cibles = [] if valide else sorted({r.agent_cible for r in evaluation.remarques}, key=ORDRE.index)
        if not valide and not cibles:  # pas de remarque : on vise le critère le plus faible
            pire = min(CRITERES_MAX, key=lambda k: getattr(evaluation.criteres, k) / CRITERES_MAX[k])
            cibles = [AGENT_PAR_CRITERE[pire]]
        tot = compteur.totaux(debut_appels)
        it = Iteration(n=n, score=evaluation.score, criteres=evaluation.criteres, remarques=evaluation.remarques,
                       agents_relances=cibles if n < reg.iterations_max else [], cout_eur=tot["cout_eur"],
                       duree_s=round(time.monotonic() - ti, 2), appels_ia=tot["appels_ia"], tokens=tot["tokens"],
                       images=tot["images"], cout_texte_eur=tot["cout_texte_eur"],
                       cout_images_eur=tot["cout_images_eur"], images_reutilisees=reprises,
                       economie_cache_eur=round(reprises * cout_image, 4))
        historique.append((it, plan, adapte, [i.model_copy() for i in ills], evaluation))
        etat["scores"].append(evaluation.score)
        drapeau = " ÉLIMINATOIRE" if evaluation.eliminatoire else ""
        afficher(f"  => itération {n} : score {evaluation.score}/100{drapeau} (min {reg.score_min}), "
                 f"{tot['appels_ia']} appels, {tot['cout_eur']:.3f} € (texte {tot['cout_texte_eur']:.3f}, "
                 f"images {tot['cout_images_eur']:.3f})"
                 + (f" ; relance : {', '.join(LIBELLES[c] for c in cibles)}" if cibles and n < reg.iterations_max else ""))
        if valide:
            break
        remarques = evaluation.remarques
        a_relancer = [a for a in ORDRE if any(a in CASCADE[c] for c in cibles)]

    # Meilleure itération : non éliminatoire d'abord, puis meilleur score, puis la plus récente.
    it, plan, texte, ills, evaluation = max(historique, key=lambda h: (not h[4].eliminatoire, h[0].score, h[0].n))
    statut = "pret_a_relire" if evaluation.score >= reg.score_min and not evaluation.eliminatoire else "a_arbitrer"
    for ill in ills:  # l'illustration retenue devient ill-<case>.png
        final = dossier / f"{ill.id}.png"
        if Path(ill.fichier).resolve() != final.resolve():
            shutil.copyfile(ill.fichier, final)
        ill.fichier = chemin_relatif(final)

    etape("archiviste", it.n)
    try:
        nouvelle = equipe.archiviste(ctx, texte)
    except Exception as e:  # la génération n'échoue pas : on garde l'ancienne mémoire et on le signale
        afficher(f"      Archiviste en échec ({e}) : mémoire précédente conservée")
        nouvelle = memoire
    nouvelle.niveau_courant = NiveauCourant(niveau=memoire.niveau_courant.niveau, ajustement=ajustement)

    tot = compteur.totaux()
    chapitre = Chapter(
        titre=texte.titre, accroche=texte.accroche, planches=texte.planches, blocs=texte.blocs, illustrations=ills,
        options_suite=texte.options_suite or plan.get("options_suite", []),
        enigme=texte.enigme or plan.get("enigme"), memoire=nouvelle, evaluation=evaluation,
        generation=Generation(iterations=[h[0] for h in historique], iteration_retenue=it.n, statut=statut,
                              cout_eur=tot["cout_eur"], cout_texte_eur=tot["cout_texte_eur"],
                              cout_images_eur=tot["cout_images_eur"], duree_s=round(time.monotonic() - t0, 2),
                              appels_ia=tot["appels_ia"]))

    ecrire(dossier / "chapter.json", chapitre.model_dump(mode="json"))
    ecrire(dossier / "iterations.json", {
        "iterations": [h[0].model_dump(mode="json") for h in historique], "iteration_retenue": it.n,
        "statut": statut, "reglages": reg.model_dump(), "planche_heros": chemin_relatif(fiche),
        "cout": {"total_eur": tot["cout_eur"], "texte_eur": tot["cout_texte_eur"], "images_eur": tot["cout_images_eur"]},
        "cache_images": {"reutilisees": sum(h[0].images_reutilisees for h in historique),
                         "economie_eur": round(sum(h[0].economie_cache_eur for h in historique), 4)},
        "prompts_de_secours": sorted(equipe.secours_utilises), "appels": compteur.export(),
        "mock": os.environ.get("FABULETTRE_MOCK") == "1"})
    rendre_lettre(req, dossier, afficher)
    etat.update(statut=statut, agent=None, cout_eur=tot["cout_eur"], cout_texte_eur=tot["cout_texte_eur"],
                cout_images_eur=tot["cout_images_eur"])
    ecrire(dossier / "etat.json", etat)
    return chapitre


def ecrire(chemin: Path, data) -> None:
    chemin.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def rendre_lettre(req: ChapterRequest, dossier: Path, afficher=print) -> None:
    """Mise en page A4 (src/layout/rendu.py, creative-director). Un échec ne bloque pas la génération."""
    script = ROOT / "src" / "layout" / "rendu.py"
    if not script.exists():
        return
    ecrire(dossier / "hero.json", req.hero.model_dump(mode="json"))
    cmd = [sys.executable, str(script), "--chapter", str(dossier / "chapter.json"), "--heros",
           str(dossier / "hero.json"), "--numero", str(req.chapitre_numero), "--total", str(req.chapitres_total),
           "--out", str(dossier / "lettre.html")]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        afficher(f"      Mise en page en échec (lettre.html non produite) : {r.stderr.strip()[-300:]}")
