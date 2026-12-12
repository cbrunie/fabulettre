# Contrats de données (v1, fixés par le CEO)

Tous les agents respectent ces formats. Les modèles Python (pydantic) qui les implémentent vivent dans `src/fabulettre/schemas.py` (propriétaire : cto). Les noms de champs sont en français et en snake_case. Changer un contrat = nouvelle entrée dans `team/memory/decisions.md`.

## Stack
Python 3.11+. Texte : Claude (API Anthropic). Images : Gemini « Nano Banana » (API Google AI Studio). Clés **uniquement** en variables d'environnement : `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`. Les noms de modèles et les tarifs sont configurables (`.env.example`). Mode `--mock` sans réseau. CLI : `python -m fabulettre generate --situation <id> [--choix 1|2|"idée libre"] [--avis parfait] [--mock] [--score-min 80 --iterations-max 3]`.

## Fichiers de données (`data/`, propriétaire : head-of-story)
- `data/heros/<id>.json` : **Hero**
- `data/situations/<id>.json` : **ChapterRequest** prête à l'emploi (`nina-ch1`, `leo-ch4`, `ines-ch7`, `sacha-ch2`)
- `data/univers/<univers>.md` : bible d'univers (ton, lieux, règles, vocabulaire)
- `data/niveaux.json` : paramètres de lecture par niveau (voir plus bas)
- `data/gouts.json` : questions de détection des goûts et règles de déduction

## Hero
```json
{ "id": "leo", "prenom": "Léo", "age": 6, "classe": "CP", "niveau": "CP",
  "niveau_description": "Déchiffre des mots simples, syllabe par syllabe",
  "apparence": "Cheveux bruns bouclés, lunettes rondes rouges, une dent en moins",
  "signes_distinctifs": ["lunettes rondes rouges", "dent en moins", "cheveux bruns bouclés"],
  "caractere": "Prudent, curieux, pose mille questions",
  "proches": [{"nom": "Tom", "role": "copain, écuyer", "caractere": "..."}],
  "univers": "medieval", "style_graphique": "bd_europeenne",
  "co_lecteurs": [] }
```
`co_lecteurs` : prénoms des autres enfants qui lisent des répliques (frères, sœurs, copains).

`preferences` (optionnel, `null` par défaut) : goûts et garde-fous saisis par le parent dans le formulaire (`web/lib/fiche.ts`). Objet libre, conservé tel quel de bout en bout (`hero.json`, export web). Clés connues :
```json
"preferences": { "ton": {"principal": "humour", "secondaire": "mystere", "niveau_frisson": 1},
  "interets": ["les énigmes"], "mission": "résoudre un mystère",
  "compagnon": {"espece": "chat", "nom": "Pistache", "est_reel": false},
  "a_eviter": ["fins tristes", "monstres effrayants"], "intensite": "douce | aventure | frissons",
  "alerte_niveau": null, "explication_parent": "…" }
```
Le pipeline le passe aux prompts sous le nom `gouts`. `a_eviter` et `intensite` sont des **interdits** pour le Scénariste et le Rédacteur ; pour le Relecteur, un sujet de `a_eviter` présent dans la lettre rend `adequation_age` éliminatoire.

## ChapterRequest (entrée du workflow)
```json
{ "hero": { ... }, "chapitre_numero": 4, "chapitres_total": 12,
  "memoire": { ... } | null,
  "options_proposees": ["Descendre par la trappe", "Prévenir la Reine d'abord"] | [],
  "choix": {"type": "option" | "idee_libre", "valeur": "Descendre par la trappe"} | null,
  "avis": "trop_facile" | "parfait" | "trop_dur" | null,
  "reglages": {"score_min": 80, "iterations_max": 3} }
```

## Memoire (continuité, tenue par l'Archiviste)
```json
{ "resume": "…", "faits_etablis": ["La couronne de la Reine Dupuis a disparu"],
  "personnages": [{"nom": "Moustache", "caractere": "chat malin, guide", "etat": "…"}],
  "objets": ["…"], "lieux": ["…"], "fils_ouverts": ["Qui a volé la couronne ?"],
  "niveau_courant": {"niveau": "CP", "ajustement": -1 | 0 | 1} }
```
Pour une situation du brief (chapitre > 1), la mémoire initiale est construite à partir du résumé fourni.

