{#-
  Prompt « planche de référence du héros » (Gemini Nano Banana, génération d'image).
  Propriétaire : creative-director. Appelé UNE fois par saison et par héros, avant le chapitre 1.
  L'image produite devient la référence n°1 jointe à CHAQUE prompt de scène (dessinateur.md)
  et la référence du Gardien du héros.

  Variables :
    heros        : Hero (docs/CONTRATS.md) : prenom, age, signes_distinctifs, univers, style_graphique…
    fiche_heros  : texte entre <!-- canon:debut --> et <!-- canon:fin --> de brand/heros/<id>.md
    style        : bloc de style rendu (src/prompts/art/styles/<style_graphique>.md), figé pour la saison
    references   : (optionnel) liste de {"fichier": "...", "role": "..."} : esquisses ou planche précédente
                   (jamais de photo d'enfant réel)
    remarques_gardien : (optionnel) liste de remarques {"probleme","correction"} ou de chaînes,
                   si une première planche a été refusée
-#}
Create ONE character reference sheet (model sheet / turnaround) for a children's illustrated story.
This sheet will be reused as the visual reference for every illustration of the season, so it must be precise, clean and consistent.

{{ fiche_heros | trim }}

DISTINCTIVE FEATURES TO SHOW CLEARLY IN EVERY VIEW (repeat, never forget):
{%- for signe in heros.signes_distinctifs %}
- {{ signe }}
{%- endfor %}

LAYOUT OF THE SHEET (landscape 16:9, one single image):
- Four full-body views of the SAME character, side by side, same size, same height, feet on the same invisible baseline, evenly spaced:
  1. FRONT view, neutral standing pose, arms slightly away from the body, calm smile.
  2. THREE-QUARTER view (turned 45 degrees to the left), relaxed pose.
  3. PROFILE view (facing left), so the hairstyle, glasses or accessories are readable from the side.
  4. EXPRESSION view: the same character, front, showing the most typical emotion of their personality, with a gesture that fits it.
- Identical outfit, colors, proportions and accessories in all four views. Same face, same hairstyle, same age.
- Plain, flat, very light neutral background (off-white #F7F5EE), no scenery, no floor texture, only a soft shadow under the feet.
- Even, neutral lighting, no dramatic shadows, colors exactly as specified by the hex codes.
- Nothing else on the sheet: no labels, no text, no color swatches, no arrows, no other characters, no frames between views.

{{ style | trim }}

{% if references %}
ATTACHED REFERENCE IMAGES (use them only as described):
{%- for ref in references %}
- Image {{ loop.index }} ({{ ref.fichier }}): {{ ref.role }}
{%- endfor %}
If an attached image contradicts the written hero reference above, the WRITTEN reference wins.
{% endif %}
{% if remarques_gardien %}
CORRECTIONS REQUIRED (a previous sheet was rejected by the hero guardian). Fix exactly these points and keep everything else as specified:
{%- for r in remarques_gardien %}
- {% if r is mapping %}{{ r.probleme }}{% if r.correction %} → {{ r.correction }}{% endif %}{% else %}{{ r }}{% endif %}
{%- endfor %}
{% endif %}
FINAL CHECK before rendering: {{ heros.prenom }} appears exactly four times, is clearly {{ heros.age }} years old, and every distinctive feature listed above is visible in all four views.
