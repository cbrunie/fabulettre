"""Rendu de la lettre A4 Fabulettre en planches de BD (Chapter JSON + Hero JSON -> HTML autonome).

Usage :
    python src/layout/rendu.py                      # exemple Léo -> src/layout/apercu_bd_medieval.html
    python src/layout/rendu.py --chapter out/leo-ch4/chapter.json --heros out/leo-ch4/hero.json \
        --numero 4 --total 12 --out out/leo-ch4/lettre.html [--theme espace]

Source : `chapter.planches[].cases[]` (docs/CONTRATS.md, « Découpage BD »). Ancien format sans
`planches` : repli sur `chapter.blocs`, répartis automatiquement en cases.
Thème : dossier `src/layout/themes/<univers>/` choisi d'après `hero.univers` (voir themes/README.md).

Fonctions utiles au pipeline (avant de dessiner) :
    consignes_cases(chapter) -> {illustration_id: {"format": "16:9", "orientation": "paysage",
                                                   "zone_libre": "haut"}}
    Le Dessinateur reçoit ainsi le format exact de la case et la zone à laisser libre pour les bulles.

Propriétaire : creative-director. Licence MIT.
"""
from __future__ import annotations

import argparse
import base64
import json
import math
import os
import re
import sys
import unicodedata
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape

ICI = Path(__file__).resolve().parent
RACINE = ICI.parent.parent
THEMES = ICI / "themes"
THEME_PAR_DEFAUT = "aventure"
TAILLES_ENFANT = {"CP_debut": 24, "CP": 22, "CE1": 20, "CE2": 18, "CM1": 16, "CM2": 14}
TAILLES_RECIT = {"CP_debut": 13, "CP": 13, "CE1": 12, "CE2": 12, "CM1": 12, "CM2": 12}
ORDRE_PAR_DEFAUT = ["CP_debut", "CP", "CE1", "CE2", "CM1", "CM2"]
PAGES_MAX = 3

# --- Gabarits de pages ----------------------------------------------------------
# Pour chaque gabarit : format d'image de chaque case selon le nombre de cases (ordre de lecture).
# Les grilles CSS correspondantes sont dans bd.css (.grille--<nom>.n<k>), réglées pour que la
# case ait à peu près ce rapport largeur/hauteur à l'impression.
GABARITS: dict[str, dict[int, list[str]]] = {
    "ouverture":     {1: ["4:3"], 2: ["16:9", "21:9"], 3: ["16:9", "4:3", "4:3"]},
    "pleine-page":   {1: ["3:4"]},
    "2-cases":       {2: ["4:3", "4:3"]},
    "3-cases":       {3: ["4:3", "3:4", "3:4"]},
    "4-cases":       {4: ["21:9", "1:1", "1:1", "21:9"]},
    "5-cases-strip": {5: ["1:1", "1:1", "21:9", "1:1", "1:1"]},
    "6-cases":       {6: ["1:1"] * 6},
    "choc":          {2: ["21:9", "4:3"], 3: ["4:3", "4:3", "16:9"], 4: ["1:1", "1:1", "1:1", "16:9"],
                      5: ["4:3", "4:3", "4:3", "4:3", "16:9"]},
    "strip-fin":     {1: ["21:9"], 2: ["4:3", "4:3"], 3: ["1:1", "1:1", "1:1"]},
}
ALIAS_GABARITS = {
    "case-choc": "choc", "diagonale": "choc", "debordante": "choc", "moment-choc": "choc",
    "pleine": "pleine-page", "1-case": "pleine-page", "2": "2-cases", "3": "3-cases", "4": "4-cases",
    "5-cases": "5-cases-strip", "strip": "5-cases-strip", "5": "5-cases-strip", "6": "6-cases",
    "couverture": "ouverture", "une": "ouverture", "fin": "strip-fin",
}
AUTO_PAR_NOMBRE = {1: "pleine-page", 2: "2-cases", 3: "3-cases", 4: "4-cases", 5: "5-cases-strip", 6: "6-cases"}
ORIENTATION = {"21:9": "paysage", "16:9": "paysage", "4:3": "paysage", "1:1": "carre", "3:4": "portrait"}
ZONES = {"haut", "bas", "gauche", "droite", "haut-gauche", "haut-droite", "bas-gauche", "bas-droite"}
TYPES_BULLE = {"parole": "parole", "dit": "parole", "pensee": "pensee", "pense": "pensee", "cri": "cri",
               "crie": "cri", "hurle": "cri", "chuchote": "chuchote", "chuchotement": "chuchote", "murmure": "chuchote"}


