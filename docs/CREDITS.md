# Outils, modèles, polices et images utilisés

| Élément | Type | Licence | Usage |
|---|---|---|---|
| _à compléter à chaque ajout_ | | | |
| Archivo (Omnibus-Type) | Police | SIL OFL 1.1 | Titres |
| Lexend (Bonnie Shaver-Troup, Thomas Jockin) | Police | SIL OFL 1.1 | Récit lu par le parent |
| Andika (SIL International) | Police | SIL OFL 1.1 | Répliques lues par l'enfant, bulles de BD de la lettre |
| Archivo Black (Omnibus-Type) | Police | SIL OFL 1.1 | Onomatopées en lettrage BD, numéros et badges de la lettre (Google Fonts) |
| Template Canva « Hackathon » (modèle EAHYE1VXih0) | Référence de DA | Licence Canva ; éléments de marque Mattel / Hot Wheels exclus | Inspiration de palette et de formes uniquement, aucun élément repris |
| Jinja2 (Pallets) | Bibliothèque Python | BSD-3-Clause | Gabarits des prompts (chargés par `src/fabulettre/agents.py`) et de la lettre A4 (`src/layout/`) |
| Playwright + Chromium (Microsoft, projet Chromium) | Outil de test | Apache 2.0 / BSD-3-Clause | Capture PNG et PDF de contrôle de la lettre A4 (`src/layout/capture.mjs`, non livré dans la lettre) |
| Pictos de la lettre (visages d'avis, badge étoile, damier) | Images SVG / CSS | MIT (créées par l'équipe) | Lettre A4, aucune image tierce |
| Feuilles de référence des héros (`brand/heros/`) | Descriptions de personnages | MIT (créées par l'équipe, d'après les fiches fictives du brief) | Prompts d'illustration ; aucune photo d'enfant réel |
| Claude (Anthropic), modèle `TEXT_MODEL` / `REVIEW_MODEL` (défaut `claude-sonnet-5-5`) | Modèle d'IA (API) | Conditions commerciales d'Anthropic | Scénariste, Rédacteur, Adaptateur, Archiviste, Relecteur, Gardien du héros (vision) |
| Gemini 2.5 Flash Image « Nano Banana » (Google), modèle `IMAGE_MODEL` | Modèle d'IA (API) | Conditions de l'API Gemini (Google AI Studio) | Planche de référence du héros et illustrations |
| anthropic (SDK Python) | Bibliothèque Python | MIT | Client texte (`src/fabulettre/llm.py`) |
| httpx (Encode) | Bibliothèque Python | BSD-3-Clause | Client REST Gemini |
| pydantic | Bibliothèque Python | MIT | Contrats de données (`src/fabulettre/schemas.py`) |
| Pillow | Bibliothèque Python | MIT-CMU (HPND) | Images de remplacement du mode `--mock` et compression WebP des illustrations avec `scripts/demo_import.py` |
| python-dotenv | Bibliothèque Python | BSD-3-Clause | Lecture d'un `.env` local (jamais versionné) |
| pytest | Outil de test | MIT | Tests du pipeline (`tests/`) |
| DejaVu Sans (police système, si présente) | Police | Licence Bitstream Vera / domaine public | Texte des images de remplacement du mode `--mock` uniquement, non distribuée |
| taste-skill (Leonxlnx), références de design uniquement | Guide de design (skill) | MIT | `.claude/skills/taste-ui/` : exigence de goût des interfaces |
| Éléments SVG des thèmes de lettre (`src/layout/themes/*/` : parchemin, blason, créneaux, HUD, écran de bord, planète, étoiles, coins de viseur, rouleau, seigaiha, emblème, carte au trésor, boussole, piste, cahier, lignes, scotch, crayon, gribouillis) | Images SVG | MIT (créées par l'équipe) | Décor des thèmes de la lettre BD, aucune image tierce |
| Cases factices de démonstration (`src/layout/demo/`, générées par `generer_cases_factices.py` avec Pillow) | Images PNG | MIT (générées par l'équipe) | Aperçus de mise en page uniquement : aplats et silhouettes, aucune photo, aucun personnage de marque |
| Skill taste-ui (adapté de taste-skill, Leonxlnx) | Références de goût UI | MIT | Checklist de la lettre BD (`.claude/skills/taste-ui/`) |
| Next.js 16.5 (Vercel) | Bibliothèque JavaScript | MIT | Application web `web/` : formulaire d'inscription et backoffice |
| React 19.3 et React DOM (Meta) | Bibliothèque JavaScript | MIT | Interface de `web/` |
| TypeScript 5.9 (Microsoft) | Outil de développement | Apache 2.0 | Typage de `web/` |
| @types/node, @types/react, @types/react-dom (DefinitelyTyped) | Outil de développement | MIT | Types de `web/` |
| Fichiers WOFF2 latins distribués par Fontsource | Polices du site et des lettres imprimables | SIL OFL 1.1, [licences jointes](../web/public/fonts/) | Archivo, Lexend, Andika et Archivo Black en local |
| Git LFS | Outil de versionnement | MIT | Originaux PNG de `images/` et `images_v2/` |
| Pictogramme « Son frère » | WebP issu du dessin `personnage` de [dessins.tsx](../web/components/form-kit/dessins.tsx) | MIT, dessin de l’équipe | Vignette provisoire en attendant l’illustration dédiée |
| Pictos SVG du formulaire et du backoffice (vignettes de style, portrait du héros, drapeau, damier) | Images SVG / CSS | MIT (créées par l'équipe) | `web/components/Pictos.tsx` ; aucune photo |
| Illustrations du formulaire, de la vitrine et des lettres de démo (`web/public/img/form/`, `web/public/lettres/`, `out/demo/`), générées à la main avec Gemini « Nano Banana » à partir des prompts de `scripts/tous_les_prompts.py` | Images PNG / WEBP générées par IA | Conditions de l'API Gemini (Google) ; prompts et personnages : MIT (créés par l'équipe) | Personnages inventés uniquement (héros de démo, enfant-modèle, bolide original sans marque), aucune photo, aucun texte dans l'image |
| [Captures du README](captures/) | Captures PNG de Fabulettre avec Playwright et Chromium | Interface sous licence MIT, polices et illustrations selon les conditions indiquées dans ce tableau | Niveau de lecture, choix de l’univers et carte de Timéo, atelier de création de la lettre et suivi du chapitre de Léo |
| [Logo de Fabulettre](readme/fabulettre.svg) et [carte du hackathon](readme/hypersphere.svg) | SVG originaux | MIT | En-tête du README inspiré de la disposition de [Fast Anything](https://github.com/EL4CTEO/fast-anything), avec l’enveloppe de [la vitrine](../web/components/vitrine/Logo.tsx) |
| [Nina au grenier](readme/nina.webp) et [Inès dans le vaisseau](readme/ines.webp) | Illustrations des lettres de démonstration au format WebP | Mêmes conditions que les illustrations des lettres ci-dessus | Chapitre 1 de Nina, case 1 et chapitre 7 d’Inès, case 6 |
| Avatars GitHub et [initiale de Madxence](readme/madxence.svg) | Images de profil hébergées par GitHub et monogramme SVG dessiné pour le README | Droits des auteurs respectifs pour les avatars, MIT pour le monogramme | Liens vers les profils GitHub et LinkedIn de l’équipe |
| Skill taste-ui, adapté de taste-skill (Leonxlnx) | Guide de conception | MIT | Règles de mouvement, cartes, textes appliquées à `web/` |

| Élément | Source | Licence |
|---|---|---|
| Motion (animations du site) | https://motion.dev | MIT |
| appllama-app-design-skill (adapté dans `.claude/skills/appllama-ux/`) | https://github.com/Appllama/appllama-skills (commit 7682d2c) | MIT |
