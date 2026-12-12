"""Cases factices pour la démonstration de la mise en page BD (aucune image de marque, aucune photo).

Aplats de couleur, silhouettes au trait noir, zone libre laissée pour les bulles (comme le demande
le prompt du Dessinateur) et une petite légende « case c3 · plan large ».

Usage :
    python src/layout/demo/generer_cases_factices.py src/layout/exemple_chapter_bd.json medieval
    python src/layout/demo/generer_cases_factices.py src/layout/exemple_chapter_bd_espace.json espace

Propriétaire : creative-director. Licence MIT.
"""
from __future__ import annotations

import json
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI.parent))
import rendu  # noqa: E402

ENCRE = (4, 7, 10)
PALETTES = {
    "medieval": {"ciel": (246, 226, 170), "fond": (190, 196, 205), "sol": (160, 140, 118),
                 "persos": [(255, 95, 0), (24, 200, 208), (120, 110, 100), (252, 219, 1)], "deco": "creneaux"},
    "espace": {"ciel": (190, 232, 240), "fond": (120, 170, 210), "sol": (240, 205, 130),
               "persos": [(252, 219, 1), (24, 200, 208), (255, 95, 0), (181, 178, 170)], "deco": "dunes"},
}
TAILLES = {"16:9": (1280, 720), "21:9": (1400, 600), "4:3": (1200, 900), "1:1": (1000, 1000), "3:4": (900, 1200)}


def police(taille: int):
    for nom in ("DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        try:
            return ImageFont.truetype(nom, taille)
        except OSError:
            continue
    return ImageFont.load_default()


def silhouette(d: ImageDraw.ImageDraw, x: float, sol: float, h: float, couleur, trait: int, heros=False):
    """Personnage simplifié : corps arrondi + tête, contour noir épais (BD)."""
    tete = h * .28
    corps_w = h * .42
    d.rounded_rectangle([x - corps_w / 2, sol - h * .66, x + corps_w / 2, sol], radius=int(corps_w * .35),
                        fill=couleur, outline=ENCRE, width=trait)
    cy = sol - h * .66 - tete * .45
    d.ellipse([x - tete / 2, cy - tete / 2, x + tete / 2, cy + tete / 2], fill=(255, 236, 214), outline=ENCRE, width=trait)
    if heros:  # repère du héros : lunettes rondes rouges (silhouette factice)
        r = tete * .13
        for dx in (-tete * .17, tete * .17):
            d.ellipse([x + dx - r, cy - r, x + dx + r, cy + r], outline=(220, 30, 30), width=max(3, trait // 2))


def dessiner(case: dict, consigne: dict, palette: dict, sortie: Path, graine: int):
    random.seed(graine)
    w, h = TAILLES[consigne["format"]]
    img = Image.new("RGB", (w, h), palette["ciel"])
    d = ImageDraw.Draw(img)
    trait = max(5, w // 160)
    zone = consigne["zone_libre"]
    cadrage = (case.get("cadrage") or "plan_moyen").replace(" ", "_")
    horizon = h * (.62 if zone.startswith("haut") else .5)
    # décor : aplat de fond
    if palette["deco"] == "creneaux":
        haut = horizon - h * .22
        d.rectangle([0, haut, w, horizon], fill=palette["fond"], outline=ENCRE, width=trait)
        pas = w / 9
        for i in range(10):
            d.rectangle([i * pas, haut - h * .06, i * pas + pas * .5, haut], fill=palette["fond"], outline=ENCRE, width=trait)
    else:
        for i in range(30):
            x, y = random.random() * w, random.random() * horizon * .9
            r = random.choice([3, 4, 6])
            d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255))
        d.ellipse([w * .72, h * .08, w * .92, h * .08 + w * .2], fill=palette["fond"], outline=ENCRE, width=trait)
    d.polygon([(0, horizon), (w * .3, horizon - h * .04), (w * .7, horizon + h * .02), (w, horizon - h * .03), (w, h), (0, h)],
              fill=palette["sol"], outline=ENCRE)
    d.line([(0, horizon), (w * .3, horizon - h * .04), (w * .7, horizon + h * .02), (w, horizon - h * .03)], fill=ENCRE, width=trait)
    # personnages
    persos = case.get("personnages") or ["?"]
    n = len(persos)
    echelle = {"plan_large": .38, "plongee": .34, "plan_moyen": .55, "contre_plongee": .75, "gros_plan": 1.05}.get(cadrage, .55)
    hp = h * echelle
    sol = h * .98 if cadrage in ("gros_plan", "contre_plongee") else horizon + h * .25
    if zone.startswith("bas"):
        sol = horizon + h * .05
        hp = min(hp, h * .55)
    for i, p in enumerate(persos[:4]):
        x = w * (i + 1) / (n + 1)
        silhouette(d, x, sol, hp * (1 if i == 0 else .9), palette["persos"][i % 4], trait,
                   heros=(p in ("Léo", "Inès")))
    # légende de la case factice
    texte = f"case {case['id']} · {cadrage.replace('_', ' ')}"
    f = police(max(16, w // 50))
    bx = d.textbbox((0, 0), texte, font=f)
    x0, y0 = int(w * .12), h - (bx[3] - bx[1]) - int(h * .1)
    d.rectangle([x0 - 8, y0 - 6, x0 + bx[2] - bx[0] + 8, y0 + bx[3] - bx[1] + 10], fill=(255, 255, 255))
    d.text((x0, y0), texte, fill=ENCRE, font=f)
    sortie.parent.mkdir(parents=True, exist_ok=True)
    img.save(sortie, optimize=True)


def main():
    chemin, theme = Path(sys.argv[1]), sys.argv[2]
    chapter = json.loads(chemin.read_text(encoding="utf-8"))
    consignes = rendu.consignes_cases(chapter)
    cases = {c["illustration_id"]: c for p in chapter["planches"] for c in p["cases"]}
    racine = ICI.parent.parent.parent
    for ill in chapter["illustrations"]:
        dessiner(cases[ill["id"]], consignes[ill["id"]], PALETTES[theme], racine / ill["fichier"], hash(ill["id"]) % 1000)
        print("écrit :", ill["fichier"])


if __name__ == "__main__":
    main()
