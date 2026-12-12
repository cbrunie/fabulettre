{#-
  Prompt du Dessinateur : illustration d'UNE scène (Gemini Nano Banana, images de référence en entrée).
  Propriétaire : creative-director. Langue du prompt : anglais (mieux suivi par le générateur) ;
  les noms propres restent en français.

  Variables :
    scene        : {"id": "ill-1", "scene": "description de la scène (FR ou EN)",
                    "cadrage": "plan moyen | plan large | gros plan" (optionnel),
                    "personnages": ["Tom", "Moustache"] (optionnel, autres que le héros),
                    "format": "4:3" (optionnel)}
    heros        : Hero (docs/CONTRATS.md), signes_distinctifs utilisés pour la répétition explicite
    fiche_heros  : texte canonique (brand/heros/<id>.md, entre les balises canon)
    proches      : (optionnel) liste de {"nom", "description"} : descriptions figées des proches présents
    style        : bloc de style rendu (styles/<style>.md), IDENTIQUE pour toute la saison
    references   : liste ordonnée de {"fichier": "...", "role": "..."} jointes à l'appel, dans le même ordre.
                   La n°1 est toujours la planche de référence du héros (fiche_heros.md).
                   Ensuite : illustration précédente validée, planche d'un proche…
    univers      : (optionnel) nom de l'univers, pour le décor
    remarques_gardien : (optionnel) remarques du Gardien du héros ou du Relecteur (agent_cible = dessinateur),
                   liste de chaînes ou de {"probleme", "correction"}. Ex. : « les lunettes rouges manquaient ».
    image_a_corriger : (optionnel) fichier de la version refusée, joint en dernier. S'il est fourni,
                   le prompt passe en mode ÉDITION (on corrige au lieu de tout redessiner : moins cher
                   et la composition validée est conservée).
-#}
{%- set signes = heros.signes_distinctifs or [] -%}
{%- if image_a_corriger -%}
EDIT the last attached image ({{ image_a_corriger }}). It is an illustration of {{ heros.prenom }} that was rejected for the reasons below.
Keep the composition, the background, the camera angle, the other characters and the style EXACTLY as they are. Change only what is needed to fix these points:
{%- for r in remarques_gardien %}
- {% if r is mapping %}{{ r.probleme }}{% if r.correction %} → {{ r.correction }}{% endif %}{% else %}{{ r }}{% endif %}
{%- endfor %}

Use attached image 1 (the hero reference sheet) as the ground truth for {{ heros.prenom }}'s appearance.
After the edit, {{ heros.prenom }} MUST show every distinctive feature:
{%- for signe in signes %}
- {{ signe }}
{%- endfor %}

{{ fiche_heros | trim }}

Do not add any text. Do not change the style.
{%- else -%}
Draw ONE illustration for a French children's illustrated story (readers aged 6 to 12). The hero is {{ heros.prenom }}, {{ heros.age }} years old.

SCENE{% if scene.id %} ({{ scene.id }}){% endif %}:
{{ scene.scene | trim }}
{%- if scene.cadrage %}
Framing: {{ scene.cadrage }}.
{%- endif %}
{%- if univers %}
Universe: {{ univers }}. The setting must clearly belong to this universe.
{%- endif %}

{{ fiche_heros | trim }}

{% if proches %}
OTHER CHARACTERS IN THIS SCENE (fixed designs, keep them identical to previous illustrations):
{%- for p in proches %}
- {{ p.nom }}: {{ p.description }}
{%- endfor %}
Only these characters and {{ heros.prenom }} appear (plus background extras only if the scene requires it).
{% endif %}
ATTACHED REFERENCE IMAGES (in this order):
{%- for ref in references %}
- Image {{ loop.index }} ({{ ref.fichier }}): {{ ref.role }}
{%- endfor %}
Image 1 is the official reference sheet of {{ heros.prenom }}: copy the face, hairstyle, colors, proportions and outfit exactly from it. Do not copy its neutral background or its pose.
If an image contradicts the written hero reference, the WRITTEN reference wins.

{{ style | trim }}
{% if remarques_gardien %}
CORRECTIONS FROM THE PREVIOUS ATTEMPT (it was rejected, these errors must not happen again):
{%- for r in remarques_gardien %}
- {% if r is mapping %}{{ r.probleme }}{% if r.correction %} → {{ r.correction }}{% endif %}{% else %}{{ r }}{% endif %}
{%- endfor %}
{% endif %}
NON-NEGOTIABLE CHECKLIST (repeat of the distinctive features, verify each one before rendering):
{%- for signe in signes %}
- {{ heros.prenom }} has: {{ signe }}, clearly visible.
{%- endfor %}
- {{ heros.prenom }}'s face is visible (front or three-quarter view) and looks {{ heros.age }} years old.
- Same art style as the reference sheet and the previous illustrations of the season.
- Absolutely no text, letters, numbers or speech bubbles in the image.
- Friendly content for a 6-year-old: no violence, no blood, nothing frightening.
- Readable when printed 8 cm wide in black and white: thick outlines, simple background, strong contrast.
{%- endif %}
