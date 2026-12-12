"""Importe les images générées à la main (zip à plat) : cases des lettres BD de la démo et images du formulaire.

    python scripts/demo_import.py --zip images.zip --heros leo \
        --chapitre opt1=data/demo/leo-ch4-opt1.chapter.json --chapitre opt2=data/demo/leo-ch4-opt2.chapter.json
    python scripts/demo_import.py --zip formulaire.zip          # images du formulaire seules

Noms attendus : ceux de scripts/demo_prompts.py (00_fiche_leo.png, opt1_ill-c1.png…) et de scripts/form_prompts.py
(bolide-1.png, univers-medieval.png…, listés dans web/public/img/form/manifest.json), en PNG, JPG ou WEBP.
Sorties : out/demo/<chapitre>/{chapter.json, ill-*.png, lettre.html}, out/demo/fiches/ et web/public/img/form/
(converties au format du manifeste, webp par défaut, et réduites pour le web).
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src" / "layout"))
import rendu  # noqa: E402

EXT = {".png", ".jpg", ".jpeg", ".webp"}
FORM = ROOT / "web" / "public" / "img" / "form"
COTE_MAX = {"1:1": 512, "16:9": 1600}  # vignettes à 120-200 px : 512 px (écrans 2x) ; bannière vitrine 1600 px ; le reste 1200 px


def cibles_formulaire() -> dict[str, tuple[str, str]]:
    """Nom de fichier reçu sans extension (bolide-1, passion-les-enigmes…) → (fichier du manifeste, ratio)."""
    chemin = FORM / "manifest.json"
    if not chemin.exists():
        return {}
    m = json.loads(chemin.read_text("utf-8"))
    return {Path(v["fichier"]).stem: (v["fichier"], v.get("ratio", "1:1")) for v in m.values()}


def ecrire_image_web(donnees: bytes, dest: Path, ratio: str) -> None:
    """Écrit l'image au format de dest (webp ou png), réduite ; copie brute si Pillow manque et que le format colle."""
    try:
        from io import BytesIO
        from PIL import Image
    except ImportError:
        dest.write_bytes(donnees)
        return
    im = Image.open(BytesIO(donnees))
    im.thumbnail((COTE_MAX.get(ratio, 1200),) * 2)
    if dest.suffix == ".webp":
        im.save(dest, "WEBP", quality=85, method=6)
    else:
        im.save(dest, "PNG", optimize=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--zip", type=Path, required=True)
    ap.add_argument("--heros", help="obligatoire avec --chapitre")
    ap.add_argument("--chapitre", action="append", default=[], help="nom=chemin/chapter.json")
    ap.add_argument("--numero", type=int, default=4)
    ap.add_argument("--total", type=int, default=12)
    ap.add_argument("--out", type=Path, default=ROOT / "out" / "demo")
    a = ap.parse_args()

    if a.chapitre and not a.heros:
        ap.error("--heros est obligatoire avec --chapitre")
    form = cibles_formulaire()
    recues: dict[str, Path] = {}
    with zipfile.ZipFile(a.zip) as z:
        for info in z.infolist():
            nom = Path(info.filename).name  # à plat : on ignore les dossiers éventuels
            if info.is_dir() or nom.startswith(".") or Path(nom).suffix.lower() not in EXT:
                continue
            if Path(nom).stem in form:  # image du formulaire d'inscription
                fichier, ratio = form[Path(nom).stem]
                dest = FORM / fichier
                ecrire_image_web(z.read(info), dest, ratio)
                recues[nom] = dest
                continue
            m = re.match(r"^(?P<ch>[^_]+)_(?P<ill>ill-[\w-]+)\.\w+$", nom)
            dest = (a.out / m["ch"] / f"{m['ill']}{Path(nom).suffix.lower()}") if m and not nom.startswith("0") \
                else a.out / "fiches" / nom
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(z.read(info))
            recues[nom] = dest
    n_form = sum(1 for d in recues.values() if d.parent == FORM)
    print(f"{len(recues)} images importées, dont {n_form} du formulaire → {FORM}")
    if form:
        manquantes = sorted(s for s, (f, _) in form.items() if not (FORM / f).exists())
        print(f"Formulaire : {len(form) - len(manquantes)}/{len(form)} images présentes"
              + (f", manquantes : {', '.join(manquantes)}" if manquantes else ""))
    if not a.chapitre:
        return
    heros = json.loads((ROOT / "data" / "heros" / f"{a.heros}.json").read_text("utf-8"))

    for spec in a.chapitre:
        nom_ch, chemin = spec.split("=", 1)
        chapter = json.loads((ROOT / chemin).read_text("utf-8"))
        dossier = a.out / nom_ch
        dossier.mkdir(parents=True, exist_ok=True)
        ills, manquantes = [], []
        for planche in chapter["planches"]:
            for case in planche["cases"]:
                ill = case.get("illustration_id") or f"ill-{case['id']}"
                f = next((p for p in dossier.glob(f"{ill}.*") if p.suffix.lower() in EXT), None)
                if f:
                    ills.append({"id": ill, "scene": case["scene"], "fichier": f.name})
                else:
                    manquantes.append(ill)
        chapter["illustrations"] = ills
        (dossier / "chapter.json").write_text(json.dumps(chapter, ensure_ascii=False, indent=2), "utf-8")
        sortie = dossier / "lettre.html"
        rendu.rendre_lettre(chapter, heros, sortie, a.numero, a.total, base=dossier)
        print(f"{nom_ch} : {len(ills)} cases illustrées, manquantes : {', '.join(manquantes) or 'aucune'} → {sortie}")


if __name__ == "__main__":
    main()
