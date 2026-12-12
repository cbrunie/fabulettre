# Journal des décisions (ADR courts)

Format : `## AAAA-MM-JJ HHhMM — Titre` puis **Contexte / Décision / Conséquences**. Les plus récentes en haut.

## 2026-12-12 — Formulaire d'inscription et backoffice web (product-engineer, issues #11 et #12)
**Contexte** : les fondateurs veulent un formulaire fluide, construit à partir des personas (`docs/jury/dossier-jury.md`), et le backoffice. Déploiement Vercel depuis `web/`.
**Décision** :
- Stack : Next.js 16 (App Router) + TypeScript dans `web/`, CSS maison avec les tokens de `brand/`, aucune base de données ni lib UI. Le formulaire tourne côté client (localStorage) ; le backoffice lit des JSON statiques exportés par `scripts/export_web.py` depuis `out/`.
- **Fusion QCM jury (12 questions) + goûts (10 questions) en 17 écrans, environ 4 min 50** : on garde du QCM le prénom, l'âge, le niveau (N1-N4), l'apparence (cheveux et signes), le caractère en 2 traits, le compagnon, le grand rêve, les proches et les sujets à éviter ; des goûts, q1, q2, q4, q6, q7 et q10. **Coupés** : q3 (doublon du caractère : drôle, courageux, malin, gentil gardent leurs points), q8 (doublon du ton, déjà mesuré par le caractère et le monstre) et q9 (le super-pouvoir, doublon de l'univers), ainsi que la question « avec qui tu vas lire » (remplacée par une case « lit aussi ses répliques » sur un frère, une sœur ou un copain) et l'objet fétiche (fondu dans les signes distinctifs). q5 (animal rêvé) devient le compagnon du QCM.
- Points ajoutés pour les questions du QCM : `CARACTERE_POINTS` et `MISSION_POINTS` dans `web/lib/gouts.ts`. Les règles de `data/gouts.json` sont appliquées telles quelles (q7 triple, départage par q1 puis q2, ordre humour > mystère > frisson > tendresse). Niveau de frisson : celui de q6, plafonné par l'intensité choisie par le parent et à 1 en CP.
- Niveau du contrat : la classe, sauf si le niveau de lecture est plus bas (N1 → CE1 au plus, N2 → CE2, N3 → CM1) : on prend le plus bas et on lève `alerte_niveau`, selon la règle du dossier jury.
- Pas de genre demandé ; un « Il / Elle » facultatif sert à accorder le texte.
- Sortie : une ChapterRequest du chapitre 1 conforme au contrat (validée par pydantic, génération mock réussie avec Timéo). Les données que le contrat n'a pas encore (ton, frisson, intérêts, grand rêve, compagnon, sujets à éviter, intensité) vont dans `hero.preferences`, **ignoré par le pipeline**.
- Backoffice : une génération terminée fait passer une histoire « Lettre à générer » en « Lettre à relire ». Valider → « Lettre à envoyer » ; renvoyer → « Lettre à générer » avec le commentaire. Les décisions restent dans le navigateur.
**Conséquences** : le CTO doit décider s'il ajoute `preferences` au contrat Hero (surtout `a_eviter`, une question de sécurité). « Renvoyer en génération » ne relance pas encore le pipeline. `web/public/generations/` est à réexporter avant chaque déploiement.

## 2026-12-12 — Pipeline v2 (cto, issue #18) : une image par case, cache de scènes, coûts séparés
**Contexte** : la lettre devient une BD (décision ci-dessous, section « Découpage BD » de `docs/CONTRATS.md`).
**Décision** :
- `Chapter.planches[].cases[]` (Case, Bulle) est la source principale. Les `blocs` en sont dérivés dans l'ordre de lecture (cartouche, puis bulles de chaque case). L'ancien format (blocs seuls) est converti en planches, une case par récit du parent. Les cases sont numérotées `c1..cN`, avec `illustration_id = ill-<case>`.
- `cases_par_chapitre` et `mots_par_cartouche_max` sont lus dans `data/niveaux.json`. En leur absence, on prend des valeurs par défaut dans `agents.DEFAUTS_BD` (6 à 8 cases). Garde-fou de coût : au plus `cases_par_chapitre` + 2 images.
- **Dessinateur** : une image par case. La 1re case est dessinée d'abord et sert d'ancre de style (référence n°2, la planche du héros restant la n°1). Les autres cases sont dessinées en parallèle (`IMAGE_CONCURRENCY`, 4 par défaut). Le Gardien contrôle chaque case où le héros apparaît, et seules les cases refusées sont corrigées (`image_a_corriger`).
- **Cache d'images** : la clé est un hachage de scène + cadrage + personnages + style + héros. Une relance qui ne vise que le texte ne redessine rien. Les scènes des cases sont figées après l'Adaptateur, et le Relecteur peut viser des cases précises (`c3`). Chaque itération logge `images_reutilisees` et `economie_cache_eur`.
- **Coûts** : `cout_texte_eur` (texte et vision : agents, Gardien, Relecteur) et `cout_images_eur` sont comptés séparément, dans chaque Iteration, dans Generation, dans `iterations.json` (`cout`, `cache_images`) et dans `etat.json`. Ce sont des ajouts compatibles au contrat Iteration et Generation.
- `normaliser_evaluation` borne `niveau_lecture` à `metriques.plafond_niveau_lecture`. Les métriques reçoivent `noms_autorises` (prénom du héros et noms des proches).
- Les bulles dont `lecteur` est égal au prénom du héros perdent ce champ, parce que `metrics.py` compte le héros aux répliques sans `lecteur`. Le Rédacteur reçoit `exemple_reference` (`data/exemples/leo-ch4-reference.md`).
**Conséquences** : mock leo-ch4 : 7 cases, 66 → 79 → 88, 0,76 €, dont 9 images (0,33 €), et 13 images reprises du cache (environ 0,47 € évités). L'Adaptateur ne doit pas modifier le découpage : s'il le fait, ses changements de scène sont ignorés pour les cases de même id.

## 2026-12-12 — Pipeline v1 (cto) : architecture de la boucle
**Contexte** : sprint 1, squelette Python du workflow (`src/fabulettre/`), mode `--mock` obligatoire.
**Décision** :
- Code dans `src/fabulettre/` (paquet installable, `pip install -e .`), et non `src/pipeline/` + `src/agents/` comme prévu au départ. Cinq modules : `schemas`, `llm`, `agents`, `pipeline`, `mock`, plus la CLI.
- **Relance ciblée avec cascade minimale** : `scenariste` relance tout ; `redacteur` relance Rédacteur et Adaptateur ; `adaptateur` relance l'Adaptateur seul (il affine sa version précédente) ; `dessinateur` relance le Dessinateur seul. Sans remarque mais avec un score trop bas, on vise l'agent du critère le plus faible.
- **Score recalculé par le pipeline** : c'est la somme des critères bornés, avec les plafonds du quality-lead (envie_de_lire ≤ 10 → 70 max, éliminatoire → 40 max). Un `agent_cible` invalide est réparé d'après le critère.
- **Gardien du héros dans l'itération** : il vérifie chaque illustration. En cas d'échec, une correction est faite tout de suite en mode édition (`image_a_corriger`), puis l'image est revérifiée. Un échec restant devient une remarque `dessinateur` du Relecteur.
- **Planche du héros** : `out/_heros/<id>-reference.png`, générée une fois et partagée entre les situations (les deux choix de la démo ont donc le même héros). Elle est toujours la référence n°1, et l'illustration précédente du chapitre est la n°2.
- **Variables des prompts** : le contexte complet est passé. Les variables que le template n'utilise pas sont ajoutées en fin de prompt (section « Données », JSON). Alias : `hero`/`heros`, `niveau`/`niveau_params`. Le rendu Jinja2 utilise `ChainableUndefined` (une variable absente n'arrête pas la génération) et un `tojson` qui garde les accents.
- **Niveau** : `evals/metrics.py::parametres_niveau` (quality-lead) est la source unique. L'avis s'ajoute à `memoire.niveau_courant.ajustement`, borné à [-1, 1].
- **Plan du Scénariste** : format libre, mais les scènes à illustrer sont lues dans `plan.illustrations` ou `plan.scenes` (`[{id, scene, cadrage, personnages}]`). À défaut, elles sont découpées dans le récit.
- **Fichiers** : `out/<situation>[-option2|-slug]/` contient `chapter.json`, `iterations.json` (itérations, appels détaillés, prompts de secours utilisés), `etat.json` (suivi en direct pour le backoffice), `ill-<k>-it<n>.png` (versions), `ill-<k>.png` (version retenue) et `lettre.html` (via `src/layout/rendu.py`).
- Ajout compatible au contrat : `Proche` accepte en plus `apparence`, `signes_distinctifs` et `niveau` (optionnels).
**Conséquences** : head-of-story doit faire sortir au Scénariste un `scenes` dans ce format, et au Rédacteur et à l'Adaptateur le JSON `{titre, accroche, blocs, options_suite, enigme}`. Tant que `src/prompts/story/*.md` manquent, des prompts de secours marqués sont utilisés et signalés dans la console et dans `iterations.json`.

