{#-
  Prompt du Dessinateur : illustration d'UNE CASE de BD (Gemini Nano Banana, images de référence en entrée).
  Propriétaire : creative-director. Langue du prompt : anglais (mieux suivi par le générateur) ;
  les noms propres restent en français. Issue #18 (la lettre devient une BD).

  Variables :
    scene        : la case (docs/CONTRATS.md, « Découpage BD ») : {"id"/"illustration_id", "scene": "ce qu'on voit",
                    "cadrage", "personnages"}. Une chaîne seule est aussi acceptée (ancien appel).
    cadrage      : plan_large | plan_moyen | gros_plan | plongee | contre_plongee (sinon scene.cadrage)
    personnages  : personnages présents dans la case, héros compris ou non (sinon scene.personnages)
    format       : (optionnel) rapport de la case dans la mise en page : "16:9" | "21:9" | "4:3" | "1:1" | "3:4".
                   Source : src/layout/rendu.py, consignes_cases(chapter)[illustration_id]["format"]. Défaut 4:3.
    zone_libre   : (optionnel) où la mise en page posera bulles et cartouche : haut | bas | gauche | droite |
                   haut-gauche | haut-droite | bas-gauche | bas-droite. Même source. Défaut : haut
                   (c'est aussi le défaut de la mise en page : les deux restent d'accord).
    nb_bulles    : (optionnel) nombre de bulles posées sur la case ; cartouche : (optionnel) booléen,
                   la case a un cartouche. Servent à doser la place libre. bulles : [{personnage, type}],
                   jamais le texte (le texte n'entre jamais dans l'image).
    heros        : Hero (docs/CONTRATS.md), signes_distinctifs utilisés pour la répétition explicite
    fiche_heros  : texte canonique (brand/heros/<id>.md, entre les balises canon)
    proches      : (optionnel) liste de {"nom", "description"} : descriptions figées des proches présents
    style        : bloc de style rendu (styles/<style>.md), IDENTIQUE pour toute la saison
    references   : liste ordonnée de {"fichier": "...", "role": "..."} jointes à l'appel, dans le même ordre.
                   La n°1 est toujours la planche de référence du héros (fiche_heros.md).
                   Ensuite : case d'ancrage du style validée, planche d'un proche…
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
{%- set c = scene if scene is mapping else {"scene": scene} -%}
{%- set cad = (cadrage or c.cadrage or "plan_moyen") | string | replace(" ", "_") | lower -%}
{%- set persos = personnages or c.personnages or [] -%}
{%- set fmt = format or c.format or "4:3" -%}
{%- set zone = (zone_libre or c.zone_libre or c.zone_bulles or "haut") | string | lower -%}
{%- set nb = (nb_bulles if nb_bulles is number else (bulles | length if bulles else 1)) -%}
{%- set part = [25 + 8 * nb + (10 if cartouche else 0), 45] | min -%}
{%- set CADRAGES = {
  "plan_large": "WIDE SHOT: the whole place is visible, characters seen full body and small in the frame (about one third of the image height), the setting tells where we are.",
  "plan_moyen": "MEDIUM SHOT: characters seen from the knees or the waist up, their gestures and faces clearly readable.",
  "gros_plan": "CLOSE-UP: one face or one object fills most of the panel; strong emotion or a key detail, simple background.",
  "plongee": "HIGH-ANGLE SHOT: the camera looks down on the scene from above, characters look small, the floor or ground is visible.",
  "contre_plongee": "LOW-ANGLE SHOT: the camera looks up from below, the main subject looks tall and impressive, sky or ceiling behind."} -%}
{%- set FORMATS = {
  "21:9": "very wide panoramic strip (21:9): spread the action horizontally",
  "16:9": "wide landscape (16:9)",
  "4:3": "landscape (4:3)",
  "1:1": "square (1:1): keep the composition centered and compact",
  "3:4": "portrait (3:4): stack the composition vertically"} -%}
{%- set ZONES = {
  "haut": "the TOP " ~ part ~ "% of the panel",
  "bas": "the BOTTOM " ~ part ~ "% of the panel",
  "gauche": "the LEFT " ~ part ~ "% of the panel",
  "droite": "the RIGHT " ~ part ~ "% of the panel",
  "haut-gauche": "the TOP-LEFT corner (about " ~ part ~ "% of the width and height)",
  "haut-droite": "the TOP-RIGHT corner (about " ~ part ~ "% of the width and height)",
  "bas-gauche": "the BOTTOM-LEFT corner (about " ~ part ~ "% of the width and height)",
  "bas-droite": "the BOTTOM-RIGHT corner (about " ~ part ~ "% of the width and height)"} -%}
Draw ONE PANEL of a French children's comic book (readers aged 6 to 12). The hero is {{ heros.prenom }}, {{ heros.age }} years old.
This image is a single comic panel: the layout will add the black panel border, the speech balloons, the captions and the sound effects with real fonts. So the image itself contains NO text and NO balloon.

PANEL{% if c.id or c.illustration_id %} ({{ c.illustration_id or c.id }}){% endif %}:
{{ c.scene | trim }}
{%- if persos %}
Characters visible in this panel: {{ persos | join(", ") }}. No other named character.
{%- endif %}
{%- if univers %}
Universe: {{ univers }}. The setting must clearly belong to this universe.
{%- endif %}

CAMERA: {{ CADRAGES.get(cad, "Framing: " ~ cad ~ ".") }}
FORMAT: {{ FORMATS.get(fmt, fmt) }}. Compose for exactly this aspect ratio; nothing important near the edges.
FREE SPACE FOR BALLOONS (mandatory): keep {{ ZONES.get(zone, ZONES["haut"]) }} as calm, empty, light-colored background (sky, wall, ceiling, floor, plain ground): no face, no hand, no key object, no busy detail there. The characters and the action go in the rest of the panel{% if zone.startswith("haut") %}, heads below that zone{% endif %}.
{%- if bulles %}
Speaking in this panel: {% for b in bulles %}{{ b.personnage or "someone off-panel" }}{% if b.type and b.type != "parole" %} ({{ {"pensee": "thinking", "cri": "shouting", "chuchote": "whispering"}.get(b.type, b.type) }}){% endif %}{% if not loop.last %}, {% endif %}{% endfor %}. Show it through the pose and the open or closed mouth, and turn the speaker toward the free space.
{%- endif %}

{{ fiche_heros | trim }}

{% if proches %}
OTHER CHARACTERS IN THIS PANEL (fixed designs, keep them identical to previous panels):
{%- for p in proches %}
- {{ p.nom }}: {{ p.description }}
{%- endfor %}
Only these characters{% if heros.prenom in persos or not persos %} and {{ heros.prenom }}{% endif %} appear (plus background extras only if the scene requires it).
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
NON-NEGOTIABLE CHECKLIST (verify each point before rendering):
{%- if heros.prenom in persos or not persos %}
{%- for signe in signes %}
- {{ heros.prenom }} has: {{ signe }}, clearly visible.
{%- endfor %}
- {{ heros.prenom }}'s face is visible (front or three-quarter view) and looks {{ heros.age }} years old.
{%- else %}
- {{ heros.prenom }} is NOT in this panel: do not draw him or her.
{%- endif %}
- Aspect ratio {{ fmt }}; {{ ZONES.get(zone, ZONES["haut"]) }} left empty and light for the balloons.
- Same art style as the reference sheet and the previous panels of the season.
- Absolutely no text, letters, numbers, speech balloons, captions, sound-effect lettering or panel borders in the image.
- Friendly content for a 6-year-old: no violence, no blood, nothing frightening.
- Readable when printed in black and white: thick outlines, simple background, strong contrast.
{%- endif %}