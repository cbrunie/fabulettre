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

## 2026-12-12 — Démo v2 (data/demo/nina-ch1, sacha-ch2, écrits à la main)
- Bulle du héros SANS `lecteur` dans le fichier (pas `"lecteur": "Nina"` comme l'étalon) : ainsi `python3 evals/metrics.py fichier NIVEAU ajust` en ligne de commande compte bien ses répliques (sinon 0 réplique héros). Le co-lecteur garde `lecteur` ; adulte, animal ou méchant = `voix: "parent"`.
- Constructeur réutilisable : écrire seulement titre, accroche, planches, options, énigme et mémoire en Python, puis ChapterText -> blocs -> prompts via `art/dessinateur.md` (mêmes variables que scripts/demo_prompts.py, `references: []`) -> Chapter.model_validate -> metrics. 15 minutes par chapitre.
- Au CM1 et au CE2, en BD, la part enfant plafonne vers 30-33 % (cible 45 / 35) sans dépassement signalé (seuil à 60 % de la cible). Pour la monter : 3e bulle du héros sur les cases calmes (« Ne t'en fais pas, Lapin. Je passe devant, comme toujours. »), jamais sur la case de silence.
- Ressorts qui marchent pour un chapitre 1 : grenier + carnet interdit + carte + indice de l'adulte avec clin d'œil + cachette sous un objet du décor + escalier + son inattendu (la chanson de Mamie sifflée en bas alors qu'elle est dans la maison). Le petit frère qui pose la question bête trouve la trappe.
- Rouleau « vide » qui ne parle qu'à la lune (merveilleux autorisé par la bible ninja) ; c'est le chien qui le révèle en éternuant : l'animal agit, il n'est pas décor. Le code du rouleau (U F N Q M F, A=B) EST l'énigme papier : l'enfant décode ce que les héros n'ont pas encore lu.
- Dans les scènes, aucune écriture dessinable : « carte dessinée à la main, sans aucune écriture », « une rangée de petits traits argentés flous, illisibles ». Le texte du code n'est que dans le cartouche.
- Méchant : « capuche rabattue qui laisse le visage dans l'ombre (jamais de masque) », ajouté au bloc Proches de brand/heros/sacha.md.

## 2026-12-12 — Démo v2 (data/demo/ines-ch7, data/demo/timeo-ch1, écrits à la main faute de clé)
- Méthode rapide : source JSON (titre, accroche, planches, options, énigme, mémoire) → ChapterText (numérote, dérive les blocs) → prompts d'image rendus avec `art/dessinateur.md` exactement comme `scripts/demo_prompts.py` (formats de `rendu.consignes_cases`) → `Chapter.model_validate` → metrics sur une copie passée par `sans_lecteur_heros`. 20 min par chapitre.
- Les prompts de l'étalon Léo étaient assemblés à la main (pas de canon héros, « ` et ` » parasite) : les nouveaux chapitres utilisent le vrai template, plus fidèle.
- Un personnage qui n'est pas dans `proches` (robot Crêpito, le renard) n'a pas de fiche : décrire son apparence complète dans CHAQUE scène où il apparaît (couleur, roue, œil, poêle sur la tête…).
- Choix libre « on demande au robot du vaisseau » : le robot existe, il est drôle (machine de Papi Jo qui marche « presque », lance des crêpes) ET il fait avancer l'enquête (message complet). Une idée libre doit résoudre un fil et en ouvrir un autre.
- Fourchettes atteintes : CE1 11 cases, 392 mots, 24 % enfant, 11 répliques héros ; CE2 12 cases, 490 mots, 26 % enfant, 12 répliques héros. Au CE2, cartouches courts + répliques de 8-10 mots sinon la part enfant tombe sous 21 %.
- Piège : une réplique CE1 « Ça, ce ne sont pas… » fait 10 mots : compter les petits mots. 11 ou 12 cases = 4 pages A4 (avertissement rendu.py, comme l'étalon).
- Le canon brand peut bouger pendant qu'on écrit (Romane a reçu « peau mate ») : relire `brand/heros/<id>.md` juste avant de construire les prompts.
- Énigme « message caché » (première lettre de chaque ligne) : parfaite au CE1, se relie au chapitre (BLEU). Code décalé A=B au CE2 avec l'alphabet en aide.