## 2026-12-12 — Organisation de l'équipe d'agents
**Contexte** : hackathon d'une journée, démo à 16h, défi G2M (`docs/BRIEF.md`).
**Décision** : un CEO orchestrateur (la session principale) et 6 agents spécialisés (`.claude/agents/`), une mémoire partagée en fichiers (`team/memory/`) et 6 skills d'équipe (`.claude/skills/`). Priorité absolue à la partie 1 (workflow de génération) ; le backoffice ne démarre que lorsque le pipeline tourne de bout en bout.
**Conséquences** : chaque zone de code a un seul propriétaire, et les agents travaillent en parallèle sur des zones disjointes.

## 2026-12-12 — Renforts : panel de lecteurs, jury simulé, presentation designer
**Contexte** : anticiper les questions difficiles du jury (« une IA qui note une IA », héros reconnaissable, niveau CP).
**Décision** : ajout de l'agent `panel-lecteurs` (avis indépendant, sans accès à la grille), de la skill `/mock-jury` et de l'agent `presentation-designer` (decks .pptx générés par script). Dans le pipeline produit, deux agents prévus pour le CTO : un **Archiviste** (mémoire de continuité : personnages, objets, faits établis, intrigues en cours) et un **Gardien du héros** (compare chaque illustration à la feuille de référence du héros, séparément du Relecteur).
**Conséquences** : questions du jury suivies dans `docs/pitch/jury-questions.md` ; growth-cfo écrit le contenu, presentation-designer en fait les slides.

