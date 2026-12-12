"""Métriques objectives de lisibilité d'un chapitre Fabulettre.

Python pur, sans dépendance. Propriétaire : quality-lead.

Usage :
    from evals.metrics import compute_metrics
    m = compute_metrics(chapter_dict, "CP", ajustement=-1)   # avis « trop dur »

En ligne de commande :
    python3 evals/metrics.py chemin/chapter.json CP [-1|0|1]

Ces métriques sont injectées dans le prompt du Relecteur (`src/prompts/review/relecteur.md`,
variable `metriques`). Elles ne remplacent pas son jugement : elles l'empêchent de déclarer
« lisible par un CP » une réplique de 14 mots.

Conventions de comptage (documentées pour que tout le monde compte pareil) :
- un mot = une suite de lettres ; l'apostrophe et le trait d'union lient (« l'épée », « est-ce » = 1 mot) ;
- une phrase se termine par . ! ? ou … ;
- répliques enfant = blocs `voix == "enfant"` (héros et co-lecteurs) ;
- syllabes : heuristique orale (groupes de voyelles, « e » final muet retiré). Un mot long = 3 syllabes ou plus.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
NIVEAUX_JSON = RACINE / "data" / "niveaux.json"

ORDRE_NIVEAUX = ["CP", "CE1", "CE2", "CM1", "CM2"]

# Valeurs par défaut si data/niveaux.json est absent ou incomplet (head-of-story fait foi).
NIVEAUX_DEFAUT: dict[str, dict] = {
    "CP": {
        "mots_par_phrase_max": 8,
        "mots_par_replique_enfant_max": 6,
        "part_enfant_pct": 15,
        "nb_mots_chapitre": 350,
        "taille_police_enfant_pt": 20,
        "nb_illustrations": 3,
        "graphemes_a_eviter": ["eau", "ill", "gn", "ph", "oin", "ain", "ein", "aim", "tion", "œu", "oeu", "y"],
    },
    "CE1": {
        "mots_par_phrase_max": 10,
        "mots_par_replique_enfant_max": 10,
        "part_enfant_pct": 25,
        "nb_mots_chapitre": 550,
        "taille_police_enfant_pt": 18,
        "nb_illustrations": 3,
        "graphemes_a_eviter": ["œu", "oeu", "ph", "aim", "eim"],
    },
    "CE2": {
        "mots_par_phrase_max": 12,
        "mots_par_replique_enfant_max": 14,
        "part_enfant_pct": 30,
        "nb_mots_chapitre": 800,
        "taille_police_enfant_pt": 16,
        "nb_illustrations": 2,
        "graphemes_a_eviter": [],
    },
    "CM1": {
        "mots_par_phrase_max": 15,
        "mots_par_replique_enfant_max": 20,
        "part_enfant_pct": 35,
        "nb_mots_chapitre": 1100,
        "taille_police_enfant_pt": 14,
        "nb_illustrations": 2,
        "graphemes_a_eviter": [],
    },
    "CM2": {
        "mots_par_phrase_max": 18,
        "mots_par_replique_enfant_max": 25,
        "part_enfant_pct": 40,
        "nb_mots_chapitre": 1400,
        "taille_police_enfant_pt": 13,
        "nb_illustrations": 2,
        "graphemes_a_eviter": [],
    },
}

# Phrases du récit lu par le parent : à voix haute, on tolère plus long (seuil informatif).
MOTS_PAR_PHRASE_PARENT_MAX = {"CP": 16, "CE1": 18, "CE2": 20, "CM1": 24, "CM2": 26}
# Accroche de la page 1 : « lisible en 10 secondes ».
ACCROCHE_MOTS_MAX = {"CP": 8, "CE1": 10, "CE2": 12, "CM1": 14, "CM2": 14}
# Part de mots longs tolérée dans les répliques enfant (en %).
MOTS_LONGS_ENFANT_PCT_MAX = {"CP": 10, "CE1": 15, "CE2": 20, "CM1": 30, "CM2": 35}

_MOT = re.compile(r"[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+(?:['’\-][A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+)*")
_VOYELLES = "aeiouyàâäéèêëîïôöùûüÿœæ"
_GROUPE_VOYELLES = re.compile(f"[{_VOYELLES}]+")


# ---------------------------------------------------------------- outils texte
def mots(texte: str) -> list[str]:
    return _MOT.findall(texte or "")


def phrases(texte: str) -> list[str]:
    morceaux = re.split(r"(?<=[.!?…])\s+", (texte or "").strip())
    return [p for p in morceaux if mots(p)]


def syllabes(mot: str) -> int:
    """Heuristique de syllabes orales en français (suffisante pour repérer les mots longs)."""
    m = mot.lower().replace("’", "'")
    m = m.split("'")[-1]  # « l'épée » -> « épée »
    total = 0
    for partie in m.split("-"):
        if not partie:
            continue
        p = re.sub(r"(?<=[^aeiouyéèêàâîôû])e?s$", "", partie) if len(partie) > 3 else partie
        p = re.sub(r"(?<=[^aeiouyéèêàâîôû])e$", "", p) if len(p) > 2 else p
        p = re.sub(r"(?<=[^aeiouy])ent$", "", p) if len(p) > 5 else p  # « mangent »
        p = re.sub(r"(?<=[aeiou])y(?=[aeiou])", "-", p)  # « incroyable » : in-cro-ya-ble
        n = len(_GROUPE_VOYELLES.findall(p))
        n += len(re.findall(r"é[aoâô]", p))  # hiatus : « théâtre », « géographie »
        total += max(n, 1)
    return total


def graphemes_complexes(mot: str, liste: list[str]) -> list[str]:
    m = mot.lower()
    trouves = []
    for g in liste:
        if g == "y":
            # « y » voyelle (cygne, stylo) ; on ignore le mot « y » seul (« il y a ») et « y » entre voyelles
            if re.search(r"(?<=[^aeiou])y|^y(?=[^aeiou])", m) and m != "y":
                trouves.append(g)
        elif g in m:
            trouves.append(g)
    return trouves


# ---------------------------------------------------------------- niveaux
def charger_niveaux(chemin: Path | str | None = None) -> dict:
    chemin = Path(chemin) if chemin else NIVEAUX_JSON
    try:
        brut = json.loads(chemin.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    if isinstance(brut, dict) and "niveaux" in brut and isinstance(brut["niveaux"], dict):
        brut = brut["niveaux"]
    return brut if isinstance(brut, dict) else {}


def parametres_niveau(niveau: str, niveaux: dict | None = None, ajustement: int = 0) -> dict:
    """Paramètres effectifs : niveau demandé, décalé par l'avis (-1 trop dur, +1 trop facile).

    Au CP, « trop dur » n'a pas de niveau inférieur : on resserre les seuils de 25 %.
    """
    niveau = (niveau or "CP").upper()
    if niveau not in ORDRE_NIVEAUX:
        niveau = "CP"
    source = niveaux if niveaux is not None else charger_niveaux()
    i = ORDRE_NIVEAUX.index(niveau)
    j = min(max(i + int(ajustement or 0), 0), len(ORDRE_NIVEAUX) - 1)
    cible = ORDRE_NIVEAUX[j]
    params = dict(NIVEAUX_DEFAUT[cible])
    params.update({k: v for k, v in (source.get(cible) or {}).items() if v is not None})
    params["niveau_effectif"] = cible
    if ajustement and ajustement < 0 and i == 0:
        params["niveau_effectif"] = "CP-"
        for cle in ("mots_par_phrase_max", "mots_par_replique_enfant_max", "nb_mots_chapitre"):
            params[cle] = max(2, round(params[cle] * 0.75))
        params["part_enfant_pct"] = max(5, params["part_enfant_pct"] - 5)
    return params


# ---------------------------------------------------------------- calcul
def _stats(valeurs: list[int]) -> dict:
    if not valeurs:
        return {"moyenne": 0.0, "max": 0, "n": 0}
    return {"moyenne": round(sum(valeurs) / len(valeurs), 1), "max": max(valeurs), "n": len(valeurs)}


def compute_metrics(chapter: dict, niveau: str, niveaux: dict | None = None, ajustement: int = 0) -> dict:
    """Calcule les métriques objectives d'un chapitre et ses dépassements par rapport au niveau.

    `chapter` : dict au format Chapter (au minimum `blocs`, idéalement `accroche`).
    `niveau` : "CP" … "CM2". `niveaux` : contenu de data/niveaux.json (chargé si None).
    `ajustement` : -1 (avis « trop dur »), 0, +1 (« trop facile »).
    """
    params = parametres_niveau(niveau, niveaux, ajustement)
    base = (niveau or "CP").upper() if (niveau or "CP").upper() in ORDRE_NIVEAUX else "CP"
    eff = params["niveau_effectif"].rstrip("-")
    liste_g = params.get("graphemes_a_eviter") or []

    blocs = chapter.get("blocs") or []
    mots_enfant: list[str] = []
    mots_parent: list[str] = []
    repliques: list[dict] = []
    phrases_enfant: list[int] = []
    phrases_parent: list[int] = []

    for i, b in enumerate(blocs):
        texte = b.get("texte", "")
        ms = mots(texte)
        if b.get("voix") == "enfant":
            mots_enfant += ms
            repliques.append({"bloc": i, "personnage": b.get("personnage"), "texte": texte, "mots": len(ms)})
            phrases_enfant += [len(mots(p)) for p in phrases(texte)]
        else:
            mots_parent += ms
            phrases_parent += [len(mots(p)) for p in phrases(texte)]

    total = len(mots_enfant) + len(mots_parent)
    part_enfant = round(100 * len(mots_enfant) / total, 1) if total else 0.0

    longs_enfant = sorted({m for m in mots_enfant if syllabes(m) >= 3}, key=str.lower)
    longs_tous = sorted({m for m in mots_enfant + mots_parent if syllabes(m) >= 3}, key=str.lower)
    nb_longs_enfant = sum(1 for m in mots_enfant if syllabes(m) >= 3)
    pct_longs_enfant = round(100 * nb_longs_enfant / len(mots_enfant), 1) if mots_enfant else 0.0

    g_enfant: dict[str, list[str]] = {}
    for m in mots_enfant:
        for g in graphemes_complexes(m, liste_g):
            g_enfant.setdefault(m.lower(), [])
            if g not in g_enfant[m.lower()]:
                g_enfant[m.lower()].append(g)

    accroche_mots = len(mots(chapter.get("accroche", "")))
    st_rep = _stats([r["mots"] for r in repliques])
    st_ph_enf = _stats(phrases_enfant)
    st_ph_par = _stats(phrases_parent)

    # ------------------------------------------------------------ dépassements
    dep: list[dict] = []

    def ajoute(metrique, valeur, seuil, gravite, agent, correction):
        dep.append({"metrique": metrique, "valeur": valeur, "seuil": seuil, "gravite": gravite,
                    "agent_cible": agent, "correction": correction})

    rmax = params["mots_par_replique_enfant_max"]
    trop_longues = [r for r in repliques if r["mots"] > rmax]
    if trop_longues:
        pire = max(trop_longues, key=lambda r: r["mots"])
        grave = "forte" if pire["mots"] > 1.5 * rmax or len(trop_longues) > max(1, len(repliques) // 3) else "faible"
        ajoute("mots_par_replique_enfant", pire["mots"], rmax, grave, "adaptateur",
               f"{len(trop_longues)} réplique(s) enfant dépassent {rmax} mots (pire : bloc {pire['bloc']}, "
               f"{pire['mots']} mots, « {pire['texte'][:60]} »). Couper en répliques de {rmax} mots maximum "
               f"ou passer la fin dans le récit du parent.")

    pmax = params["mots_par_phrase_max"]
    longues_enf = [n for n in phrases_enfant if n > pmax]
    if longues_enf:
        ajoute("mots_par_phrase_enfant", max(longues_enf), pmax,
               "forte" if max(longues_enf) > 1.5 * pmax else "faible", "adaptateur",
               f"{len(longues_enf)} phrase(s) lue(s) par l'enfant dépassent {pmax} mots. Une idée par phrase, "
               f"sujet-verbe-complément.")

    ppmax = MOTS_PAR_PHRASE_PARENT_MAX.get(eff, 16)
    longues_par = [n for n in phrases_parent if n > ppmax]
    if longues_par:
        ajoute("mots_par_phrase_parent", max(longues_par), ppmax, "faible", "redacteur",
               f"{len(longues_par)} phrase(s) du récit dépassent {ppmax} mots : difficile à lire à voix haute "
               f"avec le ton. Couper.")

    cible = params["part_enfant_pct"]
    if repliques == []:
        ajoute("part_enfant_pct", 0.0, cible, "forte", "redacteur",
               "Aucune réplique pour l'enfant : faire parler le héros (3 répliques minimum).")
    elif part_enfant < cible * 0.6:
        ajoute("part_enfant_pct", part_enfant, cible, "faible", "adaptateur",
               f"L'enfant lit {part_enfant} % du texte (cible {cible} %). Ajouter des répliques courtes au héros.")
    elif part_enfant > cible * 1.6:
        ajoute("part_enfant_pct", part_enfant, cible, "forte" if base == "CP" else "faible", "adaptateur",
               f"L'enfant lit {part_enfant} % du texte (cible {cible} %) : trop de charge pour son niveau. "
               f"Transférer du texte vers le récit du parent.")

    nb_cible = params["nb_mots_chapitre"]
    if total > nb_cible * 1.25:
        ajoute("nb_mots_chapitre", total, nb_cible, "forte" if total > nb_cible * 1.6 else "faible", "adaptateur",
               f"{total} mots pour une cible de {nb_cible}. Couper les descriptions, garder l'action et le suspense.")
    elif total < nb_cible * 0.5:
        ajoute("nb_mots_chapitre", total, nb_cible, "faible", "redacteur",
               f"{total} mots seulement pour une cible de {nb_cible} : le chapitre risque d'être sans substance.")

    lmax = MOTS_LONGS_ENFANT_PCT_MAX.get(eff, 20)
    if pct_longs_enfant > lmax:
        ajoute("mots_longs_enfant_pct", pct_longs_enfant, lmax,
               "forte" if pct_longs_enfant > 2 * lmax else "faible", "adaptateur",
               f"{pct_longs_enfant} % de mots de 3 syllabes ou plus dans les répliques enfant "
               f"({', '.join(longs_enfant[:6])}). Remplacer par des mots courts et fréquents.")

    if g_enfant:
        nb = len(g_enfant)
        ajoute("graphemes_complexes_enfant", nb, 0, "forte" if nb >= 4 else "faible", "adaptateur",
               "Graphèmes pas encore vus au " + params["niveau_effectif"] + " dans les répliques enfant : "
               + ", ".join(f"{m} ({'/'.join(g)})" for m, g in list(g_enfant.items())[:6])
               + ". Trouver un synonyme ou passer le mot dans le récit du parent.")

    amax = ACCROCHE_MOTS_MAX.get(eff, 10)
    if accroche_mots > amax:
        ajoute("accroche_mots", accroche_mots, amax, "faible", "redacteur",
               f"Accroche de {accroche_mots} mots : elle doit se lire en 10 secondes ({amax} mots maximum).")

    fortes = sum(1 for d in dep if d["gravite"] == "forte" and d["agent_cible"] == "adaptateur")
    faibles = sum(1 for d in dep if d["gravite"] == "faible" and d["agent_cible"] == "adaptateur")
    # Plafond indicatif pour le critère niveau_lecture (/15), utilisé par le Relecteur.
    plafond = 15 if (fortes, faibles) == (0, 0) else 12 if fortes == 0 and faibles <= 2 else 9 if fortes <= 1 else 5

    return {
        "niveau": base,
        "ajustement": int(ajustement or 0),
        "niveau_effectif": params["niveau_effectif"],
        "seuils": {
            "mots_par_phrase_max": pmax,
            "mots_par_phrase_parent_max": ppmax,
            "mots_par_replique_enfant_max": rmax,
            "part_enfant_pct": cible,
            "nb_mots_chapitre": nb_cible,
            "mots_longs_enfant_pct_max": lmax,
            "accroche_mots_max": amax,
            "graphemes_a_eviter": liste_g,
        },
        "nb_mots_total": total,
        "nb_mots_enfant": len(mots_enfant),
        "nb_mots_parent": len(mots_parent),
        "part_enfant_pct": part_enfant,
        "nb_repliques_enfant": len(repliques),
        "mots_par_replique_enfant": st_rep,
        "mots_par_phrase_enfant": st_ph_enf,
        "mots_par_phrase_parent": st_ph_par,
        "mots_longs_enfant": longs_enfant,
        "mots_longs_enfant_pct": pct_longs_enfant,
        "nb_mots_longs_total": len(longs_tous),
        "graphemes_complexes_enfant": g_enfant,
        "accroche_mots": accroche_mots,
        "depassements": dep,
        "plafond_niveau_lecture": plafond,
    }


def main(argv: list[str]) -> int:
    if len(argv) < 3:
        print(__doc__)
        return 1
    chapter = json.loads(Path(argv[1]).read_text(encoding="utf-8"))
    ajustement = int(argv[3]) if len(argv) > 3 else 0
    print(json.dumps(compute_metrics(chapter, argv[2], ajustement=ajustement), ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