def _slug(texte: str) -> str:
    t = unicodedata.normalize("NFD", str(texte or "")).encode("ascii", "ignore").decode().lower().strip()
    return re.sub(r"[\s_]+", "-", t)


def nom_gabarit(nom: str, nb: int) -> str:
    """Gabarit demandé s'il accepte ce nombre de cases, sinon gabarit automatique."""
    g = _slug(nom)
    g = ALIAS_GABARITS.get(g, g)
    if g in GABARITS and nb in GABARITS[g]:
        return g
    return AUTO_PAR_NOMBRE.get(nb, "6-cases")


# --- Niveaux --------------------------------------------------------------------
def _charger_niveaux() -> dict:
    chemin = RACINE / "data" / "niveaux.json"
    if not chemin.exists():
        return {}
    data = json.loads(chemin.read_text(encoding="utf-8"))
    return data if isinstance(data, dict) else {}


def niveau_applique(niveau: str, ajustement: int = 0) -> str:
    """Niveau appliqué = ordre[index(niveau) + ajustement] (data/niveaux.json, regles_avis)."""
    ordre = _charger_niveaux().get("ordre") or ORDRE_PAR_DEFAUT
    if niveau not in ordre:
        return niveau
    i = min(max(ordre.index(niveau) + int(ajustement or 0), 0), len(ordre) - 1)
    return ordre[i]


def tailles(niveau: str, ajustement: int = 0) -> tuple[float, float]:
    """(taille des répliques de l'enfant, taille du récit) en pt, pour le niveau appliqué."""
    n = niveau_applique(niveau, ajustement)
    p = (_charger_niveaux().get("niveaux") or {}).get(n) or {}
    return (float(p.get("taille_police_enfant_pt") or TAILLES_ENFANT.get(n, 18)),
            float(p.get("taille_police_recit_pt") or TAILLES_RECIT.get(n, 12)))


def taille_enfant(niveau: str, ajustement: int = 0) -> float:  # compatibilité v1
    return tailles(niveau, ajustement)[0]


# --- Formes ---------------------------------------------------------------------
def points_etoile(n: int = 24, r_ext: float = 96, r_int: float = 84, c: float = 100) -> str:
    """Badge étoile à bord dentelé (DA : badges « étoile »), coordonnées SVG."""
    pts = []
    for k in range(2 * n):
        r = r_ext if k % 2 == 0 else r_int
        a = math.pi * k / n - math.pi / 2
        pts.append(f"{c + r * math.cos(a):.1f},{c + r * math.sin(a):.1f}")
    return " ".join(pts)


def polygone_cri(n: int = 18) -> str:
    """Contour d'éclat irrégulier pour les bulles de cri (clip-path CSS, en %)."""
    pts = []
    for k in range(2 * n):
        ext = k % 2 == 0
        r = (50 if ext else 41) - (3 if ext and k % 4 == 0 else 0)
        a = math.pi * k / n - math.pi / 2
        pts.append(f"{50 + r * math.cos(a):.1f}% {50 + r * math.sin(a):.1f}%")
    return "polygon(" + ", ".join(pts) + ")"


# --- Thèmes ---------------------------------------------------------------------
def _data_uri(fichier: Path) -> str:
    mime = {".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
            ".webp": "image/webp"}.get(fichier.suffix.lower(), "application/octet-stream")
    return f"data:{mime};base64,{base64.b64encode(fichier.read_bytes()).decode()}"


def _inliner_urls(css: str, dossier: Path) -> str:
    """url(fichier.svg) relatifs au dossier du thème -> data URI (la lettre reste un fichier autonome)."""
    def remplacer(m: re.Match) -> str:
        cible = m.group(2).strip()
        if cible.startswith(("data:", "http:", "https:", "#")):
            return m.group(0)
        f = (dossier / cible).resolve()
        return f'url("{_data_uri(f)}")' if f.is_file() and dossier.resolve() in f.parents else m.group(0)
    return re.sub(r"""url\((['"]?)([^'")]+)\1\)""", remplacer, css)


def themes_disponibles() -> dict[str, dict]:
    """{nom_dossier: theme.json (ou {})} pour chaque dossier de thèmes contenant un theme.css."""
    res = {}
    if THEMES.is_dir():
        for d in sorted(THEMES.iterdir()):
            if (d / "theme.css").is_file():
                meta = {}
                if (d / "theme.json").is_file():
                    meta = json.loads((d / "theme.json").read_text(encoding="utf-8"))
                res[d.name] = meta
    return res