## 2026-12-12 — La lettre devient une BD très graphique, avec plusieurs styles
**Contexte** : les fondateurs veulent une lettre très graphique, avec un maximum d'images en style bande dessinée et un modèle d'image dédié pour les illustrations. Il y aura beaucoup de styles de lettres.
**Décision** : la lettre est une **planche de BD** : des cases illustrées (une image par case, générée par Gemini Nano Banana), avec des cartouches (lus par le parent) et des bulles (lues par l'enfant) posées **par la mise en page**, pas dans l'image. Raisons : orthographe française exacte, taille de police adaptée au niveau (critère jury n°4), texte modifiable par le gestionnaire sans régénérer l'image, impression nette. Un **système de thèmes** par univers rend les styles de lettre extensibles. Contrat : section « Découpage BD » de `docs/CONTRATS.md`.
**Conséquences** : le Scénariste et le Rédacteur produisent un découpage en cases ; le coût images augmente (environ 6 à 10 images par chapitre, à mesurer) ; le gabarit A4 v1 est remplacé.

## 2026-12-12 — DA v1 issue du template Canva
**Contexte** : le template des fondateurs (copie « Hackathon », DAHdhDmrzaU) est un modèle de marque Hot Wheels / Mattel, avec une photo de personne réelle.
**Décision** : on reprend seulement le langage graphique (orange #FF5F00, jaune #FCDB01, crème #FDF9B4, turquoise #18C8D0, contours noirs, cartes arrondies, badges en étoile, damier), avec des polices libres (Archivo, Lexend, Andika). Aucun logo, personnage ni photo du template. La lettre A4 a une version économe en encre.
**Conséquences** : `brand/DA.md` et `brand/tokens.css` font référence pour tous les supports.

## 2026-12-12 — Formulaire d'inscription et détection des goûts
**Contexte** : les fondateurs veulent un formulaire interactif qui inscrit l'enfant et **détecte ses goûts**. Il n'existe nulle part, on le crée.
**Décision** : un questionnaire rempli par le parent (l'enfant peut répondre à côté de lui). Il collecte la fiche héros (prénom fictif en démo, apparence, caractère, proches, niveau de lecture). Il pose ensuite des questions ludiques (« Plutôt dragons ou fusées ? », « Ton héros préféré est plutôt drôle ou courageux ? ») pour **déduire** l'univers, le style graphique et le ton, au lieu de les demander directement. Il produit le JSON d'entrée du chapitre 1. Le brief exclut toute interface sur écran pour l'enfant : le formulaire est présenté comme un outil du parent, et une version papier (fiche dans la lettre de bienvenue) reste possible.
**Propriétaires** : product-engineer (formulaire), head-of-story (questions et règles goûts → univers et ton), creative-director (DA).

## 2026-12-12 — `hero.preferences` entre dans le contrat et dans les prompts
**Contexte** : jury simulé (`docs/pitch/jury-formulaire.md`, constat 1) : les goûts et garde-fous du formulaire étaient supprimés par pydantic à l'entrée du pipeline.
**Décision** : `Hero.preferences` devient un dict optionnel conservé tel quel (`docs/CONTRATS.md`). Le pipeline le passe aux prompts sous le nom `gouts`. `a_eviter` et `intensite` sont des interdits explicites pour le Scénariste et le Rédacteur ; pour le Relecteur, un sujet évité présent rend `adequation_age` éliminatoire.
**Conséquences** : le backoffice peut afficher ces préférences (export web) ; le mock reste déterministe (il ne lit pas les goûts).

## À trancher par les fondateurs
- [x] DA : extraite du template Canva via le connecteur (voir la décision DA v1)
- [ ] Modèle de texte et modèle d'image. Recommandation du CEO : Claude pour le texte, Gemini (génération d'images avec image de référence) pour les illustrations. L'hôte googleapis.com est déjà autorisé par le réseau de l'environnement. (et les clés d'API correspondantes, hors dépôt)
- [ ] Stack (proposition du CEO : Python pour le pipeline, page web légère pour le backoffice)
- [x] **Formulaire interactif** → voir la décision « Formulaire d'inscription et détection des goûts ».
- [ ] Nom définitif de la startup (provisoire : Fabulettre)

## 2026-12-12 ~14h : Formulaire v2, consignes du fondateur
- Code couleur : parent = bleu (fond #1E4FD8, texte blanc) ; enfant = orange (texte encre, jamais blanc) ; « ensemble » = crème. Le turquoise n'est plus la couleur du parent.
- Aucun signe d'IA : pas d'emoji en guise d'illustration. Toutes les vignettes sont des images BD générées, lues via `web/public/img/form/manifest.json` (composant `<Illu id>` avec repli sobre).
- Bolide mascotte original (sans marque), en 6 étapes qui évoluent avec la progression. Canon dans `brand/bolide.md`.
- Photo du héros ou d'un proche : facultative, aperçu local seulement, jamais envoyée en démo, couverte par le consentement parental. En démo, uniquement des images inventées.
- La fiche du héros est un portrait illustré généré.
- Fin du parcours : pas de commande en ligne, la famille nous contacte. En démo, le bouton « Voir la première lettre s'écrire » rejoue la génération de timeo-ch1.
