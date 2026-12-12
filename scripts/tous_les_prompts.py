"""Rassemble dans UN zip tous les prompts d'images à générer à la main (Gemini « Nano Banana ») :
fiches de personnages, bolide, formulaire, vitrine, éléments de décor et cases des lettres de démo.

    python scripts/tous_les_prompts.py                 # -> dist/fabulettre-tous-les-prompts.zip
    python scripts/tous_les_prompts.py --zip autre.zip

- Formulaire, vitrine, décor : scripts/form_prompts.py (mêmes prompts, mêmes noms, met aussi à jour
  web/public/img/form/manifest.json).
- Lettres : chaque data/demo/*.chapter.json présent au lancement, avec la logique de scripts/demo_prompts.py
  (prompts du pipeline, formats de case de la mise en page). Héros : champ héros du chapitre, sinon le début du nom
  de fichier (leo-ch4-opt2 -> leo). Les cases et les fiches déjà présentes dans out/demo/ ne sont pas réexportées.
- Retour des images : un zip à plat, importé par scripts/demo_import.py (commandes dans le LISEZ-MOI du zip).
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import demo_prompts as dp  # noqa: E402  (ajoute src/ et src/layout/ au chemin)
import form_prompts as fp  # noqa: E402

from fabulettre.agents import Equipe, fiche_canon, proches_canon, proches_de  # noqa: E402
from fabulettre.schemas import Hero  # noqa: E402
import rendu  # noqa: E402

ZIP_DEFAUT = ROOT / "dist" / "fabulettre-tous-les-prompts.zip"
DEMO = ROOT / "data" / "demo"
OUT = ROOT / "out" / "demo"
EXT = (".png", ".jpg", ".jpeg", ".webp")
EXCLUS = {"leo-ch4-opt1"}  # déjà entièrement illustré
# Chapitres déjà en partie importés sous un nom court (out/demo/<nom court>/) : on garde ce nom pour que les cases
# manquantes rejoignent celles qui existent.
NOMS_HISTORIQUES = {"leo-ch4-opt1": "opt1", "leo-ch4-opt2": "opt2"}
RATIO_FICHE = "16:9"  # src/prompts/art/fiche_heros.md : planche paysage 16:9

CATEGORIES = [  # (clé, dossier dans le zip, titre)
    ("fiches", "1_fiches", "Fiches de personnages"),
    ("bolide", "2_bolide", "Bolide (mascotte du formulaire)"),
    ("formulaire", "3_formulaire", "Formulaire d'inscription"),
    ("vitrine", "4_vitrine", "Vitrine du site"),
    ("deco", "5_deco", "Éléments de décor (motion design)"),
    ("lettres", "6_lettres", "Cases des lettres de démo"),
]


def existe(dossier: Path, stem: str) -> Path | None:
    return next((dossier / f"{stem}{e}" for e in EXT if (dossier / f"{stem}{e}").exists()), None)


def charger_heros(hid: str) -> dict | None:
    """data/heros/<id>.json, sinon le héros d'une situation de test (tests/fixtures/situations/<id>-*.json)."""
    chemin = ROOT / "data" / "heros" / f"{hid}.json"
    if chemin.exists():
        brut = json.loads(chemin.read_text("utf-8"))
    else:
        situ = sorted((ROOT / "tests" / "fixtures" / "situations").glob(f"{hid}-*.json"))
        brut = next((json.loads(s.read_text("utf-8")).get("hero") for s in situ), None)
        if not brut:
            return None
    return Hero.model_validate(brut).model_dump()


def heros_du_chapitre(chemin: Path, chapter: dict) -> str:
    for cle in ("hero_id", "heros_id", "hero", "heros"):
        v = chapter.get(cle)
        if isinstance(v, str) and v:
            return v
        if isinstance(v, dict) and v.get("id"):
            return v["id"]
    return chemin.name.split(".")[0].split("-")[0]


def entete(n: int, total: int, titre: str, fichier: str, joindre: list[str], ratio: str, verif: str) -> str:
    return "\n".join([
        f"# Image {n}/{total} : {titre}",
        f"# Image à enregistrer sous : {fichier}",
        f"# Format : {ratio}",
        "# Images à joindre AVANT de coller le prompt, dans cet ordre : " + (", ".join(joindre) if joindre else "aucune"),
        f"# À vérifier : {verif}",
    ]) + "\n# ---------------- PROMPT (à copier à partir de la ligne suivante) ----------------\n"


# ---------------------------------------------------------------- lettres de démo