def choisir_theme(univers: str | None, force: str | None = None) -> str | None:
    themes = themes_disponibles()
    for cand in (force, univers):
        if not cand:
            continue
        s = _slug(cand).replace("-", "_")
        for nom, meta in themes.items():
            alias = {_slug(a).replace("-", "_") for a in meta.get("univers", [])}
            if s == nom or s in alias:
                return nom
    return THEME_PAR_DEFAUT if THEME_PAR_DEFAUT in themes else next(iter(themes), None)


def charger_theme(nom: str | None) -> tuple[str, dict]:
    """(CSS inliné du thème, textes du thème). Tous les *.css du dossier, theme.css en premier."""
    if not nom:
        return "", {}
    d = THEMES / nom
    fichiers = [d / "theme.css"] + sorted(f for f in d.glob("*.css") if f.name != "theme.css")
    css = "\n".join(_inliner_urls(f.read_text(encoding="utf-8"), d) for f in fichiers)
    return css, themes_disponibles().get(nom, {})


TEXTES_PAR_DEFAUT = {
    "nom": "Aventure",
    "surtitre": "Les aventures de",
    "titre_choix": "À toi de choisir la suite !",
    "consigne_choix": "Coche une case.",
    "mon_idee": "Mon idée :",
    "titre_avis": "Cette lettre, c'était…",
    "titre_enigme": "Énigme",
    "retour": "Montre tes réponses à ton parent : il nous les envoie, et la lettre suivante arrive !",
    "legende_parent": "Le parent lit les cadres du récit.",
    "legende_enfant": "Toi, tu lis les bulles marquées",
    "dessin": "Dessine ce qui va se passer.",
}


# --- Normalisation du découpage --------------------------------------------------
def _resoudre_image(ill_id: str, illustrations: dict, sortie: Path, base: Path | None) -> str | None:
    candidats = []
    fichier = (illustrations.get(ill_id) or {}).get("fichier")
    if fichier:
        p = Path(fichier)
        candidats += [p] if p.is_absolute() else [RACINE / p, *( [base / p] if base else [])]
        if base:
            candidats.append(base / p.name)
    if base and ill_id:
        candidats += [base / f"{ill_id}.png", base / f"{ill_id}.jpg"]
    for c in candidats:
        if c.is_file():
            return os.path.relpath(c.resolve(), sortie.parent).replace(os.sep, "/")
    return None


def typo(texte: str) -> str:
    """Typographie française : espace fine insécable avant ? ! ; et insécable avant : et dans « ».
    Évite un « ? » seul en début de ligne dans une bulle."""
    t = re.sub(r"\s+([?!;])", "\u202f\\1", str(texte or "").strip())
    t = re.sub(r"\s+:", "\u00a0:", t)
    t = t.replace("'", "\u2019")
    return t.replace("« ", "«\u00a0").replace(" »", "\u00a0»")


def _bulle(b: dict, heros: dict, i: int, zone: str) -> dict | None:
    texte = typo(b.get("texte"))
    if not texte:
        return None
    prenom = heros.get("prenom", "")
    co = [c for c in heros.get("co_lecteurs") or []]
    voix = b.get("voix") or "enfant"
    personnage = b.get("personnage") or ""
    lecteur = b.get("lecteur") or (personnage if personnage in co else prenom) if voix == "enfant" else None
    role = "heros" if voix == "enfant" and lecteur == prenom else ("co" if voix == "enfant" else "adulte")
    vertical = "haut" if zone.startswith("bas") else "bas"
    cote = "gauche" if i % 2 == 0 else "droite"
    if zone.endswith("droite"):
        cote = "droite"
    elif zone.endswith("gauche"):
        cote = "gauche"
    queue = _slug(b.get("queue") or f"{vertical}-{cote}")
    return {"texte": texte, "personnage": personnage, "lecteur": lecteur, "role": role,
            "type": TYPES_BULLE.get(_slug(b.get("type") or "parole"), "parole"),
            "cote": cote, "queue": queue}


def _case(c: dict, k: int, heros: dict, illustrations: dict, sortie: Path, base: Path | None) -> dict:
    cid = c.get("id") or f"c{k}"
    ill_id = c.get("illustration_id") or f"ill-{cid}"
    zone = _slug(c.get("zone_bulles") or c.get("zone_libre") or "haut")
    zone = zone if zone in ZONES else "haut"
    bulles = [x for x in (_bulle(b, heros, i, zone) for i, b in enumerate(c.get("bulles") or [])) if x]
    pos_cart = _slug(c.get("cartouche_position") or "haut")
    defaut_ono = "bas-droite"
    if bulles and zone.startswith("bas"):
        defaut_ono = "haut-droite" if not c.get("cartouche") else "milieu-droite"
    pos_ono = _slug(c.get("onomatopee_position") or defaut_ono)
    return {"id": cid, "illustration_id": ill_id, "scene": c.get("scene") or "",
            "cadrage": str(c.get("cadrage") or "").replace("_", " "),
            "src": _resoudre_image(ill_id, illustrations, sortie, base),
            "cartouche": typo(c.get("cartouche")), "cartouche_position": pos_cart,
            "bulles": bulles, "zone": zone, "onomatopee": str(c.get("onomatopee") or "").strip(),
            "onomatopee_position": pos_ono, "k": k}


