"""Importe les illustrations du site et des lettres de démonstration depuis un dossier ou un ZIP.

    python scripts/demo_import.py --zip images.zip --heros leo \
        --chapitre opt1=data/demo/leo-ch4-opt1.chapter.json --chapitre opt2=data/demo/leo-ch4-opt2.chapter.json
    python scripts/demo_import.py --zip formulaire.zip          # images du formulaire seules
    python scripts/demo_import.py --site images_v2             # formulaire, vitrine et nouvelles lettres
    python scripts/demo_import.py --lettres                   # mise en page seule, sans les PNG

Noms attendus : ceux de scripts/demo_prompts.py (00_fiche_leo.png, opt1_ill-c1.png…) et de scripts/form_prompts.py
(bolide-1.png, univers-medieval.png…, listés dans web/public/img/form/manifest.json), en PNG, JPG ou WEBP.
Le formulaire et la vitrine vont dans web/public/img/form/. Les lettres vont dans out/demo/ avec --zip
ou dans web/public/lettres/ avec --site.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import zipfile
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src" / "layout"))
import rendu  # noqa: E402

EXT = {".png", ".jpg", ".jpeg", ".webp"}
FORM = ROOT / "web" / "public" / "img" / "form"
LETTRES = ROOT / "web" / "public" / "lettres"


def cibles_formulaire() -> dict[str, tuple[str, str]]:
    """Nom de fichier reçu sans extension (bolide-1, passion-les-enigmes…) → (fichier du manifeste, ratio)."""
    chemin = FORM / "manifest.json"
    if not chemin.exists():
        return {}
    m = json.loads(chemin.read_text("utf-8"))
    # Les alias /lettres/... désignent des images déjà publiées ailleurs (poses et cases de Léo).
    return {Path(v["fichier"]).stem: (v["fichier"], v.get("ratio", "1:1")) for v in m.values()
            if Path(v["fichier"]).name == v["fichier"]}


def cote_web(nom: str, ratio: str) -> int:
    """Grand côté en pixels, en gardant de la marge pour les écrans haute densité."""
    if nom.startswith("bolide-"):
        return 384
    if nom.startswith("vitrine-"):
        return {"16:9": 1440, "1:1": 640}.get(ratio, 960)
    if nom.startswith(("heros-", "deco-")):
        return 768 if ratio == "3:4" else 512
    if nom.startswith(("age-", "cheveux-", "proche-", "signe-", "passion-")):
        return 160
    if nom.startswith("style-") or nom == "univers-aucun":
        return 512
    return 256 if ratio == "1:1" else 720


def ecrire_image_web(donnees: bytes, dest: Path, cote: int) -> None:
    """Convertit vraiment au format annoncé, sans agrandir l'original ni embarquer ses métadonnées."""
    if donnees.startswith(b"version https://git-lfs.github.com/spec/"):
        raise ValueError(f"{dest.name} : original absent. Lancez git lfs pull avant l'import.")
    with Image.open(BytesIO(donnees)) as source:
        im = ImageOps.exif_transpose(source)
        im.thumbnail((cote, cote), Image.Resampling.LANCZOS)
        if dest.suffix == ".webp":
            im.save(dest, "WEBP", quality=83, method=6)
        else:
            im.save(dest, "PNG", optimize=True)


def rendre_site(cible: Path, chapitre: dict) -> None:
    """Même gabarit pour un nouvel import et les lettres déjà publiées, y compris les deux Léo."""
    nom, numero = cible.name.split("-ch", 1)
    heros = json.loads((ROOT / "data" / "heros" / f"{nom}.json").read_text("utf-8"))
    # Les repères dépendent de la composition de chaque dessin. Ils restent hors du récit.
    fichier = ROOT / "web" / "data" / "lettrage" / f"{cible.name}.json"
    if fichier.exists():
        reperes = json.loads(fichier.read_text("utf-8"))
        chapitre = {**chapitre, "planches": [
            {**p, "cases": [{**c, "lettrage": reperes[c["id"]]} for c in p["cases"]]}
            for p in chapitre["planches"]
        ]}
    sortie = cible / "index.html"
    html = rendu.rendre_lettre(chapitre, heros, sortie, int(numero.split("-")[0]), 12, base=cible, pages_max=4)
    html = re.sub(r"@import url\('https://fonts\.googleapis\.com/[^']+'\);", "@import url('../../fonts/fonts.css');", html)
    sortie.write_text(html, "utf-8")


