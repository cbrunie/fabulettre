"""Exporte les sorties du pipeline vers l'app web (web/public/generations/) et met à jour l'index.

Usage : python scripts/export_web.py [id-situation ...]
Sans argument, exporte chaque dossier out/<id>/ qui contient un chapter.json.

Copie, pour chaque génération : chapter.json, iterations.json, etat.json, hero.json et les
illustrations retenues (ill-<case>.png, sans les versions intermédiaires -itN). Copie aussi la
planche de référence du héros (out/_heros/<hero>-reference.png) et data/gouts.json (questionnaire
du formulaire), pour que web/ se construise seul (Vercel ne voit que ce dossier).
"""
from __future__ import annotations

import json
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
WEB = ROOT / "web"
DEST = WEB / "public" / "generations"
FICHIERS = ("chapter.json", "iterations.json", "etat.json", "hero.json")


def lire(chemin: Path):
    return json.loads(chemin.read_text(encoding="utf-8"))


def situation_source(sid: str) -> dict | None:
    """Retrouve la ChapterRequest d'origine (data/situations/<id>.json), en retirant les suffixes."""
    morceaux = sid.split("-")
    while morceaux:
        f = ROOT / "data" / "situations" / ("-".join(morceaux) + ".json")
        if f.exists():
            return lire(f)
        morceaux.pop()
    return None


def exporter(sid: str) -> dict | None:
    src = OUT / sid
    if not (src / "chapter.json").exists():
        print(f"  ignoré : {sid} (pas de chapter.json)")
        return None
    dst = DEST / sid
    if dst.exists():
        shutil.rmtree(dst)
    dst.mkdir(parents=True)

    for nom in FICHIERS:
        if (src / nom).exists():
            shutil.copy2(src / nom, dst / nom)

    chapitre = lire(src / "chapter.json")
    ids = {i.get("id") for i in chapitre.get("illustrations", [])}
    ids |= {c.get("illustration_id") for p in chapitre.get("planches", []) for c in p.get("cases", [])}
    images = 0
    for ill in sorted(i for i in ids if i):
        f = src / f"{ill}.png"
        if f.exists():
            shutil.copy2(f, dst / f.name)
            images += 1

    hero = lire(src / "hero.json") if (src / "hero.json").exists() else {}
    hero_id = hero.get("id", sid.split("-")[0])
    ref = OUT / "_heros" / f"{hero_id}-reference.png"
    if ref.exists():
        (DEST / "_heros").mkdir(exist_ok=True)
        shutil.copy2(ref, DEST / "_heros" / ref.name)

    situation = situation_source(sid) or {}
    gen = chapitre.get("generation", {})
    iterations = lire(src / "iterations.json") if (src / "iterations.json").exists() else {}
    choix = situation.get("choix") or None
    entree = {
        "id": sid,
        "hero_id": hero_id,
        "prenom": hero.get("prenom", hero_id.capitalize()),
        "univers": hero.get("univers", ""),
        "style_graphique": hero.get("style_graphique", ""),
        "chapitre": situation.get("chapitre_numero", 1),
        "chapitres_total": situation.get("chapitres_total", 12),
        "choix": choix["valeur"] if choix else None,
        "avis": situation.get("avis"),
        "titre": chapitre.get("titre", ""),
        "statut": gen.get("statut", "pret_a_relire"),
        "score": (chapitre.get("evaluation") or {}).get("score"),
        "iterations": len(gen.get("iterations", [])),
        "cout_eur": gen.get("cout_eur", 0),
        "cout_texte_eur": gen.get("cout_texte_eur", 0),
        "cout_images_eur": gen.get("cout_images_eur", 0),
        "economie_cache_eur": (iterations.get("cache_images") or {}).get("economie_eur", 0),
        "images_reutilisees": (iterations.get("cache_images") or {}).get("reutilisees", 0),
        "duree_s": gen.get("duree_s", 0),
        "appels_ia": gen.get("appels_ia", 0),
        "mock": bool(iterations.get("mock", False)),
        "planche_heros": f"_heros/{ref.name}" if ref.exists() else None,
        "exporte_le": datetime.fromtimestamp((src / "chapter.json").stat().st_mtime, timezone.utc).isoformat(timespec="seconds"),
    }
    print(f"  exporté : {sid} ({images} illustrations, score {entree['score']}, {entree['cout_eur']} €)")
    return entree


def main(ids: list[str]) -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    index_f = DEST / "index.json"
    index = {e["id"]: e for e in (lire(index_f)["generations"] if index_f.exists() else [])}
    if not ids:
        ids = sorted(d.name for d in OUT.iterdir() if d.is_dir() and not d.name.startswith("_")) if OUT.exists() else []
    for sid in ids:
        e = exporter(sid)
        if e:
            index[sid] = e
    # On retire de l'index les générations dont le dossier exporté a disparu.
    index = {k: v for k, v in index.items() if (DEST / k / "chapter.json").exists()}
    index_f.write_text(json.dumps({"generations": sorted(index.values(), key=lambda e: e["id"])},
                                  ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    shutil.copy2(ROOT / "data" / "gouts.json", WEB / "data" / "gouts.json")
    print(f"Index : {index_f.relative_to(ROOT)} ({len(index)} génération(s)) ; data/gouts.json copié dans web/data/")


if __name__ == "__main__":
    main(sys.argv[1:])