def planches_depuis_blocs(chapter: dict) -> list[dict]:
    """Ancien format : un récit parent ouvre une case, les répliques suivantes y deviennent des bulles
    (2 au plus par case). Les illustrations existantes sont réparties sur les cases."""
    cases: list[dict] = []
    for b in chapter.get("blocs") or []:
        if b.get("voix") == "parent" or not cases or len(cases[-1]["bulles"]) >= 2:
            cases.append({"cartouche": "", "bulles": []})
        if b.get("voix") == "parent":
            cases[-1]["cartouche"] = (cases[-1]["cartouche"] + " " + b.get("texte", "")).strip()
        else:
            cases[-1]["bulles"].append(dict(b))
    ills = [i for i in chapter.get("illustrations") or [] if i.get("id")]
    n, m = len(cases), len(ills)
    for j, ill in enumerate(ills[:n]):
        idx = min(n - 1, round(j * n / m)) if m else 0
        cases[idx]["illustration_id"] = ill["id"]
        cases[idx]["scene"] = ill.get("scene", "")
    for k, c in enumerate(cases, 1):
        c["id"] = f"c{k}"
        c.setdefault("illustration_id", f"sans-image-c{k}")
    if not cases:
        return []
    n_une = min(3, max(1, len(cases) - 2))
    planches = [{"page": 1, "gabarit": "ouverture", "cases": cases[:n_une]}]
    reste = cases[n_une:]
    taille = 6 if len(reste) <= 6 else max(3, math.ceil(len(reste) / 2))
    for i in range(0, len(reste), taille):
        planches.append({"page": len(planches) + 1, "gabarit": "", "cases": reste[i:i + taille]})
    return planches


def paginer(chapter: dict, heros: dict, sortie: Path, base: Path | None) -> dict:
    """Couverture (gabarit « ouverture »), pages de planches, dernière page (avec strip final éventuel)."""
    brutes = chapter.get("planches") or planches_depuis_blocs(chapter)
    brutes = sorted((dict(p) for p in brutes if p.get("cases")), key=lambda p: p.get("page") or 0)
    illustrations = {i.get("id"): i for i in chapter.get("illustrations") or [] if i.get("id")}
    k = 0
    planches = []
    for p in brutes:
        cases = []
        for c in p["cases"]:
            k += 1
            cases.append(_case(c, k, heros, illustrations, sortie, base))
        planches.append({"gabarit": _slug(p.get("gabarit") or ""), "cases": cases})
    if not planches:
        return {"couverture": [], "pages": [], "strip_fin": None}

    premiere = planches.pop(0)
    if ALIAS_GABARITS.get(premiere["gabarit"], premiere["gabarit"]) == "ouverture":
        couverture, reste = premiere["cases"][:3], premiere["cases"][3:]
        if reste:
            planches.insert(0, {"gabarit": "", "cases": reste})
    else:
        couverture = premiere["cases"][:1]
        if premiere["cases"][1:]:
            planches.insert(0, {"gabarit": premiere["gabarit"], "cases": premiere["cases"][1:]})
    # au plus 6 cases par page : une planche trop longue est coupée en deux
    pages = []
    for p in planches:
        cs = p["cases"]
        while len(cs) > 6:
            pages.append({"gabarit": "", "cases": cs[:math.ceil(len(cs) / 2)]})
            cs = cs[math.ceil(len(cs) / 2):]
        pages.append({"gabarit": p["gabarit"], "cases": cs})
    strip_fin = None
    if pages and (_slug(pages[-1]["gabarit"]) in ("strip-fin", "fin")
                  or (len(pages) + 2 > PAGES_MAX and len(pages[-1]["cases"]) <= 3)):
        strip_fin = pages.pop()
        strip_fin["gabarit"] = "strip-fin"
    for p in pages:
        p["gabarit"] = nom_gabarit(p["gabarit"], len(p["cases"]))
    total = 2 + len(pages)
    if total > PAGES_MAX:
        print(f"Attention : la lettre fait {total} pages A4 (cible : {PAGES_MAX} au plus).", file=sys.stderr)
    _formats(couverture, "ouverture")
    for p in pages:
        _formats(p["cases"], p["gabarit"])
    if strip_fin:
        _formats(strip_fin["cases"], "strip-fin")
    return {"couverture": couverture, "pages": pages, "strip_fin": strip_fin}