def importer_site(dossier: Path) -> None:
    """Import partiel autorisé. Seuls les noms connus du manifeste et des chapitres sont publiés."""
    sources = {p.stem: p for p in dossier.iterdir() if p.is_file() and p.suffix.lower() in EXT}
    form = cibles_formulaire()
    for nom, (fichier, ratio) in form.items():
        # Le décor déjà détouré a un fond transparent, les PNG bruts ont un fond magenta.
        if nom in sources and not (nom.startswith("deco-") and (FORM / fichier).exists()):
            ecrire_image_web(sources[nom].read_bytes(), FORM / fichier, cote_web(nom, ratio))
    manquants = [f for f, _ in form.values() if not (FORM / f).is_file()]
    print(f"Formulaire et vitrine : {len(form) - len(manquants)}/{len(form)}. Manquants : {', '.join(manquants) or 'aucun'}")

    # Les lettres de Léo (opt1, opt2) sont déjà publiées avec leurs PDF dédiés.
    for chemin in sorted((ROOT / "data" / "demo").glob("*.chapter.json")):
        identifiant = chemin.name.removesuffix(".chapter.json")
        match = re.fullmatch(r"([a-z0-9-]+)-ch(\d+)", identifiant)
        if not match:
            continue
        chapitre = json.loads(chemin.read_text("utf-8"))
        cible = LETTRES / identifiant
        cases = [c["illustration_id"] for p in chapitre["planches"] for c in p["cases"]]
        images = {i: sources.get(f"{identifiant}_{i}") for i in cases}
        if not any(images.values()):
            continue
        absentes = [i for i, p in images.items() if not p and not (cible / f"{i}.webp").is_file()]
        if absentes:
            print(f"{identifiant} ignoré, cases manquantes : {', '.join(absentes)}")
            continue
        cible.mkdir(parents=True, exist_ok=True)
        for i, source in images.items():
            if source:
                ecrire_image_web(source.read_bytes(), cible / f"{i}.webp", 1200)
        # Les prompts et les chemins de travail ne font pas partie de la lettre livrée.
        chapitre["illustrations"] = [{"id": i, "fichier": f"{i}.webp"} for i in cases]
        rendre_site(cible, chapitre)
        (cible / "chapter.json").write_text(json.dumps(chapitre, ensure_ascii=False, indent=2) + "\n", "utf-8")
        print(f"{identifiant} : {len(cases)} cases → {cible / 'index.html'}")


def main() -> None:
    ap = argparse.ArgumentParser()
    entree = ap.add_mutually_exclusive_group(required=True)
    entree.add_argument("--zip", type=Path)
    entree.add_argument("--site", type=Path, help="dossier d'illustrations à publier dans web/public")
    entree.add_argument("--lettres", action="store_true", help="recomposer le HTML des lettres déjà publiées")
    ap.add_argument("--heros", help="obligatoire avec --chapitre")
    ap.add_argument("--chapitre", action="append", default=[], help="nom=chemin/chapter.json")
    ap.add_argument("--numero", type=int, default=4)
    ap.add_argument("--total", type=int, default=12)
    ap.add_argument("--out", type=Path, default=ROOT / "out" / "demo")
    a = ap.parse_args()

    if a.lettres:
        for chemin in sorted(LETTRES.glob("*/chapter.json")):
            rendre_site(chemin.parent, json.loads(chemin.read_text("utf-8")))
        return
    if a.site:
        if not a.site.is_dir() or a.chapitre:
            ap.error("--site attend un dossier, sans --chapitre")
        importer_site(a.site)
        return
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
                ecrire_image_web(z.read(info), dest, cote_web(dest.stem, ratio))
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
