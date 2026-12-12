"""Exporte tous les prompts d'images d'une démo dans un zip, pour les générer à la main (Gemini / Nano Banana).

Utilise EXACTEMENT les prompts du pipeline (src/prompts/art/), avec les mêmes formats de case que la mise en page.

    python scripts/demo_prompts.py --heros leo \
        --chapitre opt1=data/demo/leo-ch4-opt1.chapter.json --chapitre opt2=data/demo/leo-ch4-opt2.chapter.json \
        --zip dist/demo-leo-ch4-prompts.zip

Retour des images : scripts/demo_import.py (mêmes noms de fichiers).
"""
from __future__ import annotations

import argparse
import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
sys.path.insert(0, str(ROOT / "src" / "layout"))

from fabulettre.agents import Equipe, fiche_canon, proches_canon, proches_de  # noqa: E402
from fabulettre.schemas import Hero  # noqa: E402
import rendu  # noqa: E402

FORMAT_PAR_DEFAUT = "4:3"


def slug(nom: str) -> str:
    import unicodedata
    s = unicodedata.normalize("NFKD", nom).encode("ascii", "ignore").decode().lower()
    return "".join(ch if ch.isalnum() else "-" for ch in s).strip("-")


def contexte_art(hero_id: str) -> dict:
    h = Hero.model_validate_json((ROOT / "data" / "heros" / f"{hero_id}.json").read_text("utf-8")).model_dump()
    canon, section_proches = fiche_canon(hero_id)
    style_md = ROOT / "src" / "prompts" / "art" / "styles" / f"{h['style_graphique']}.md"
    return {"heros": h, "hero": h, "fiche_heros": canon, "univers": h["univers"], "style": "",
            "proches_canon": proches_canon(h, section_proches), "_style_md": style_md}


def prompt_fiche_proche(proche: dict, art: dict) -> str:
    return (f"Character reference sheet for a children's comic: {proche['nom']}. {proche['description']}\n"
            "Show the character 4 times on a plain light background: front view, three-quarter view, side view, "
            "and one happy expression. Same proportions in every view. No text, no letters, no labels.\n\n"
            f"STYLE (fixed for the whole season):\n{art['style']}")