def images_lettres(eq: Equipe, avertissements: list[str]) -> tuple[list[dict], list[dict], dict[str, list[str]]]:
    """(fiches, cases, chapitres exportés par héros). Chaque image : {fichier, titre, ratio, joindre, prompt, verif, ...}."""
    fiches: list[dict] = []
    cases: list[dict] = []
    par_heros: dict[str, list[str]] = {}
    contextes: dict[str, dict] = {}
    deja_fiches = OUT / "fiches"

    for chemin in sorted(DEMO.glob("*.chapter.json")):
        stem = chemin.name.removesuffix(".chapter.json")
        if stem in EXCLUS:
            continue
        chapter = json.loads(chemin.read_text("utf-8"))
        if not chapter.get("planches"):
            avertissements.append(f"{stem} : pas de planches, ignoré")
            continue
        hid = heros_du_chapitre(chemin, chapter)

        if hid not in contextes:  # fiches du héros et de ses proches, une seule fois par héros
            h = charger_heros(hid)
            if not h:
                avertissements.append(f"{stem} : héros « {hid} » introuvable (data/heros/{hid}.json), ignoré")
                contextes[hid] = {}
                continue
            canon, section = fiche_canon(hid)
            if not canon:
                avertissements.append(f"{hid} : pas de canon dans brand/heros/{hid}.md (prompts moins précis)")
            art = {"heros": h, "hero": h, "fiche_heros": canon, "univers": h["univers"],
                   "style": eq.env.get_template(f"art/styles/{h['style_graphique']}.md").render(),
                   "proches_canon": proches_canon(h, section)}
            fiche = f"00_fiche_{hid}.png"
            if not existe(deja_fiches, fiche[:-4]):
                fiches.append({"fichier": fiche, "id": f"fiche-{hid}", "heros": hid, "role": "fiche_heros", "ratio": RATIO_FICHE,
                               "titre": f"Planche de référence de {h['prenom']} (héros, À FAIRE EN PREMIER)", "joindre": [],
                               "verif": "4 vues du même enfant, tous ses signes distinctifs visibles, aucun texte.",
                               "prompt": eq.rendre("art/fiche_heros.md", art, donnees=False)})
            noms_proches = {}
            for i, p in enumerate(art["proches_canon"], start=1):
                historique = f"0{i}_fiche_{dp.slug(p['nom'])}"  # nom déjà utilisé pour Léo
                nom = f"{historique}.png" if existe(deja_fiches, historique) else f"0{i}_fiche_{hid}-{dp.slug(p['nom'])}.png"
                noms_proches[p["nom"]] = nom
                if not existe(deja_fiches, nom[:-4]):
                    fiches.append({"fichier": nom, "id": f"fiche-{hid}-{dp.slug(p['nom'])}", "heros": hid,
                                   "role": "fiche_proche", "ratio": RATIO_FICHE, "joindre": [],
                                   "titre": f"Planche de référence : {p['nom']} (proche de {h['prenom']})",
                                   "verif": "4 vues du même personnage, mêmes proportions, aucun texte.",
                                   "prompt": dp.prompt_fiche_proche(p, art)})
            contextes[hid] = {"art": art, "h": h, "fiche": fiche, "proches": noms_proches}
        ctx = contextes[hid]
        if not ctx:
            continue
        art, h = ctx["art"], ctx["h"]

        nom_ch = NOMS_HISTORIQUES.get(stem, stem)
        dossier = OUT / nom_ch
        consignes = rendu.consignes_cases(chapter, h)
        toutes = [(planche, case) for planche in chapter["planches"] for case in planche["cases"]]
        ancre = None
        for _, case in toutes:  # la 1re case déjà dessinée sert d'ancre de style
            ill = case.get("illustration_id") or f"ill-{case['id']}"
            if existe(dossier, ill):
                ancre = f"{nom_ch}_{ill}.png"
                break
        n_avant = len(cases)
        for _, case in toutes:
            ill = case.get("illustration_id") or f"ill-{case['id']}"
            if existe(dossier, ill):
                continue
            c = consignes.get(ill, {})
            ratio = c.get("format") or dp.FORMAT_PAR_DEFAUT
            scene = {"id": ill, "scene": case["scene"], "cadrage": case.get("cadrage"),
                     "personnages": case.get("personnages", [])}
            refs = [{"fichier": ctx["fiche"], "role": f"reference sheet of {h['prenom']} (the hero): copy the face, hair, "
                                                      "distinctive features and outfit exactly"}]
            for p in proches_de(art, scene):
                if p["nom"] in ctx["proches"]:
                    refs.append({"fichier": ctx["proches"][p["nom"]], "role": f"reference sheet of {p['nom']}"})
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
            cases.append({"fichier": sortie, "id": f"{nom_ch}-{ill}", "heros": hid, "chapitre": nom_ch, "source": stem,
                          "illustration_id": ill, "role": "case", "ratio": ratio, "joindre": [r["fichier"] for r in refs],
                          "titre": f"{stem} · case {case['id']} · {case.get('cadrage') or ''}".rstrip(" ·"),
                          "verif": f"{h['prenom']} reconnaissable à ses signes distinctifs, zone libre pour les bulles, "
                                   "aucun texte dans l'image.",
                          "prompt": prompt})
            ancre = ancre or sortie
        if len(cases) > n_avant:
            par_heros.setdefault(hid, []).append(f"{nom_ch}=data/demo/{chemin.name}")
        else:
            avertissements.append(f"{stem} : toutes les cases existent déjà dans {dossier.relative_to(ROOT)}")
    return fiches, cases, par_heros


