"""Rendu de la lettre A4 Fabulettre (Chapter JSON + Hero JSON -> HTML autonome).

Usage :
    python src/layout/rendu.py                      # exemple -> src/layout/apercu.html
    python src/layout/rendu.py --chapter out/leo/ch4/chapter.json --heros data/heros/leo.json \
        --numero 4 --total 12 --out out/leo/ch4/lettre.html

Propriétaire : creative-director. Licence MIT.
"""
from __future__ import annotations

import argparse
import json
import math
import os
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape

ICI = Path(__file__).resolve().parent
RACINE = ICI.parent.parent
TAILLES_PAR_DEFAUT = {"CP": 20, "CE1": 18, "CE2": 16, "CM1": 15, "CM2": 14}
ORDRE_NIVEAUX = ["CP", "CE1", "CE2", "CM1", "CM2"]


def _charger_niveaux() -> dict:
    chemin = RACINE / "data" / "niveaux.json"
    if not chemin.exists():
        return {}
    data = json.loads(chemin.read_text(encoding="utf-8"))
    return data.get("niveaux", data) if isinstance(data, dict) else {}


def taille_enfant(niveau: str, ajustement: int = 0) -> float:
    """Taille des répliques de l'enfant (pt). « Trop dur » (-1) prend la taille du niveau inférieur."""
    niveaux = _charger_niveaux()

    def taille(n: str) -> float:
        p = niveaux.get(n) or {}
        return float(p.get("taille_police_enfant_pt") or TAILLES_PAR_DEFAUT.get(n, 18))

    t = taille(niveau)
    if ajustement and niveau in ORDRE_NIVEAUX:
        i = min(max(ORDRE_NIVEAUX.index(niveau) - ajustement, 0), len(ORDRE_NIVEAUX) - 1)
        t = max(t, taille(ORDRE_NIVEAUX[i])) if ajustement < 0 else t
    return t


def points_etoile(n: int = 24, r_ext: float = 96, r_int: float = 84, c: float = 100) -> str:
    """Badge étoile à bord dentelé (DA : badges « étoile »)."""
    pts = []
    for k in range(2 * n):
        r = r_ext if k % 2 == 0 else r_int
        a = math.pi * k / n - math.pi / 2
        pts.append(f"{c + r * math.cos(a):.1f},{c + r * math.sin(a):.1f}")
    return " ".join(pts)


def rendre_lettre(chapter: dict, heros: dict, sortie: Path, chapitre_numero=None, chapitres_total=None) -> str:
    sortie = Path(sortie).resolve()
    memoire = chapter.get("memoire") or {}
    niveau_courant = memoire.get("niveau_courant") or {}
    niveau = niveau_courant.get("niveau") or heros.get("niveau") or heros.get("classe") or "CE1"

    illustrations = []
    for ill in chapter.get("illustrations") or []:
        ill = dict(ill)
        fichier = ill.get("fichier")
        src = None
        if fichier:
            p = Path(fichier)
            p = p if p.is_absolute() else RACINE / p
            if p.exists():
                src = os.path.relpath(p, sortie.parent)
        ill["src"] = src
        illustrations.append(ill)

    css = (RACINE / "brand" / "tokens.css").read_text(encoding="utf-8") + "\n" + \
        (ICI / "lettre.css").read_text(encoding="utf-8")
    numero = chapitre_numero or chapter.get("chapitre_numero") or 1
    env = Environment(loader=FileSystemLoader(ICI), autoescape=select_autoescape(["j2", "html"]))
    html = env.get_template("lettre.html.j2").render(
        chapter=chapter, heros=heros, illustrations=illustrations,
        chapitre_numero=numero, chapitres_total=chapitres_total or chapter.get("chapitres_total"),
        taille_enfant_pt=taille_enfant(niveau, niveau_courant.get("ajustement") or 0),
        css=css, etoile_points=points_etoile(),
        code_lettre=f"{heros.get('id', heros.get('prenom', 'X')).upper()}-{int(numero):02d}",
    )
    sortie.parent.mkdir(parents=True, exist_ok=True)
    sortie.write_text(html, encoding="utf-8")
    return html


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--chapter", default=ICI / "exemple_chapter.json")
    ap.add_argument("--heros", default=ICI / "exemple_heros.json")
    ap.add_argument("--numero", type=int, default=None)
    ap.add_argument("--total", type=int, default=None)
    ap.add_argument("--out", default=ICI / "apercu.html")
    a = ap.parse_args()
    chapter = json.loads(Path(a.chapter).read_text(encoding="utf-8"))
    heros = json.loads(Path(a.heros).read_text(encoding="utf-8"))
    if Path(a.chapter) == ICI / "exemple_chapter.json":   # exemple : situation « Léo, chapitre 4 » du brief
        a.numero, a.total = a.numero or 4, a.total or 12
    rendre_lettre(chapter, heros, Path(a.out), a.numero, a.total)
    print(f"Lettre écrite : {a.out}")


if __name__ == "__main__":
    main()
