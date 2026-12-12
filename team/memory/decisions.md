# Journal des décisions (ADR courts)

Format : `## AAAA-MM-JJ HHhMM — Titre` puis **Contexte / Décision / Conséquences**. Les plus récentes en haut.

## 2026-12-12 — Organisation de l'équipe d'agents
**Contexte** : hackathon d'une journée, démo à 16h, défi G2M (`docs/BRIEF.md`).
**Décision** : un CEO orchestrateur (la session principale) et 6 agents spécialisés (`.claude/agents/`), une mémoire partagée en fichiers (`team/memory/`) et 6 skills d'équipe (`.claude/skills/`). Priorité absolue à la partie 1 (workflow de génération) ; le backoffice ne démarre que lorsque le pipeline tourne de bout en bout.
**Conséquences** : chaque zone de code a un seul propriétaire, et les agents travaillent en parallèle sur des zones disjointes.

## 2026-12-12 — Renforts : panel de lecteurs, jury simulé, presentation designer
**Contexte** : anticiper les questions difficiles du jury (« une IA qui note une IA », héros reconnaissable, niveau CP).
**Décision** : ajout de l'agent `panel-lecteurs` (avis indépendant, sans accès à la grille), de la skill `/mock-jury` et de l'agent `presentation-designer` (decks .pptx générés par script). Dans le pipeline produit, deux agents prévus pour le CTO : un **Archiviste** (mémoire de continuité : personnages, objets, faits établis, intrigues en cours) et un **Gardien du héros** (compare chaque illustration à la feuille de référence du héros, séparément du Relecteur).
**Conséquences** : questions du jury suivies dans `docs/pitch/jury-questions.md` ; growth-cfo écrit le contenu, presentation-designer en fait les slides.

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
