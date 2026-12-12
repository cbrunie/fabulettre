"""La boucle de génération d'un chapitre.

Scénariste -> Rédacteur -> Adaptateur -> Dessinateur (planche du héros générée une fois, réutilisée)
-> Gardien du héros (corrige sur place une illustration où manque un signe distinctif) -> Relecteur.
Si score < score_min ou éliminatoire : on relance SEULEMENT les agents visés par `agent_cible`
(+ leurs dépendants : un nouveau plan impose de réécrire, un nouveau texte impose de réadapter),
avec leurs remarques. On garde la meilleure itération, puis l'Archiviste met la mémoire à jour.
Une génération n'échoue pas : faute de score suffisant, statut `a_arbitrer` (relais au gestionnaire).
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

from .agents import ROOT, Equipe, AGENT_PAR_CRITERE, fiche_canon, lire_texte, parametres_niveau, proches_canon
from .llm import Compteur
from .schemas import (CRITERES_MAX, ChapterRequest, Chapter, Generation, Iteration, Memoire, NiveauCourant,
                      Remarque)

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


def scenes_du_plan(plan: dict, nb: int, texte) -> list[dict]:
    """Scènes à illustrer : `illustrations` ou `scenes` du plan ; à défaut, découpe du récit."""
    brutes = plan.get("illustrations") or plan.get("scenes") or []
    scenes = []
    for s in brutes:
        if isinstance(s, str):
            s = {"scene": s}
        desc = s.get("scene") or s.get("description") or s.get("prompt") or ""
        if desc:
            scenes.append({**s, "scene": desc})
    if not scenes:
        recits = [b.texte for b in texte.blocs if b.voix == "parent"] or [texte.accroche]
        pas = max(1, len(recits) // nb)
        scenes = [{"scene": r} for r in recits[::pas]]
    return scenes[:nb]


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
           "univers": hero.univers, "bible_univers": lire_texte(ROOT / "data" / "univers" / f"{hero.univers}.md")}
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
            "scores": [], "cout_eur": 0.0}

    def etape(agent: str, n: int):
        etat.update(agent=agent, iteration=n, cout_eur=compteur.totaux()["cout_eur"])
        (dossier / "etat.json").write_text(json.dumps(etat, ensure_ascii=False, indent=1), encoding="utf-8")
        afficher(f"  [it {n}/{reg.iterations_max}] {LIBELLES[agent]:<22} coût cumulé {etat['cout_eur']:.3f} €")

    # Planche de référence du héros : une fois par héros, partagée entre toutes les générations.
    fiche = dossier_heros / f"{req.hero.id}-reference.png"
    if not fiche.exists():
        etape("dessinateur", 0)
        equipe.fiche_heros(art, fiche)

    plan = brut = adapte = None
    ills: list = []
    rapport: list[dict] = []  # conservé tel quel si le Dessinateur n'est pas relancé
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
            adapte = equipe.adaptateur(ctx, brut if "redacteur" in a_relancer else adapte, pour("adaptateur"))
        if "dessinateur" in a_relancer:
            etape("dessinateur", n)
            scenes = scenes_du_plan(plan, ctx["niveau"].get("nb_illustrations", 2), adapte)
            ills = equipe.dessinateur(art, scenes, pour("dessinateur"), dossier, n, fiche)

            etape("gardien_heros", n)
            rapport = []
            for ill in ills:
                verdict = equipe.gardien(ctx, art, ill, fiche)
                if not verdict["conforme"]:  # renvoi immédiat au Dessinateur, une fois
                    afficher(f"      Gardien : {ill.id} sans « {', '.join(verdict['signes_manquants'])} » -> correction")
                    etape("dessinateur", n)
                    equipe.corriger(art, ill, fiche, [{"probleme": "Signes manquants : " + ", ".join(
                        verdict["signes_manquants"]), "correction": verdict["correction"]}],
                        dossier / f"{ill.id}-it{n}-corr.png")
                    verdict = equipe.gardien(ctx, art, ill, fiche)
                rapport.append(verdict)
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
                       images=tot["images"])
        historique.append((it, plan, adapte, [i.model_copy() for i in ills], evaluation))
        etat["scores"].append(evaluation.score)
        drapeau = " ÉLIMINATOIRE" if evaluation.eliminatoire else ""
        afficher(f"  => itération {n} : score {evaluation.score}/100{drapeau} (min {reg.score_min}), "
                 f"{tot['appels_ia']} appels, {tot['cout_eur']:.3f} €"
                 + (f" ; relance : {', '.join(LIBELLES[c] for c in cibles)}" if cibles and n < reg.iterations_max else ""))
        if valide:
            break
        remarques = evaluation.remarques
        a_relancer = [a for a in ORDRE if any(a in CASCADE[c] for c in cibles)]

    # Meilleure itération : non éliminatoire d'abord, puis meilleur score, puis la plus récente.
    it, plan, texte, ills, evaluation = max(historique, key=lambda h: (not h[4].eliminatoire, h[0].score, h[0].n))
    statut = "pret_a_relire" if evaluation.score >= reg.score_min and not evaluation.eliminatoire else "a_arbitrer"
    for ill in ills:  # l'illustration retenue devient ill-<k>.png
        final = dossier / f"{ill.id}.png"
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
        titre=texte.titre, accroche=texte.accroche, blocs=texte.blocs, illustrations=ills,
        options_suite=texte.options_suite or plan.get("options_suite", []),
        enigme=texte.enigme or plan.get("enigme"), memoire=nouvelle, evaluation=evaluation,
        generation=Generation(iterations=[h[0] for h in historique], iteration_retenue=it.n, statut=statut,
                              cout_eur=tot["cout_eur"], duree_s=round(time.monotonic() - t0, 2),
                              appels_ia=tot["appels_ia"]))

    ecrire(dossier / "chapter.json", chapitre.model_dump(mode="json"))
    ecrire(dossier / "iterations.json", {
        "iterations": [h[0].model_dump(mode="json") for h in historique], "iteration_retenue": it.n,
        "statut": statut, "reglages": reg.model_dump(), "planche_heros": chemin_relatif(fiche),
        "prompts_de_secours": sorted(equipe.secours_utilises), "appels": compteur.export(),
        "mock": os.environ.get("FABULETTRE_MOCK") == "1"})
    rendre_lettre(req, dossier, afficher)
    etat.update(statut=statut, agent=None, cout_eur=tot["cout_eur"])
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
