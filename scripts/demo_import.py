"""Importe les images générées à la main (zip à plat) et produit les lettres BD de la démo.

    python scripts/demo_import.py --zip images.zip --heros leo \
        --chapitre opt1=data/demo/leo-ch4-opt1.chapter.json --chapitre opt2=data/demo/leo-ch4-opt2.chapter.json

Noms attendus : ceux de scripts/demo_prompts.py (00_fiche_leo.png, opt1_ill-c1.png…), en PNG, JPG ou WEBP.
Sorties : out/demo/<chapitre>/{chapter.json, ill-*.png, lettre.html} et out/demo/fiches/.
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


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--zip", type=Path, required=True)
    ap.add_argument("--heros", required=True)
    ap.add_argument("--chapitre", action="append", required=True, help="nom=chemin/chapter.json")
    ap.add_argument("--numero", type=int, default=4)
    ap.add_argument("--total", type=int, default=12)
    ap.add_argument("--out", type=Path, default=ROOT / "out" / "demo")
    a = ap.parse_args()

    heros = json.loads((ROOT / "data" / "heros" / f"{a.heros}.json").read_text("utf-8"))
    (a.out / "fiches").mkdir(parents=True, exist_ok=True)
    recues: dict[str, Path] = {}
    with zipfile.ZipFile(a.zip) as z:
        for info in z.infolist():
            nom = Path(info.filename).name  # à plat : on ignore les dossiers éventuels
            if info.is_dir() or nom.startswith(".") or Path(nom).suffix.lower() not in EXT:
                continue
            m = re.match(r"^(?P<ch>[^_]+)_(?P<ill>ill-[\w-]+)\.\w+$", nom)
            dest = (a.out / m["ch"] / f"{m['ill']}{Path(nom).suffix.lower()}") if m and not nom.startswith("0") \
                else a.out / "fiches" / nom
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(z.read(info))
            recues[nom] = dest
    print(f"{len(recues)} images importées")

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