## Chapter (sortie du workflow)
```json
{ "titre": "…", "accroche": "Phrase de page 1, lisible en 10 secondes",
  "blocs": [ {"voix": "parent", "texte": "…"},
             {"voix": "enfant", "personnage": "Léo", "texte": "On y va !"},
             {"voix": "enfant", "personnage": "Tom", "lecteur": "Tom", "texte": "…"} ],
  "illustrations": [ {"id": "ill-1", "scene": "…", "prompt": "…", "fichier": "out/…/ill-1.png"} ],
  "options_suite": ["…", "…"],
  "enigme": {"type": "code_secret|rebus|labyrinthe|…", "consigne": "…", "contenu": "…", "solution": "…"},
  "memoire": { ...Memoire mise à jour... },
  "evaluation": { "score": 84, "criteres": {"envie_de_lire": 22, "...": 0}, "remarques": [ ... ] },
  "generation": { "iterations": [ ... ], "iteration_retenue": 2, "statut": "pret_a_relire" | "a_arbitrer",
                  "cout_eur": 0.42, "cout_texte_eur": 0.25, "cout_images_eur": 0.17,
                  "images_reutilisees": 5, "economie_cache_eur": 0.20, "duree_s": 95, "appels_ia": 14 } }
```

## Découpage BD (v2 : la lettre est une bande dessinée)
Le Chapter contient un champ `planches`, qui est la **source principale** de la mise en page. Les `blocs` restent, déduits des planches dans l'ordre de lecture (pour les métriques et le Relecteur).
```json
"planches": [
  { "page": 1, "gabarit": "ouverture" | "3-cases" | "4-cases" | "5-cases-strip" | "pleine-page" | "...",
    "cases": [
      { "id": "c1", "scene": "Ce qu'on voit (pour le Dessinateur)", "cadrage": "plan_large" | "plan_moyen" | "gros_plan" | "plongee" | "contre_plongee",
        "personnages": ["Léo", "Tom"], "illustration_id": "ill-c1",
        "cartouche": "Texte narratif lu par le parent (peut être vide)",
        "bulles": [ {"personnage": "Léo", "voix": "enfant", "lecteur": "Léo", "type": "parole" | "pensee" | "cri" | "chuchote", "texte": "On y va ?"} ],
        "onomatopee": "CRRIII" } ] } ]
```
Règles : **une illustration par case** ; **aucun texte dans les images** (le texte est posé par la mise en page avec nos polices, pour une orthographe exacte et une taille adaptée au niveau) ; l'onomatopée est un élément de mise en page. Le nombre de cases et la quantité de texte par case dépendent du niveau (`data/niveaux.json` : `cases_par_chapitre`, `mots_par_cartouche_max`).

## Thèmes de lettre
`src/layout/themes/<theme>/` (theme.css + variantes de gabarits). Le thème est choisi par l'univers (médiéval, espace, ninja, aventure, vie quotidienne…) ; le style de dessin vient de `style_graphique`. Ajouter un style de lettre = ajouter un dossier de thème, sans toucher au code.

## Evaluation (sortie du Relecteur, propriétaire du prompt : quality-lead)
```json
{ "score": 0-100,
  "criteres": { "envie_de_lire": 0-25, "respect_du_choix": 0-15, "continuite": 0-15,
                "niveau_lecture": 0-15, "adequation_age": 0-10, "ressemblance_heros": 0-10, "style_graphique": 0-10 },
  "eliminatoire": false,
  "remarques": [ {"critere": "niveau_lecture", "agent_cible": "adaptateur", "probleme": "…", "correction": "…"} ] }
```
`agent_cible` ∈ `scenariste | redacteur | adaptateur | dessinateur`. `eliminatoire: true` (contenu inadapté à l'âge) force une nouvelle itération, quel que soit le score.

## Iteration (conservée pour chaque passage de la boucle)
```json
{ "n": 1, "score": 71, "criteres": { ... }, "remarques": [ ... ],
  "agents_relances": ["adaptateur"], "cout_eur": 0.12, "duree_s": 31, "appels_ia": 5,
  "tokens": {"entree": 0, "sortie": 0}, "images": 2 }
```

## Niveaux (`data/niveaux.json`)
Pour chaque niveau (`CP`, `CE1`, `CE2`, `CM1`, `CM2`) : `mots_par_phrase_max`, `mots_par_replique_enfant_max`, `part_enfant_pct`, `nb_mots_chapitre`, `taille_police_enfant_pt`, `nb_illustrations`, `graphemes_a_eviter`, `exemples`. L'avis « trop dur » applique les paramètres du niveau inférieur sur les points concernés, et « trop facile » ceux du niveau supérieur.

## Sorties sur disque
`out/<id-situation>/` (ex. `out/leo-ch4/`, `out/leo-ch4-option2/` ; suffixe slug si `--choix` est passé en ligne de commande) : `chapter.json`, `iterations.json`, `ill-*.png`, `lettre.html` (mise en page, `src/layout/`).

## Prompts
Fichiers Markdown chargés par le pipeline, avec des variables `{{ nom }}` (Jinja2) :
`src/prompts/story/{scenariste,redacteur,adaptateur,archiviste}.md`, `src/prompts/art/{dessinateur,fiche_heros}.md` et `src/prompts/art/styles/<style>.md`, `src/prompts/review/{relecteur,gardien_heros}.md`. Chaque prompt qui attend du JSON en sortie décrit le format exact ci-dessus.
