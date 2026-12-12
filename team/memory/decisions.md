# Journal des décisions (ADR courts)

Format : `## AAAA-MM-JJ HHhMM — Titre` puis **Contexte / Décision / Conséquences**. Les plus récentes en haut.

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

## À trancher par les fondateurs
- [x] DA : extraite du template Canva via le connecteur (voir la décision DA v1)
- [ ] Modèle de texte et modèle d'image. Recommandation du CEO : Claude pour le texte, Gemini (génération d'images avec image de référence) pour les illustrations. L'hôte googleapis.com est déjà autorisé par le réseau de l'environnement. (et les clés d'API correspondantes, hors dépôt)
- [ ] Stack (proposition du CEO : Python pour le pipeline, page web légère pour le backoffice)
- [x] **Formulaire interactif** → voir la décision « Formulaire d'inscription et détection des goûts ».
- [ ] Nom définitif de la startup (provisoire : Fabulettre)
