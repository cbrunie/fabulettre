# Carnet de head-of-story

Apprentissages, prompts qui marchent, pièges rencontrés. Ajouter en bas, une ligne datée par entrée.


## 2026-12-12 — Sprint 1 (fiches, situations, bibles, niveaux, prompts, goûts, étalon)
- Le visuel des héros et des proches vient de `brand/heros/<id>.md` (creative-director, canon figé) ; le caractère vient de `data/heros/*.json` (moi). Toujours relire les fiches brand avant d'écrire une apparence (Tom coupé au bol avec un bouclier, Malo 5 ans avec un doudou lapin, pansement de Sacha sur le genou GAUCHE…).
- La lettre est une BD (décision des fondateurs) : le Scénariste sort `scenes` (cases : id, page, scene, cadrage, personnages), le Rédacteur et l'Adaptateur sortent `planches` (cartouche = parent, bulles = enfant). Le texte n'est jamais dans l'image.
- Les variables Jinja sont des dicts (pas des chaînes JSON). Le pipeline ajoute en « Données » toute variable que le template ne cite pas : pour économiser des tokens, citer les variables inutiles dans `{% set _non_transmis = [...] %}` (l'Archiviste est passé de 22 000 à 5 500 caractères).
- `evals/metrics.py` détecte les graphèmes par simple sous-chaîne : `graphemes_a_eviter` doit contenir des graphèmes atomiques (« oi », « an »), et les règles descriptives vont dans `regles_a_eviter`. Le héros y est reconnu à l'absence de `lecteur`.
- Toujours passer l'étalon dans `metrics.compute_metrics` : ma première version dépassait mes propres seuils (497 mots pour 300). En BD, le texte baisse fortement : 251 mots pour 10 cases au CP_debut.
- Bulles CP_debut qui marchent (2 à 4 mots, syllabes simples) : « On y va ! », « C'est sûr, Tom ? », « Sûr de sûr ! », « Pas de bobo ! », « Qui est là ? », « C'est moi ! Pardon ! », « Là, de l'or ! », « On file, Tom ? », « Oh non… ». Pièges : « Même pas mal » (ê), « attends » (an, tt), « rat » (t muet), « perle » (er), « trois » (oi).
- Formulations de prompt utiles : « tu simplifies la lecture, jamais l'histoire » (Adaptateur) ; « l'idée libre est prise au pied de la lettre, jamais moquée, jamais un rêve, jamais annulée à la case suivante » ; « une bulle n'est jamais du remplissage » ; « le cartouche dit ce que l'image ne montre pas ».
- Énigmes : préférer les types qui tiennent en texte seul (code à symboles ▲ ★ ●, syllabes mélangées, mots mêlés, charade) ; un labyrinthe ou des points à relier exigent un dessin que personne ne fait.
- Avis « trop dur » au CP : niveau d'appui `CP_debut` (dans `ordre` de niveaux.json, déjà lu par metrics). L'avis change ce que lit l'enfant, jamais la maturité de l'intrigue.
