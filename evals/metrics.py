"""Métriques objectives de lisibilité d'un chapitre Fabulettre.

Python pur, sans dépendance. Propriétaire : quality-lead.

Usage :
    from evals.metrics import compute_metrics
    m = compute_metrics(chapter_dict, "CP", ajustement=-1)   # avis « trop dur » -> niveau CP_debut

En ligne de commande :
    python3 evals/metrics.py chemin/chapter.json CP [-1|0|1]

Ces métriques sont injectées dans le prompt du Relecteur (`src/prompts/review/relecteur.md`,
variable `metriques`). Elles ne remplacent pas son jugement : elles l'empêchent de déclarer
« lisible par un CP » une réplique de 14 mots. Elles ne voient pas l'ennui : un chapitre plat les passe.

Source des seuils : `data/niveaux.json` (head-of-story). Sémantique reprise de ce fichier :
- `mots_par_phrase_max` s'applique au RÉCIT lu par le parent ;
- `mots_par_replique_enfant_max` s'applique à chaque réplique (et donc à chaque phrase) de l'enfant ;
- `graphemes_a_eviter` ne vaut que pour les répliques de l'enfant ; les prénoms et les mots-outils sont autorisés ;
- l'ajustement (-1 trop dur, +1 trop facile) décale le niveau dans `ordre` (le CP descend en `CP_debut`).
Valeurs par défaut intégrées si le fichier est absent ou incomplet.

Conventions de comptage (documentées pour que tout le monde compte pareil) :
- un mot = une suite de lettres ; l'apostrophe et le trait d'union lient (« l'épée », « est-ce » = 1 mot) ;
- une phrase se termine par . ! ? ou … ;
- répliques enfant = blocs `voix == "enfant"` (héros et co-lecteurs) ; répliques du héros = celles sans `lecteur` ;
- syllabes : heuristique orale (groupes de voyelles, « e » final muet retiré). Un mot long = 3 syllabes ou plus ;
- nom propre = mot à majuscule qui n'ouvre pas la phrase, ou nom d'un personnage des blocs.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
NIVEAUX_JSON = RACINE / "data" / "niveaux.json"

ORDRE_DEFAUT = ["CP_debut", "CP", "CE1", "CE2", "CM1", "CM2"]

_CP_OUTILS = ["le", "la", "les", "un", "une", "des", "et", "est", "il", "elle", "on", "je", "tu", "nous", "a", "as",
              "de", "du", "à", "là", "y", "c'est", "pas", "ne", "qui", "que", "oui", "non", "moi", "toi", "va", "vu"]

# Valeurs par défaut, alignées sur data/niveaux.json v1 (head-of-story fait foi).
NIVEAUX_DEFAUT: dict[str, dict] = {
    "CP_debut": {
        "mots_par_phrase_max": 12, "mots_par_replique_enfant_min": 2, "mots_par_replique_enfant_max": 4,
        "part_enfant_pct": 10, "nb_mots_chapitre": 300, "nb_repliques_enfant": [5, 7],
        "graphemes_a_eviter": ["oi", "an/en/am/em", "in/ain/ein/im/un", "au/eau", "eu/œu", "ai/ei/è/ê", "gn",
                               "ill/ail/eil/euil/ouil", "oin", "ien", "tion", "ph", "qu",
                               "c et g doux (ce, ci, ge, gi)", "x", "w", "k", "y entre voyelles",
                               "consonnes doubles", "groupes de consonnes (bl, cr, str, tr…)"],
        "mots_outils_autorises": _CP_OUTILS,
    },
    "CP": {
        "mots_par_phrase_max": 14, "mots_par_replique_enfant_min": 2, "mots_par_replique_enfant_max": 6,
        "part_enfant_pct": 15, "nb_mots_chapitre": 380, "nb_repliques_enfant": [6, 9],
        "graphemes_a_eviter": ["in/ain/ein/im", "au/eau", "eu/œu", "gn", "ill/ail/eil/euil/ouil", "oin", "ien",
                               "tion", "ph", "c et g doux (ce, ci, ge, gi, ç)", "x", "w", "y entre voyelles",
                               "mots de plus de 3 syllabes"],
        "mots_outils_autorises": _CP_OUTILS + ["avec", "dans", "sur", "vite", "aussi"],
    },
    "CE1": {
        "mots_par_phrase_max": 16, "mots_par_replique_enfant_min": 3, "mots_par_replique_enfant_max": 9,
        "part_enfant_pct": 25, "nb_mots_chapitre": 480, "nb_repliques_enfant": [7, 11],
        "graphemes_a_eviter": ["ph", "mots de plus de 4 syllabes"], "mots_outils_autorises": [],
    },
    "CE2": {
        "mots_par_phrase_max": 18, "mots_par_replique_enfant_min": 3, "mots_par_replique_enfant_max": 12,
        "part_enfant_pct": 35, "nb_mots_chapitre": 580, "nb_repliques_enfant": [8, 12],
        "graphemes_a_eviter": ["mots de plus de 5 syllabes"], "mots_outils_autorises": [],
    },
    "CM1": {
        "mots_par_phrase_max": 20, "mots_par_replique_enfant_min": 4, "mots_par_replique_enfant_max": 15,
        "part_enfant_pct": 45, "nb_mots_chapitre": 700, "nb_repliques_enfant": [9, 14],
        "graphemes_a_eviter": [], "mots_outils_autorises": [],
    },
    "CM2": {
        "mots_par_phrase_max": 22, "mots_par_replique_enfant_min": 4, "mots_par_replique_enfant_max": 18,
        "part_enfant_pct": 55, "nb_mots_chapitre": 850, "nb_repliques_enfant": [10, 16],
        "graphemes_a_eviter": [], "mots_outils_autorises": [],
    },
}

# Seuils propres à l'évaluation (pas dans niveaux.json).
ACCROCHE_MOTS_MAX = {"CP_debut": 8, "CP": 8, "CE1": 10, "CE2": 12, "CM1": 14, "CM2": 14}
MOTS_LONGS_ENFANT_PCT_MAX = {"CP_debut": 5, "CP": 10, "CE1": 15, "CE2": 20, "CM1": 30, "CM2": 35}

_LETTRE = "A-Za-zÀ-ÖØ-öø-ÿœŒæÆ"
_MOT = re.compile(f"[{_LETTRE}]+(?:['’\\-][{_LETTRE}]+)*")
_VOYELLES = "aeiouyàâäéèêëîïôöùûüÿœæ"
_V = "aeiouyàâéèêëîïôûù"
_GROUPE_VOYELLES = re.compile(f"[{_VOYELLES}]+")


# ---------------------------------------------------------------- outils texte
def mots(texte: str) -> list[str]:
    return _MOT.findall(texte or "")


def phrases(texte: str) -> list[str]:
    morceaux = re.split(r"(?<=[.!?…])[\s»”\"]+(?=\S)", (texte or "").strip())
    return [p for p in morceaux if mots(p)]


def syllabes(mot: str) -> int:
    """Heuristique de syllabes orales en français (suffisante pour repérer les mots longs)."""
    m = mot.lower().replace("’", "'").split("'")[-1]  # « l'épée » -> « épée »
    total = 0
    for p in m.split("-"):
        if not p:
            continue
        p = re.sub(r"(?<=[^aeiouyéèêàâîôû])e?s$", "", p) if len(p) > 3 else p
        p = re.sub(r"(?<=[^aeiouyéèêàâîôû])e$", "", p) if len(p) > 2 else p
        p = re.sub(r"(?<=[^aeiouy])ent$", "", p) if len(p) > 5 else p  # « mangent »
        p = re.sub(r"(?<=[aeiou])y(?=[aeiou])", "-", p)  # « incroyable » : in-cro-ya-ble
        n = len(_GROUPE_VOYELLES.findall(p)) + len(re.findall(r"é[aoâô]", p))  # hiatus : « théâtre »
        total += max(n, 1)
    return total


# ---------------------------------------------------------------- graphèmes
_DOUBLES = re.compile(r"(bb|cc|dd|ff|gg|ll|mm|nn|pp|rr|ss|tt|zz)")
_GROUPES = re.compile(r"[bcdfgkptv][lr]|str|sp|sc|st(?=[aeiouyéèê])")
_DOUX = re.compile(r"c[eiyéèê]|ç|g[eiyéèê]")


def compiler_graphemes(liste: list[str]) -> tuple[list[tuple[str, re.Pattern]], int | None]:
    """Transforme la liste lisible de niveaux.json en motifs. Renvoie (motifs, syllabes_max)."""
    motifs: list[tuple[str, re.Pattern]] = []
    syll_max = None
    for brut in liste or []:
        e = brut.lower().strip()
        m = re.match(r"mots de plus de (\d+) syllabes", e)
        if m:
            syll_max = int(m.group(1))
            continue
        if e.startswith("c et g doux"):
            motifs.append(("c/g doux", _DOUX))
        elif e.startswith("consonnes doubles"):
            motifs.append(("consonne double", _DOUBLES))
        elif e.startswith("groupes de consonnes"):
            motifs.append(("groupe de consonnes", _GROUPES))
        elif e.startswith("y entre voyelles"):
            motifs.append(("y entre voyelles", re.compile(r"[aeiou]y[aeiou]")))
        else:
            tete = re.sub(r"\s*\(.*$", "", e).strip()
            if " " in tete or not tete:
                continue  # règle descriptive (« lettres muettes… ») : laissée au jugement du Relecteur
            for g in tete.split("/"):
                g = g.strip()
                if not g or not re.fullmatch(f"[{_LETTRE}]+", g):
                    continue
                if re.fullmatch(r"[aeiouéèêœ]+[nm]", g):
                    # voyelle nasale : seulement si elle n'est pas suivie d'une voyelle ou de n/m (« une », « ami »)
                    pat = re.compile(re.escape(g) + f"(?![{_V}nm])")
                else:
                    pat = re.compile(re.escape(g))
                motifs.append((g, pat))
    return motifs, syll_max


# ---------------------------------------------------------------- niveaux
def charger_niveaux(chemin: Path | str | None = None) -> dict:
    """Contenu brut de data/niveaux.json ({} si absent ou illisible)."""
    chemin = Path(chemin) if chemin else NIVEAUX_JSON
    try:
        brut = json.loads(chemin.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return brut if isinstance(brut, dict) else {}


def _table(niveaux: dict) -> tuple[dict, list[str]]:
    """Accepte le fichier complet ({"ordre", "niveaux": {...}}) ou une table plate {"CP": {...}}."""
    table = niveaux.get("niveaux") if isinstance(niveaux.get("niveaux"), dict) else niveaux
    ordre = niveaux.get("ordre") if isinstance(niveaux.get("ordre"), list) else ORDRE_DEFAUT
    return table, ordre


def parametres_niveau(niveau: str, niveaux: dict | None = None, ajustement: int = 0) -> dict:
    """Paramètres effectifs : niveau du héros décalé dans `ordre` par l'ajustement (-1, 0, +1)."""
    source = niveaux if niveaux is not None else charger_niveaux()
    table, ordre = _table(source)
    niveau = (niveau or "CP").upper().replace("_DEBUT", "_debut")
    if niveau not in ordre:
        niveau = "CP" if "CP" in ordre else ordre[0]
    i = ordre.index(niveau)
    j = min(max(i + int(ajustement or 0), 0), len(ordre) - 1)
    cible = ordre[j]
    params = dict(NIVEAUX_DEFAUT.get(cible) or NIVEAUX_DEFAUT["CP"])
    params.update({k: v for k, v in (table.get(cible) or {}).items() if v is not None})
    params["niveau_effectif"] = cible
    return params


