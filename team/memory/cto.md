# Carnet de cto

Apprentissages, prompts qui marchent, pièges rencontrés. Ajouter en bas, une ligne datée par entrée.
- 2026-12-12 : les prompts d'art (creative-director) sont des **prompts d'image par scène**, pas des prompts LLM qui renvoient du JSON. Le Dessinateur ne fait donc aucun appel texte : il prend les scènes dans le plan du Scénariste.
- 2026-12-12 : dans `brand/heros/*.md`, les balises canon apparaissent aussi dans l'intro (entre backticks). Il faut n'extraire que les balises seules sur leur ligne (regex `re.M`).
- 2026-12-12 : le `tojson` natif de Jinja2 échappe les apostrophes. Il est remplacé par `json.dumps(ensure_ascii=False)`, à la demande du quality-lead.
- 2026-12-12 : la police par défaut de Pillow n'a pas d'accents. Le mock utilise DejaVu Sans si elle est présente.
- 2026-12-12 : les prompts des autres rôles arrivent pendant qu'on code. On lit leur en-tête `{# Variables #}` avant de câbler, et on passe le contexte complet avec des alias plutôt que de deviner un seul nom.
- 2026-12-12 : coût du mock ≈ 0,6 € par chapitre en 3 itérations (simulé : 7 images à 0,036 € et des tokens estimés). Le vrai coût reste à mesurer avec les clés.