# ---------------------------------------------------------------- assemblage

def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--zip", type=Path, default=ZIP_DEFAUT)
    a = ap.parse_args()

    avertissements: list[str] = []
    eq = Equipe(None, None)
    fiches_l, cases_l, par_heros = images_lettres(eq, avertissements)
    fiches_presentes = {f["heros"] for f in fiches_l if f["role"] == "fiche_heros"}
    fiches_presentes |= {f.stem.removeprefix("00_fiche_") for f in (OUT / "fiches").glob("00_fiche_*")}

    form = fp.images()
    ecarts = fp.verifier_ids(form)
    if ecarts:
        sys.exit("Identifiants du site sans image : " + ", ".join(ecarts))
    fp.ecrire_manifeste_web(form)  # le site lit les mêmes identifiants

    # Liste ordonnée : (catégorie, image normalisée)
    L: list[tuple[str, dict]] = [("fiches", f) for f in fiches_l]

    def depuis_form(img: dict) -> dict:
        if img["famille"] == "portrait":
            hid = img["id"].removeprefix("heros-")
            if hid in fiches_presentes:  # la planche du héros existe : on la joint, en premier
                img = {**img, "refs": [(f"00_fiche_{hid}.png", "reference sheet of this hero, possibly drawn in another comic "
                                 "style: copy the character design exactly (face, hair, distinctive features, colours, outfit) but "
                                 "draw it in the art style described below")] + img["refs"]}
        verif = fp.VERIFS.get(img["famille"], fp.VERIFS["vignette"])
        return {"fichier": img["fichier_png"], "id": img["id"], "role": img["groupe"], "ratio": img["ratio"],
                "alt": img["alt"], "joindre": [f for f, _ in img["refs"]], "titre": f"{img['id']} ({img['alt']})",
                "verif": verif, "prompt": fp.prompt(img)}

    for img in form:  # portraits des héros : ce sont aussi des fiches de personnages
        if img["famille"] == "portrait":
            L.append(("fiches", depuis_form(img)))
    for img in form:
        if img["famille"] == "bolide":
            L.append(("bolide", depuis_form(img)))
    for img in form:
        if img["famille"] in ("portrait", "bolide"):
            continue
        cat = "deco" if img["famille"] == "deco" else "vitrine" if img["groupe"] == "20_vitrine" else "formulaire"
        L.append((cat, depuis_form(img)))
    L += [("lettres", c) for c in cases_l]

    noms = [i["fichier"] for _, i in L]
    doublons = sorted({n for n in noms if noms.count(n) > 1})
    if doublons:
        sys.exit("Noms de fichiers en double : " + ", ".join(doublons))

    total = len(L)
    dossiers = {k: d for k, d, _ in CATEGORIES}
    compte = {k: 0 for k, _, _ in CATEGORIES}
    fichiers: dict[str, str] = {}
    for n, (cat, img) in enumerate(L, start=1):
        compte[cat] += 1
        sous = f"{img['chapitre']}/" if cat == "lettres" else ""
        chemin = f"prompts/{dossiers[cat]}/{sous}{n:03d}_{img['fichier'][:-4]}.txt"
        fichiers[chemin] = entete(n, total, img["titre"], img["fichier"], img["joindre"], img["ratio"], img["verif"]) + \
            img["prompt"].rstrip() + "\n"

    tableau = "\n".join(f"| {n} | `prompts/{d}/` | {t} | {compte[k]} |"
                        for n, (k, d, t) in enumerate(CATEGORIES, start=1))
    imports = ["python scripts/demo_import.py --zip <votre zip>    # formulaire, vitrine, décor et fiches"]
    for hid, chs in par_heros.items():
        imports.append(f"python scripts/demo_import.py --zip <votre zip> --heros {hid} " +
                       " ".join(f"--chapitre {c}" for c in chs))
    lettres_txt = "\n".join(f"- {hid} : " + ", ".join(c.split("=")[0] for c in chs) for hid, chs in par_heros.items()) or \
        "- aucune (aucun chapitre de démo à illustrer au moment de l'export)"
    fichiers["LISEZ-MOI.md"] = f"""# Tous les prompts d'images Fabulettre ({total} images)

Un fichier `.txt` par image. En tête de chaque fichier : le nom exact sous lequel enregistrer l'image, son format, les
images à joindre avant de coller le prompt, et ce qu'il faut vérifier. Le prompt commence après la ligne `PROMPT`.
Les numéros `001_`, `002_`… donnent l'ordre de génération exact, d'un dossier à l'autre.

## Ordre de génération (important : certaines images servent de référence aux suivantes)
| Ordre | Dossier | Contenu | Images |
|---|---|---|---|
{tableau}

1. **Les fiches de personnages d'abord** : planches de référence des héros des lettres (`00_fiche_<héros>`), de leurs
   proches, puis les portraits `heros-*` du site (qui joignent la planche du héros quand elle existe). À refaire tant
   qu'un personnage n'est pas parfait : tout le reste en dépend.
2. **Le bolide** : `bolide-1` d'abord, puis `bolide-2` à `bolide-6`, en joignant `bolide-1.png` et l'étape précédente.
   Même vue, même taille à chaque étape (petite roue turquoise à l'avant, étoile jaune, fanion à damier, coussin crème, siège vide).
3. **Le formulaire** : commencer par `cheveux-courts` (l'enfant-modèle, joint ensuite à toutes ses autres images).
4. **La vitrine** : `vitrine-famille` d'abord (elle fixe la famille de Timéo), en joignant les portraits `heros-*.png`.
5. **Le décor** : éléments isolés sur fond magenta uni, à détourer.
6. **Les cases des lettres**, chapitre par chapitre, dans l'ordre (la 1re case sert d'ancre de style aux suivantes).

Lettres incluses (les cases déjà dessinées ne sont pas redemandées) :
{lettres_txt}

## Pour chaque image (Gemini, modèle d'image « Nano Banana »)
1. **Nouvelle conversation** pour chaque image (sinon Gemini mélange les sujets).
2. **Joindre les images** listées en tête du fichier, dans l'ordre indiqué.
3. Copier-coller le prompt (tout ce qui suit la ligne `PROMPT`).
4. Vérifier la ligne « À vérifier » : en particulier **aucun texte, chiffre ni logo** dans l'image. Sinon, régénérer.
5. **Enregistrer sous le nom exact** indiqué (`Image à enregistrer sous`), en PNG (JPG accepté). Les noms sont tous différents.

## Retour
Mettre toutes les images **à plat** dans un zip (sans sous-dossier) et nous l'envoyer. On peut livrer en plusieurs fois :
une image manquante est remplacée par un dessin de repli sur le site, ou laisse une case vide dans la lettre.
La liste complète des noms attendus est dans `manifeste.json`. Import :

```
{chr(10).join(imports)}
```
"""
    fichiers["manifeste.json"] = json.dumps({
        "total": total,
        "par_categorie": compte,
        "avertissements": avertissements,
        "images": [{"ordre": n, "categorie": cat, "id": i["id"], "fichier": i["fichier"], "ratio": i["ratio"],
                    "joindre": i["joindre"], **{k: i[k] for k in ("alt", "heros", "chapitre", "illustration_id") if k in i}}
                   for n, (cat, i) in enumerate(L, start=1)],
    }, ensure_ascii=False, indent=2)

    a.zip.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(a.zip, "w", zipfile.ZIP_DEFLATED) as z:
        for nom, contenu in fichiers.items():
            z.writestr(nom, contenu)

    print(f"{a.zip} : {total} images à générer, {len(fichiers)} fichiers")
    for k, _, t in CATEGORIES:
        print(f"  {t:<36} {compte[k]}")
    for w in avertissements:
        print(f"  ! {w}")


if __name__ == "__main__":
    main()