# ---------------------------------------------------------------- calcul
def _stats(valeurs: list[int]) -> dict:
    if not valeurs:
        return {"moyenne": 0.0, "max": 0, "n": 0}
    return {"moyenne": round(sum(valeurs) / len(valeurs), 1), "max": max(valeurs), "n": len(valeurs)}


def _noms_propres(texte: str) -> set[str]:
    noms = set()
    for p in phrases(texte):
        for k, m in enumerate(mots(p)):
            if k > 0 and m[0].isupper():
                noms.add(m.lower())
    return noms


def compute_metrics(chapter: dict, niveau: str, niveaux: dict | None = None, ajustement: int = 0,
                    noms_autorises: list[str] | None = None) -> dict:
    """Calcule les métriques objectives d'un chapitre et ses dépassements par rapport au niveau.

    `chapter` : dict au format Chapter (au minimum `blocs`, idéalement `accroche`).
    `niveau` : niveau du héros ("CP" … "CM2"). `niveaux` : contenu de data/niveaux.json (chargé si None).
    `ajustement` : -1 (avis « trop dur »), 0, +1 (« trop facile »), cumulé selon les règles de niveaux.json.
    `noms_autorises` : prénoms et noms de l'histoire (fiche héros, proches), jamais comptés comme difficiles.
    """
    params = parametres_niveau(niveau, niveaux, ajustement)
    eff = params["niveau_effectif"]
    motifs, syll_max = compiler_graphemes(params.get("graphemes_a_eviter") or [])
    outils = {o.lower() for o in params.get("mots_outils_autorises") or [] if " " not in o}

    blocs = chapter.get("blocs") or []
    noms = {n.lower() for n in noms_autorises or []}
    for b in blocs:
        for cle in ("personnage", "lecteur"):
            if b.get(cle):
                noms |= {x.lower() for x in mots(b[cle])}
        noms |= _noms_propres(b.get("texte", ""))

    mots_enfant: list[str] = []
    mots_parent: list[str] = []
    repliques: list[dict] = []
    phrases_parent: list[dict] = []

    for i, b in enumerate(blocs):
        texte = b.get("texte", "")
        ms = mots(texte)
        if b.get("voix") == "enfant":
            mots_enfant += ms
            repliques.append({"bloc": i, "personnage": b.get("personnage"), "heros": not b.get("lecteur"),
                              "texte": texte, "mots": len(ms)})
        else:
            mots_parent += ms
            phrases_parent += [{"bloc": i, "texte": p, "mots": len(mots(p))} for p in phrases(texte)]

    total = len(mots_enfant) + len(mots_parent)
    part_enfant = round(100 * len(mots_enfant) / total, 1) if total else 0.0
    rep_heros = [r for r in repliques if r["heros"]]

    def difficile_possible(m: str) -> bool:
        return m.lower() not in noms and m.lower() not in outils

    longs_enfant = sorted({m for m in mots_enfant if syllabes(m) >= 3 and m.lower() not in noms}, key=str.lower)
    nb_longs_enfant = sum(1 for m in mots_enfant if syllabes(m) >= 3 and m.lower() not in noms)
    pct_longs_enfant = round(100 * nb_longs_enfant / len(mots_enfant), 1) if mots_enfant else 0.0
    trop_longs = sorted({m for m in mots_enfant if syll_max and syllabes(m) > syll_max and difficile_possible(m)})
    nb_longs_total = len({m.lower() for m in mots_enfant + mots_parent if syllabes(m) >= 3})

    g_enfant: dict[str, list[str]] = {}
    for m in mots_enfant:
        if not difficile_possible(m):
            continue
        bas = m.lower()
        for nom, pat in motifs:
            if pat.search(bas):
                g_enfant.setdefault(bas, [])
                if nom not in g_enfant[bas]:
                    g_enfant[bas].append(nom)

    accroche_mots = len(mots(chapter.get("accroche", "")))
    rmax = params["mots_par_replique_enfant_max"]
    rmin = params.get("mots_par_replique_enfant_min") or 1
    pmax = params["mots_par_phrase_max"]
    amax = ACCROCHE_MOTS_MAX.get(eff, 10)
    lmax = MOTS_LONGS_ENFANT_PCT_MAX.get(eff, 20)
    cible = params["part_enfant_pct"]
    nb_cible = params["nb_mots_chapitre"]
    plage_rep = params.get("nb_repliques_enfant")

    # ------------------------------------------------------------ dépassements
    dep: list[dict] = []

    def ajoute(metrique, valeur, seuil, gravite, agent, correction):
        dep.append({"metrique": metrique, "valeur": valeur, "seuil": seuil, "gravite": gravite,
                    "agent_cible": agent, "correction": correction})

    longues = [r for r in repliques if r["mots"] > rmax]
    if longues:
        pire = max(longues, key=lambda r: r["mots"])
        grave = "forte" if pire["mots"] > 1.5 * rmax or len(longues) > max(1, len(repliques) // 3) else "faible"
        ajoute("mots_par_replique_enfant", pire["mots"], rmax, grave, "adaptateur",
               f"{len(longues)} réplique(s) enfant dépassent {rmax} mots (pire : bloc {pire['bloc']}, {pire['mots']} "
               f"mots, « {pire['texte'][:60]} »). Couper en répliques de {rmax} mots maximum ou passer la fin dans "
               f"le récit du parent.")

    courtes = [r for r in repliques if r["mots"] < rmin]
    if repliques and len(courtes) > len(repliques) / 2:
        ajoute("mots_par_replique_enfant_min", min(r["mots"] for r in courtes), rmin, "faible", "adaptateur",
               f"{len(courtes)} réplique(s) sur {len(repliques)} font moins de {rmin} mots : l'enfant ne lit presque "
               f"rien. Allonger certaines à {rmin}-{rmax} mots.")

    longues_p = [p for p in phrases_parent if p["mots"] > pmax]
    if longues_p:
        pire = max(longues_p, key=lambda p: p["mots"])
        ajoute("mots_par_phrase_parent", pire["mots"], pmax,
               "forte" if pire["mots"] > 1.5 * pmax else "faible", "redacteur",
               f"{len(longues_p)} phrase(s) du récit dépassent {pmax} mots (pire : bloc {pire['bloc']}, "
               f"« {pire['texte'][:60]}… »). Couper : une action par phrase, pour que l'enfant suive à l'oral.")

    if not repliques:
        ajoute("part_enfant_pct", 0.0, cible, "forte", "redacteur",
               "Aucune réplique pour l'enfant : faire parler le héros (au moins 5 répliques courtes).")
    elif part_enfant < cible * 0.6:
        ajoute("part_enfant_pct", part_enfant, cible, "faible", "adaptateur",
               f"L'enfant lit {part_enfant} % du texte (cible {cible} %). Ajouter des répliques courtes au héros.")
    elif part_enfant > cible * 1.6:
        ajoute("part_enfant_pct", part_enfant, cible, "forte" if eff.startswith("CP") else "faible", "adaptateur",
               f"L'enfant lit {part_enfant} % du texte (cible {cible} %) : trop de charge pour son niveau. "
               f"Transférer du texte vers le récit du parent.")

    if isinstance(plage_rep, list) and len(plage_rep) == 2 and repliques:
        n = len(rep_heros)
        if n < plage_rep[0] or n > plage_rep[1]:
            ajoute("nb_repliques_heros", n, plage_rep, "faible", "adaptateur",
                   f"Le héros a {n} réplique(s) ; viser {plage_rep[0]} à {plage_rep[1]} à ce niveau.")

    if total > nb_cible * 1.15:
        ajoute("nb_mots_chapitre", total, nb_cible, "forte" if total > nb_cible * 1.5 else "faible", "adaptateur",
               f"{total} mots pour une cible de {nb_cible} (±15 %). Couper les descriptions, garder l'action.")
    elif total < nb_cible * 0.6:
        ajoute("nb_mots_chapitre", total, nb_cible, "faible", "redacteur",
               f"{total} mots seulement pour une cible de {nb_cible} : le chapitre manque de matière.")

    if pct_longs_enfant > lmax:
        ajoute("mots_longs_enfant_pct", pct_longs_enfant, lmax,
               "forte" if pct_longs_enfant > 2 * lmax else "faible", "adaptateur",
               f"{pct_longs_enfant} % de mots de 3 syllabes ou plus dans les répliques enfant "
               f"({', '.join(longs_enfant[:6])}). Remplacer par des mots courts et fréquents.")

    if trop_longs:
        ajoute("mots_trop_longs_enfant", len(trop_longs), syll_max, "forte" if len(trop_longs) >= 3 else "faible",
               "adaptateur", f"Mots de plus de {syll_max} syllabes dans les répliques : {', '.join(trop_longs[:6])}.")

    if g_enfant:
        nb = len(g_enfant)
        ajoute("graphemes_complexes_enfant", nb, 0, "forte" if nb >= 4 else "faible", "adaptateur",
               f"Graphèmes pas encore vus au niveau {eff} dans les répliques enfant : "
               + ", ".join(f"{m} ({'/'.join(g)})" for m, g in list(g_enfant.items())[:6])
               + ". Trouver un mot plus simple ou passer le mot dans le récit du parent.")

    if accroche_mots > amax:
        ajoute("accroche_mots", accroche_mots, amax, "faible", "redacteur",
               f"Accroche de {accroche_mots} mots : elle doit se lire en 10 secondes ({amax} mots maximum).")

    fortes = sum(1 for d in dep if d["gravite"] == "forte" and d["agent_cible"] == "adaptateur")
    faibles = sum(1 for d in dep if d["gravite"] == "faible" and d["agent_cible"] == "adaptateur")
    # Plafond pour le critère niveau_lecture (/15), imposé au Relecteur.
    plafond = 15 if (fortes, faibles) == (0, 0) else 12 if fortes == 0 and faibles <= 2 else 9 if fortes <= 1 else 5

    return {
        "niveau": (niveau or "CP").upper(),
        "ajustement": int(ajustement or 0),
        "niveau_effectif": eff,
        "seuils": {
            "mots_par_phrase_parent_max": pmax,
            "mots_par_replique_enfant_min": rmin,
            "mots_par_replique_enfant_max": rmax,
            "part_enfant_pct": cible,
            "nb_mots_chapitre": nb_cible,
            "nb_repliques_heros": plage_rep,
            "mots_longs_enfant_pct_max": lmax,
            "syllabes_max_enfant": syll_max,
            "accroche_mots_max": amax,
            "graphemes_controles": [nom for nom, _ in motifs],
        },
        "nb_mots_total": total,
        "nb_mots_enfant": len(mots_enfant),
        "nb_mots_parent": len(mots_parent),
        "part_enfant_pct": part_enfant,
        "nb_repliques_enfant": len(repliques),
        "nb_repliques_heros": len(rep_heros),
        "mots_par_replique_enfant": _stats([r["mots"] for r in repliques]),
        "mots_par_phrase_parent": _stats([p["mots"] for p in phrases_parent]),
        "mots_longs_enfant": longs_enfant,
        "mots_longs_enfant_pct": pct_longs_enfant,
        "nb_mots_longs_total": nb_longs_total,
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
