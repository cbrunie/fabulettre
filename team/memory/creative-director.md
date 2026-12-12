# Carnet de creative-director

Apprentissages, prompts qui marchent, pièges rencontrés. Ajouter en bas, une ligne datée par entrée.


- 2026-12-12 — Feuilles héros `brand/heros/<id>.md` : bloc canonique en ANGLAIS entre `<!-- canon:debut -->` et `<!-- canon:fin -->` (extraction par regex, injecté tel quel). Chaque signe distinctif est figé avec son côté (dent gauche de Léo, tresse sur l'épaule droite d'Inès, pansement au genou gauche de Sacha) et son hex : sans ça, le générateur inverse en profil.
- 2026-12-12 — Pièges de tenue repérés : la tenue d'univers ne doit jamais cacher un signe (pantalon ninja retroussé pour le pansement de Sacha, casque bulle transparent pour Inès, pas de casque pour Léo). Nina n'a PAS de taches de rousseur (signe réservé à Inès, évite la confusion entre héros).
- 2026-12-12 — Styles `src/prompts/art/styles/*.md` : notes FR en commentaires Jinja `{# #}`, texte injecté en anglais ; le cadre Fabulettre commun (pas de texte, 6 ans, lisible en N&B à 8 cm, marge 5 %, 4:3) est recopié à l'identique depuis `_cadre_fabulettre.md`. Manga choisi EN COULEUR.
- 2026-12-12 — `dessinateur.md` a deux modes : génération (checklist qui répète les signes_distinctifs + remarques du Gardien) et ÉDITION si `image_a_corriger` est fourni (on corrige l'image refusée au lieu de tout redessiner : moins cher, composition conservée). Référence n°1 = toujours la planche `fiche_heros.md`.
- 2026-12-12 — Lettre A4 : `python src/layout/rendu.py` (CSS inliné, lettre autonome). Contrôle : Playwright Node via `NODE_PATH=$(npm root -g)` + `proxy: {server: process.env.HTTPS_PROXY}` pour charger les Google Fonts ; mesurer la hauteur de chaque `.page` en media print (doit faire 296,8 mm), sinon une 4e page apparaît. Page 3 (options + avis + étoile 96 mm) est la plus serrée : surveiller si 3 options ou une consigne d'énigme longue.
- 2026-12-12 — N&B : les répliques se repèrent par l'étiquette noire « ★ PRÉNOM », Andika gras et le cadre épais ; co-lecteur = cadre en tirets + étiquette inversée. Le turquoise/jaune n'est qu'un bonus couleur.
