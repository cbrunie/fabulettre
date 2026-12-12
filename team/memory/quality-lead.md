# Carnet de quality-lead

Apprentissages, prompts qui marchent, pièges rencontrés. Ajouter en bas, une ligne datée par entrée.


- 2026-12-12 Sprint 1 : livrés `src/prompts/review/{relecteur,gardien_heros}.md`, `evals/metrics.py` (+ `test_metrics.py`, 10 tests), paires `evals/paires/leo-ch4/` (bon 83, plat 62, trop_dur 45) et `evals/README.md`.
- 2026-12-12 Grille : échelles ancrées par critère ; « chapitre plat » défini (2 conditions sur 5) => envie_de_lire <= 10 => score <= 70 ; éliminatoire => score <= 40. Le pipeline (`normaliser_evaluation`, cto) recalcule le score avec ces mêmes plafonds : toute nouvelle règle de plafond doit y être reportée.
- 2026-12-12 Sans image ni prompt d'illustration, ressemblance_heros et style_graphique valent 5 (non vérifiable), jamais 10 : sinon un texte plat gagne 20 points gratuits.
- 2026-12-12 Piège : `data/niveaux.json` (head-of-story) a sa propre sémantique. `mots_par_phrase_max` = récit parent ; graphèmes en notation « an/en/am/em » + règles descriptives ; niveau `CP_debut` pour « trop dur » au CP ; mots-outils autorisés. `metrics.py` parse tout ça (nasales seulement hors voyelle/n/m suivante, prénoms exclus). Relire ce fichier avant toute modif des seuils.
- 2026-12-12 Piège : écrire les paires APRÈS avoir lu `data/situations/*.json`. Première version de bon.json faisait de Tom un froussard, or Tom est « gourmand, trop pressé, courageux » et co-lecteur : le « bon » chapitre aurait perdu des points en continuité.
- 2026-12-12 Écrire des répliques CP_debut est très contraint (pas de an/en/oi/ai/eu, pas de groupes de consonnes ni de doubles). Répliques qui passent : « On va où ? », « Tu as vu ? », « Qui est là ? », « Chut ! Là ! », « Du salami ? », « Je lis le code ! ».
- 2026-12-12 Les métriques ne voient pas l'ennui : plat.json passe 0 alerte (testé). C'est le Relecteur qui doit le sanctionner ; c'est l'argument jury « une IA qui note une IA, mais bornée par des mesures ».
- 2026-12-12 À faire : passer les 3 paires au vrai Relecteur (3 passages chacun) dès que la clé est là, noter les écarts ici ; ajouter une paire CE1 et une CM1 ; brancher le panel de lecteurs (écart > 10 = signal).