def _formats(cases: list[dict], gabarit: str) -> None:
    fmts = GABARITS.get(gabarit, {}).get(len(cases)) or ["4:3"] * len(cases)
    for i, (c, f) in enumerate(zip(cases, fmts)):
        c["format"], c["orientation"], c["slot"] = f, ORIENTATION[f], "abcdef"[i]
    if gabarit == "choc" and cases:
        cases[-1]["choc"] = True


def consignes_cases(chapter: dict, heros: dict | None = None) -> dict[str, dict]:
    """Pour le Dessinateur : {illustration_id: {format, orientation, zone_libre}}, calculé comme la mise en page."""
    heros = heros or {}
    plan = paginer(chapter, heros, ICI / "_consignes.html", None)
    toutes = plan["couverture"] + [c for p in plan["pages"] for c in p["cases"]] + \
        (plan["strip_fin"]["cases"] if plan["strip_fin"] else [])
    return {c["illustration_id"]: {"format": c["format"], "orientation": c["orientation"], "zone_libre": c["zone"]}
            for c in toutes}


# --- Rendu ----------------------------------------------------------------------
def rendre_lettre(chapter: dict, heros: dict, sortie: Path, chapitre_numero=None, chapitres_total=None,
                  theme: str | None = None, base: Path | None = None) -> str:
    """Écrit la lettre HTML autonome. `base` : dossier du chapter.json (pour retrouver les images)."""
    sortie = Path(sortie).resolve()
    memoire = chapter.get("memoire") or {}
    nc = memoire.get("niveau_courant") or {}
    niveau = nc.get("niveau") or heros.get("niveau") or heros.get("classe") or "CE1"
    t_enfant, t_recit = tailles(niveau, nc.get("ajustement") or 0)
    nom_theme = choisir_theme(heros.get("univers"), theme)
    css_theme, meta = charger_theme(nom_theme)
    textes = {**TEXTES_PAR_DEFAUT, **(meta.get("textes") or {})}
    css = "\n".join([(RACINE / "brand" / "tokens.css").read_text(encoding="utf-8"),
                     (ICI / "bd.css").read_text(encoding="utf-8"), css_theme])
    numero = chapitre_numero or chapter.get("chapitre_numero") or 1
    plan = paginer(chapter, heros, sortie, Path(base).resolve() if base else None)
    env = Environment(loader=FileSystemLoader(ICI), autoescape=select_autoescape(["j2", "html"]),
                      trim_blocks=True, lstrip_blocks=True)
    env.filters["typo"] = typo
    html = env.get_template("lettre_bd.html.j2").render(
        chapter=chapter, heros=heros, plan=plan, textes=textes, theme=nom_theme or "aucun",
        chapitre_numero=numero, chapitres_total=chapitres_total or chapter.get("chapitres_total"),
        taille_enfant_pt=t_enfant, taille_recit_pt=t_recit, css=css,
        etoile_points=points_etoile(), etoile_badge=points_etoile(16, 96, 74), cri_polygone=polygone_cri(),
        code_lettre=f"{_slug(heros.get('id') or heros.get('prenom') or 'X').upper()}-{int(numero):02d}",
    )
    sortie.parent.mkdir(parents=True, exist_ok=True)
    sortie.write_text(html, encoding="utf-8")
    return html


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--chapter", default=str(ICI / "exemple_chapter_bd.json"))
    ap.add_argument("--heros", default=str(ICI / "exemple_heros.json"))
    ap.add_argument("--numero", type=int, default=None)
    ap.add_argument("--total", type=int, default=None)
    ap.add_argument("--out", default=str(ICI / "apercu_bd_medieval.html"))
    ap.add_argument("--theme", default=None, help="force un thème (nom de dossier de src/layout/themes/)")
    a = ap.parse_args()
    chemin = Path(a.chapter)
    chapter = json.loads(chemin.read_text(encoding="utf-8"))
    heros = json.loads(Path(a.heros).read_text(encoding="utf-8"))
    rendre_lettre(chapter, heros, Path(a.out), a.numero, a.total, theme=a.theme, base=chemin.resolve().parent)
    print(f"Lettre écrite : {a.out}")


if __name__ == "__main__":
    main()
