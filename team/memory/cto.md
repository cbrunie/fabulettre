# Carnet de cto

Apprentissages, prompts qui marchent, pièges rencontrés. Ajouter en bas, une ligne datée par entrée.
- 2026-12-12 : les prompts d'art (creative-director) sont des **prompts d'image par scène**, pas des prompts LLM qui renvoient du JSON. Le Dessinateur ne fait donc aucun appel texte : il prend les scènes dans le plan du Scénariste.
- 2026-12-12 : dans `brand/heros/*.md`, les balises canon apparaissent aussi dans l'intro (entre backticks). Il faut n'extraire que les balises seules sur leur ligne (regex `re.M`).
- 2026-12-12 : le `tojson` natif de Jinja2 échappe les apostrophes. Il est remplacé par `json.dumps(ensure_ascii=False)`, à la demande du quality-lead.
- 2026-12-12 : la police par défaut de Pillow n'a pas d'accents. Le mock utilise DejaVu Sans si elle est présente.
- 2026-12-12 : les prompts des autres rôles arrivent pendant qu'on code. On lit leur en-tête `{# Variables #}` avant de câbler, et on passe le contexte complet avec des alias plutôt que de deviner un seul nom.
- 2026-12-12 : coût du mock ≈ 0,6 € par chapitre en 3 itérations (simulé : 7 images à 0,036 € et des tokens estimés). Le vrai coût reste à mesurer avec les clés.

- 2026-12-12 : (#18, BD) le cache d'images n'a de valeur que si les scènes restent identiques au caractère près. Un LLM reformule toujours un peu. Le pipeline fige donc les scènes des cases que l'Adaptateur renvoie (`figer_scenes`, même id de case) : il ne touche qu'au texte. En mock, une relance de texte seul coûte 0 image (7 cases reprises, environ 0,25 €).
- 2026-12-12 : le Relecteur cite les cases (`c1`, `ill-c2`) dans ses remarques. Seules les cases citées sont redessinées ; si aucune n'est citée, toutes le sont. Le Gardien n'est appelé que sur les cases où le héros apparaît, et son verdict est mis en cache avec l'image.
- 2026-12-12 : en parallèle, le mock du Gardien doit être déterministe : il refuse par id de case (lu dans le prompt), pas selon l'ordre d'appel. Le Compteur et MockText ont un verrou.
- 2026-12-12 : piège signalé par head-of-story : `metrics.py` reconnaît le héros aux répliques SANS `lecteur`. Or le contrat BD écrit `"lecteur": "Léo"`. `ChapterText.sans_lecteur_heros` retire ce champ après le Rédacteur et l'Adaptateur.
- 2026-12-12 : ne pas passer à Jinja une sous-classe de `str` qui porte aussi des attributs : `scene.format` ou `scene.title` renverraient des méthodes de `str`. Pour savoir si le template attend un dict ou une chaîne, on regarde sa source (`scene.` ou `scene[`).
- 2026-12-12 : niveaux.json (head-of-story) fournit désormais `cases_par_chapitre` (10 au CP) et des `nb_mots_chapitre` adaptés à la BD (260 au CP_debut). Le garde-fou de coût est de `cases_par_chapitre` + 2 images. Le mock garde 7 cases : il reste sous le minimum de mots (remarque faible au Rédacteur, sans effet sur le plafond de niveau).
- 2026-12-12 : (formulaire) pydantic ignore les champs inconnus : tout champ produit par le web mais absent du modèle disparaît sans erreur (`hero.preferences` perdu dans `hero.json`). Réflexe : quand un autre rôle ajoute une clé au contrat, vérifier `out/<id>/hero.json`, pas seulement que la validation passe.
- 2026-12-12 : `ctx["gouts"] = hero.preferences`. `gouts` est rangé dans l'alias de `hero` (agents.py) pour ne pas être recopié dans l'annexe « Données ». Dans les prompts du quality-lead, testés en `StrictUndefined` (evals/test_metrics.py), une variable optionnelle se garde avec `gouts is defined and …`.
- 2026-12-12 : le mock distribue les proches par rôle (regex animaux / pairs / féminin), plus par position, et ne dit plus « X a choisi » sans choix. Décor selon l'univers (`DECORS`). Fixture Timéo ch. 1 avec preferences : `tests/fixtures/situations/timeo-ch1.json` (la CLI la trouve aussi).
