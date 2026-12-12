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

## 2026-12-12 — Démo v1 (data/demo/leo-ch4-opt1 et opt2)
- Une réplique d'animal (« Miaou ! ») ou d'adulte = `voix: "parent"` sans `lecteur` : le rendu la classe `adulte`, sans repère ★. Avec `voix: "enfant"`, rendu.py lui colle le prénom du héros.
- Scènes dessinables : un seul instant (« poignée à moitié tournée, rai de lumière sous la porte » plutôt que « la poignée tourne ») ; chaque personnage placé (gauche, droite, premier plan) avec son expression ; « de face » + lunettes rondes rouges / dent en moins pour Léo. Piège de l'étalon : objet à deux endroits dans la même case (plume sur le seuil ET dans la main).
- La couronne a disparu : écrire « tête nue sans couronne » pour la Reine Dupuis à chaque case, sinon le générateur la lui remet (canon brand = couronne dorée).
- Le gabarit `choc` met en grand la DERNIÈRE case de la planche : y placer la case-choc. 10 cases (ouverture 2 + 4 + 4) = 4 pages A4 et un avertissement de rendu.py, déjà vrai pour l'étalon.
- Bulles CP_debut validées par metrics : « Pas si vite, Tom ! », « Vite, vite ! », « Oh non, Tom ! », « Un bout ? C'est bon ! », « Sous la tour, là ! », « Moustache ? Où es-tu ? », « C'est à qui ? », « Non ? C'est non ? », « Pas Moustache… ». À éviter : « trappe », « trou » (tr), « Reine » dans une bulle (ei).
- Une case de silence sans bulle (sourcil de la Reine) compte comme un temps fort et fait retomber les répliques du héros dans la fourchette 5-7.
- Script de construction (blocs dérivés, prompts d'image avec style, canon et proches, metrics) : refaire à partir de schemas.blocs_depuis_planches + rendu.consignes_cases.