def entete(titre: str, fichier: str, joindre: list[str], ratio: str) -> str:
    lignes = [f"# {titre}", f"# Image à enregistrer sous : {fichier}", f"# Format : {ratio}"]
    lignes.append("# Images à joindre AVANT de coller le prompt, dans cet ordre : " +
                  (", ".join(joindre) if joindre else "aucune"))
    return "\n".join(lignes) + "\n# ---------------- PROMPT (à copier à partir de la ligne suivante) ----------------\n"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--heros", required=True)
    ap.add_argument("--chapitre", action="append", required=True, help="nom=chemin/chapter.json")
    ap.add_argument("--zip", type=Path, required=True)
    a = ap.parse_args()

    art = contexte_art(a.heros)
    h = art["heros"]
    eq = Equipe(None, None)
    art.pop("_style_md")
    art["style"] = eq.env.get_template(f"art/styles/{h['style_graphique']}.md").render()  # comme le pipeline
    fichiers: dict[str, str] = {}
    manifeste = {"heros": a.heros, "images": []}

    fiche = f"00_fiche_{a.heros}.png"
    fichiers[f"prompts/00_fiche_{a.heros}.txt"] = entete(f"Planche de référence de {h['prenom']} (À FAIRE EN PREMIER)",
                                                         fiche, [], "16:9") + eq.rendre("art/fiche_heros.md", art, donnees=False)
    manifeste["images"].append({"fichier": fiche, "role": "fiche_heros"})

    fiches_proches = {}
    for i, p in enumerate(art["proches_canon"], start=1):
        nom = f"0{i}_fiche_{slug(p['nom'])}.png"
        fiches_proches[p["nom"]] = nom
        fichiers[f"prompts/0{i}_fiche_{slug(p['nom'])}.txt"] = entete(f"Planche de référence : {p['nom']}", nom,
                                                                      [], "16:9") + prompt_fiche_proche(p, art)
        manifeste["images"].append({"fichier": nom, "role": "fiche_proche", "nom": p["nom"]})

    for spec in a.chapitre:
        nom_ch, chemin = spec.split("=", 1)
        chapter = json.loads((ROOT / chemin).read_text("utf-8"))
        consignes = rendu.consignes_cases(chapter, h)
        ancre = None
        for planche in chapter["planches"]:
            for case in planche["cases"]:
                ill = case.get("illustration_id") or f"ill-{case['id']}"
                c = consignes.get(ill, {})
                ratio = c.get("format") or FORMAT_PAR_DEFAUT
                scene = {"id": ill, "scene": case["scene"], "cadrage": case.get("cadrage"),
                         "personnages": case.get("personnages", [])}
                refs = [{"fichier": fiche, "role": f"reference sheet of {h['prenom']} (the hero): copy the face, hair, distinctive features and outfit exactly"}]
                for p in proches_de(art, scene):
                    if p["nom"] in fiches_proches:
                        refs.append({"fichier": fiches_proches[p["nom"]], "role": f"reference sheet of {p['nom']}"})
                if ancre:
                    refs.append({"fichier": ancre, "role": "first panel of this chapter: match its colours, line and lighting"})
                bulles = [{"personnage": b.get("personnage"), "type": b.get("type", "parole")} for b in case.get("bulles", [])]
                prompt = eq.rendre("art/dessinateur.md", {
                    **art, "scene": eq.scene_var(scene), "cadrage": case.get("cadrage"),
                    "personnages": case.get("personnages", []), "bulles": bulles, "nb_bulles": len(bulles),
                    "cartouche": bool((case.get("cartouche") or "").strip()), "references": refs,
                    "proches": proches_de(art, scene), "remarques_gardien": [], "format": ratio,
                    "zone_libre": c.get("zone_libre")}, donnees=False)
                sortie = f"{nom_ch}_{ill}.png"
                fichiers[f"prompts/{nom_ch}/{ill}.txt"] = entete(f"{nom_ch} · case {case['id']} · {case.get('cadrage')}",
                                                                 sortie, [r["fichier"] for r in refs], ratio) + prompt
                manifeste["images"].append({"fichier": sortie, "role": "case", "chapitre": nom_ch,
                                            "illustration_id": ill, "format": ratio})
                ancre = ancre or sortie

    n = len(manifeste["images"])
    fichiers["LISEZ-MOI.md"] = f"""# Prompts d'images de la démo Fabulettre ({n} images)

Héros : {h['prenom']} · style : {h['style_graphique']} · univers : {h['univers']}

## Ordre de génération
1. `prompts/00_fiche_{a.heros}.txt` → la planche de référence du héros. **À faire en premier**, et à refaire tant que le héros n'est pas parfait : toutes les autres images en dépendent.
2. Les planches des proches (`prompts/01_…`, `02_…`).
3. Les cases de chaque chapitre, dans l'ordre (`prompts/<chapitre>/ill-c1.txt`, puis c2…). La case c1 sert ensuite d'ancrage de style pour les suivantes.

## Pour chaque image (Gemini, modèle d'image « Nano Banana »)
1. **Nouvelle conversation** pour chaque case (sinon Gemini mélange les scènes).
2. **Joindre les images** listées en tête du fichier, dans l'ordre indiqué.
3. Copier-coller le prompt (tout ce qui suit la ligne `PROMPT`).
4. Vérifier : lunettes rondes rouges, dent en moins, cheveux bouclés, **aucun texte dans l'image**. Sinon, régénérer.
5. **Enregistrer sous le nom exact** indiqué en tête (`Image à enregistrer sous`), en PNG ou JPG.

## Retour
Mettre toutes les images **à plat** dans un zip (sans sous-dossier) et me l'envoyer. Les noms attendus sont dans `manifeste.json`. Les images manquantes restent des cases vides dans la lettre : on peut livrer en plusieurs fois.
"""
    fichiers["manifeste.json"] = json.dumps(manifeste, ensure_ascii=False, indent=2)
    a.zip.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(a.zip, "w", zipfile.ZIP_DEFLATED) as z:
        for nom, contenu in fichiers.items():
            z.writestr(nom, contenu)
    print(f"{a.zip} : {n} images à générer, {len(fichiers)} fichiers")


if __name__ == "__main__":
    main()
