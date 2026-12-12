"""CLI : python -m fabulettre generate --situation leo-ch4 [--choix 1|"idée libre"] [--avis parfait] [--mock]"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import unicodedata
from pathlib import Path

from .agents import Equipe
from .llm import ROOT, Compteur, clients_reels
from .pipeline import generer
from .schemas import ChapterRequest, Choix


def trouver_situation(sid: str) -> Path:
    for base in (ROOT / "data" / "situations", ROOT / "tests" / "fixtures" / "situations"):
        if (base / f"{sid}.json").exists():
            return base / f"{sid}.json"
    raise SystemExit(f"Situation introuvable : data/situations/{sid}.json (ni dans tests/fixtures/situations/)")


def slug(texte: str, n: int = 32) -> str:
    t = unicodedata.normalize("NFKD", texte).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:n].strip("-") or "choix"


def appliquer_choix(req: ChapterRequest, choix: str) -> str:
    """`1`, `2`… = option proposée par son numéro ; texte d'une option = option ; sinon idée libre.
    Renvoie le suffixe du dossier de sortie."""
    choix = choix.strip()
    if choix.isdigit():
        i = int(choix)
        if not 1 <= i <= len(req.options_proposees):
            raise SystemExit(f"--choix {i} : la situation propose {len(req.options_proposees)} option(s)")
        req.choix = Choix(type="option", valeur=req.options_proposees[i - 1])
        return f"option{i}"
    for i, opt in enumerate(req.options_proposees, 1):
        if opt.lower() == choix.lower():
            req.choix = Choix(type="option", valeur=opt)
            return f"option{i}"
    req.choix = Choix(type="idee_libre", valeur=choix)
    return slug(choix)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="fabulettre", description="Génère le chapitre suivant d'une histoire.")
    sous = ap.add_subparsers(dest="cmd", required=True)
    g = sous.add_parser("generate", help="générer un chapitre à partir d'une situation")
    g.add_argument("--situation", required=True, help="id de data/situations/<id>.json (ex. leo-ch4)")
    g.add_argument("--choix", help="numéro d'option (1, 2…) ou idée libre entre guillemets")
    g.add_argument("--avis", choices=["trop_facile", "parfait", "trop_dur"])
    g.add_argument("--mock", action="store_true", help="faux clients, sans réseau ni clé (démo de secours)")
    g.add_argument("--score-min", type=int)
    g.add_argument("--iterations-max", type=int)
    g.add_argument("--out", type=Path, default=ROOT / "out", help="dossier racine des sorties (défaut : out/)")
    a = ap.parse_args(argv)

    chemin = trouver_situation(a.situation)
    req = ChapterRequest.model_validate_json(chemin.read_text(encoding="utf-8"))
    dossier_nom = a.situation
    if a.choix:
        dossier_nom += "-" + appliquer_choix(req, a.choix)
    if a.avis:
        req.avis = a.avis
    if a.score_min is not None:
        req.reglages.score_min = a.score_min
    if a.iterations_max is not None:
        req.reglages.iterations_max = a.iterations_max

    compteur = Compteur()
    if a.mock:
        from .mock import MockImage, MockText
        os.environ["FABULETTRE_MOCK"] = "1"
        texte = MockText(req, compteur, delai=float(os.environ.get("MOCK_DELAY_S", "0.2")))
        image = MockImage(req, compteur)
    else:
        try:
            texte, image = clients_reels(compteur)
        except RuntimeError as e:
            raise SystemExit(f"{e}")
    equipe = Equipe(texte, image)
    dossier = a.out / dossier_nom

    h = req.hero
    print(f"Fabulettre : {h.prenom} ({h.niveau}, {h.univers}, {h.style_graphique}), chapitre "
          f"{req.chapitre_numero}/{req.chapitres_total}{'  [MOCK]' if a.mock else ''}")
    print(f"  choix : {req.choix.valeur if req.choix else '—'} | avis : {req.avis or '—'} | "
          f"score min {req.reglages.score_min}, {req.reglages.iterations_max} itérations max")
    ch = generer(req, equipe, compteur, dossier, a.out / "_heros")
    if equipe.secours_utilises:
        print(f"  ! prompts de secours utilisés (fichiers absents) : {', '.join(sorted(equipe.secours_utilises))}")
    gen = ch.generation
    print(f"\n« {ch.titre} » : score {ch.evaluation.score}/100, statut {gen.statut}, itération retenue "
          f"{gen.iteration_retenue}/{len(gen.iterations)}")
    print(f"  scores : {' -> '.join(str(i.score) for i in gen.iterations)} | {gen.appels_ia} appels d'IA | "
          f"{gen.cout_eur:.3f} € | {gen.duree_s:.1f} s")
    print(f"  sorties : {dossier}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
