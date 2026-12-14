"""Exporte les prompts de TOUTES les images du formulaire d'inscription (issue #23) et de la vitrine du site, pour les
générer à la main (Gemini « Nano Banana »), et écrit le manifeste lu par le composant <Illu id> du site.

    python scripts/form_prompts.py                     # zip + manifeste web
    python scripts/form_prompts.py --zip autre.zip --manifeste chemin/manifest.json

Sorties :
- dist/formulaire-images-prompts.zip : un .txt par image (en-tête + prompt), LISEZ-MOI.md, manifeste.json ;
- web/public/img/form/manifest.json : { "<id>": { "fichier", "alt", "ratio" } }.

Les identifiants reprennent EXACTEMENT ceux de web/lib/catalogue.ts et data/gouts.json (vérifié au lancement).
Vitrine : identifiants vitrine-* (scènes de la page d'accueil) et deco-* (éléments de motion design sur fond magenta).
Le zip complet (formulaire + vitrine + lettres de démo) : scripts/tous_les_prompts.py.
Retour des images : scripts/demo_import.py --zip <zip> (copie dans web/public/img/form/, convertit en webp).
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ZIP_DEFAUT = ROOT / "dist" / "formulaire-images-prompts.zip"
MANIFESTE_WEB = ROOT / "web" / "public" / "img" / "form" / "manifest.json"
EXT_WEB = ".webp"  # demo_import.py convertit les PNG reçus (Pillow) ; voir --ext


# ---------------------------------------------------------------- blocs figés (anglais, injectés tels quels)

def sans_commentaires(texte: str) -> str:
    return re.sub(r"\{#.*?#\}", "", texte, flags=re.S).strip()


def bloc(md: Path, debut: str, fin: str) -> str:
    m = re.search(rf"^<!-- {debut} -->\s*$(.*?)^<!-- {fin} -->", md.read_text("utf-8"), re.S | re.M)
    if not m:
        sys.exit(f"Bloc {debut} introuvable dans {md}")
    return m.group(1).strip()


STYLE = sans_commentaires((ROOT / "src" / "prompts" / "art" / "formulaire.md").read_text("utf-8"))
STYLES_GENRE = {s: sans_commentaires((ROOT / "src" / "prompts" / "art" / "styles" / f"{s}.md").read_text("utf-8"))
                for s in ("bd_europeenne", "comic_us", "manga")}
BOLIDE = bloc(ROOT / "brand" / "bolide.md", "canon:debut", "canon:fin")
VITRINE_MD = ROOT / "src" / "prompts" / "art" / "vitrine.md"
LISIBILITE_VITRINE = bloc(VITRINE_MD, "readability:debut", "readability:fin")
REGLES_VITRINE = bloc(VITRINE_MD, "vitrine:debut", "vitrine:fin")
assert re.search(r"^- Readability:.*$", STYLE, re.M), "ligne Readability absente de formulaire.md"
STYLE_VITRINE = (re.sub(r"^- Readability:.*$", lambda _: LISIBILITE_VITRINE, STYLE, count=1, flags=re.M)
                 .replace("FABULETTRE SIGN-UP FORM", "FABULETTRE WEBSITE (same line and palette as the sign-up form)")
                 + "\n" + REGLES_VITRINE)
# Le canon du bolide impose « 80 % de la largeur » : dans une scène, on le réduit sans rien changer d'autre.
BOLIDE_EN_SCENE = ("IN THIS SCENE the kart is only one element of a larger illustration: ignore the 80% width rule, draw it at about "
                   "one third of the image width, in the same three-quarter view, with all four distinctive features visible.")
ETAPES_BOLIDE = dict(l.split(": ", 1) for l in bloc(ROOT / "brand" / "bolide.md", "etapes:debut", "etapes:fin").splitlines()
                     if l.strip())


def canon_heros(hid: str) -> str:
    return bloc(ROOT / "brand" / "heros" / f"{hid}.md", "canon:debut", "canon:fin")


# L'enfant-modèle : le même personnage inventé sur toutes les vignettes où un enfant apparaît (cheveux, signes,
# caractère, missions…), pour que les choix restent comparables. Peau « papier » volontairement neutre :
# ce n'est pas le héros, c'est un mannequin qui attend d'être colorié par les réponses de la famille.
ENFANT = """FORM MASCOT CHILD (the same invented character in every form image where "the child" appears, so all choices look comparable):
a 7-year-old cartoon child, gender-neutral, round face, big friendly oval eyes with a dot, small nose, wide smile, about 5 heads tall.
Skin in a flat, neutral, warm paper-cream tone (#F6E7C8), like a paper doll waiting to be coloured: the real hero will be drawn later from the family's answers.
Outfit: turquoise t-shirt (#18C8D0) with a small yellow star (#FCDB01) on the chest, parent-blue shorts (#1E4FD8), white sneakers.
Default hair (unless told otherwise below): short, tidy, medium chestnut (#8A5A32)."""
ANCRE_ENFANT = "cheveux-courts"  # 1re image de l'enfant-modèle, jointe ensuite à toutes les autres

# ---------------------------------------------------------------- compositions par famille

COMPO = {
    "objet": "COMPOSITION: square 1:1 thumbnail. Plain pure WHITE background (#FFFFFF) with nothing else on it, so the subject "
             "can be cut out. The subject is centered, fills about 80% of the frame, with only a small soft oval shadow under it. "
             "Keep a 6% empty margin on every side.",
    "buste": "COMPOSITION: square 1:1 thumbnail, head-and-shoulders portrait, front view, the face and hair fill about 75% of the "
             "frame. Plain pure WHITE background (#FFFFFF), nothing else. Keep a 6% empty margin on every side, hair never cropped.",
    "scene": "COMPOSITION: square 1:1 thumbnail of a simple scene. Pale, light background (light sky, cream, pale walls), no large "
             "dark areas. ONE clear focal point in the center, readable in one second at 120 pixels. Keep important elements 6% "
             "away from the edges.",
    "action": "COMPOSITION: square 1:1 thumbnail. The character in one clear, dynamic full-body action pose, centered, filling "
              "about 80% of the frame height. Plain pure WHITE background (#FFFFFF) with at most one or two small props needed by "
              "the action and a small oval shadow. Keep a 6% empty margin on every side.",
    "bolide": "COMPOSITION: landscape 4:3. Plain pure WHITE background (#FFFFFF), no ground line, no scenery, only a small soft oval "
              "shadow under the kart. Same view and same scale as the other stages: three-quarter front view, kart pointing to the "
              "LEFT of the image, about 80% of the image width, vertically centered, 6% margin on every side.",
    "portrait": "COMPOSITION: portrait 3:4, full-body character reference portrait, standing, three-quarter front view, face clearly "
                "visible, the whole body from hair to shoes fills about 85% of the image height. Plain pure WHITE background "
                "(#FFFFFF), small oval shadow, no scenery. Keep a 5% margin on every side.",
    "grande": "COMPOSITION: landscape 4:3 hero illustration for a web page. Light, airy background (pale sky, cream, white space), "
              "no large dark areas, the main subject large and readable on a phone screen 390 pixels wide. Keep the top quarter "
              "fairly calm (the page title may sit above it). Keep important elements 6% away from the edges.",
}
COMPO.update({
    "large": "COMPOSITION: wide 16:9 opening banner of a website. Light, airy background (pale sky, cream, white space), no large "
             "dark areas. The main characters are grouped in the CENTRE-RIGHT; the left third stays calmer and lighter (the page "
             "headline may sit over it on desktop). Every face stays inside the central 70% of the width, so that a centred crop "
             "still works on a phone. Keep important elements 6% away from the edges.",
    "vitrine": "COMPOSITION: landscape 4:3 illustration for a web page card. Light, airy background (pale sky, cream, pale walls), "
               "no large dark areas, ONE clear focal point, the characters large enough to read their faces on a 390-pixel phone "
               "screen. Keep important elements 6% away from the edges.",
    "etape": "COMPOSITION: square 1:1 illustration of one step of a 4-step 'how it works' strip; the 4 images are shown side by "
             "side, so keep the same light cream background (#FDF9B4) family, the same eye level and the same scale of characters "
             "in all of them. ONE clear action in the centre, readable at 240 pixels. Keep important elements 6% away from the edges.",
    "deco": "COMPOSITION: square 1:1 isolated sticker-like element for motion design. Background: perfectly flat, uniform pure "
            "MAGENTA (#FF00FF) filling the whole image, with no shadow, no ground, no gradient, no texture and no other object, "
            "so that the element can be cut out automatically. The element is centred, fills about 75% of the frame, keeps a 10% "
            "empty margin on every side, and contains no magenta or pink at all.",
})
RATIO = {"objet": "1:1", "buste": "1:1", "scene": "1:1", "action": "1:1", "bolide": "4:3", "portrait": "3:4", "grande": "4:3",
         "large": "16:9", "vitrine": "4:3", "etape": "1:1", "deco": "1:1"}
FAMILLES_VITRINE = {"large", "vitrine", "etape", "deco"}

# ---------------------------------------------------------------- les images
# (id, famille, sujet en anglais, alt en français, enfant-modèle ?)

BOLIDE_ALT = {
    1: "Une caisse à savon en planches de bois, avec une étoile jaune peinte et un fanion à damier",
    2: "La caisse à savon reçoit un volant, des phares en bocaux et un premier coup de peinture orange",
    3: "Le bolide est peint en orange, avec une bande crème et un klaxon jaune",
    4: "Le bolide gagne un turbo bricolé turquoise qui crache des petits nuages",
    5: "Le bolide porte un aileron turquoise et une bande à damier",
    6: "Le bolide de héros est complet : cape turquoise au vent, médaille étoile, siège vide qui attend son pilote",
}

UNIVERS = [  # axe univers (fiche finale, correction) puis choix de q1
    ("medieval", "a medieval world: a friendly little castle with round towers, a drawbridge and colourful pennants (plain, no emblem), a small friendly dragon peeking from behind a tower", "Un petit château fort et un gentil dragon : l'univers médiéval"),
    ("espace", "outer space: a round cartoon rocket flying past a ringed planet and a pale round moon, big stars", "Une fusée qui file entre les planètes : l'univers de l'espace"),
    ("ninja", "a ninja world: curved temple rooftops at dusk under a big round pale moon, a paper lantern glowing, a small shuriken-shaped kite", "Des toits de temple sous la lune : l'univers ninja"),
    ("aventure", "adventure: a jungle clearing with a rope bridge, a waterfall and an old treasure map held by a vine", "Une jungle avec un pont de corde et une carte au trésor : l'univers aventure"),
    ("vie_quotidienne", "everyday life: a cosy little house with a garden, a swing in a tree and a bicycle against the fence, sunny day", "Une maison avec un jardin et une balançoire : l'univers de tous les jours"),
    ("dragons", "a big friendly cartoon dragon, orange and yellow, sitting proudly with its wings open and a happy grin, a puff of round smoke rings", "Un grand dragon rigolo, ailes ouvertes"),
    ("fusees", "a round cartoon rocket taking off with puffy cream clouds and a trail of stars, a turquoise porthole", "Une fusée qui décolle dans un nuage de fumée"),
    ("aucun", "two cartoon friends (the mascot child and a friend with dark curly hair and a yellow raincoat) laughing in front of a cosy house with a garden", "Deux copains qui rient devant une maison"),
]
UNIVERS_ENFANT = {"aucun"}

CHEVEUX = [
    ("courts", "SHORT tidy hair, medium chestnut (#8A5A32)", "Enfant aux cheveux courts"),
    ("longs", "LONG straight hair falling well below the shoulders, medium chestnut (#8A5A32)", "Enfant aux cheveux longs"),
    ("boucles", "medium-length CURLY hair with big round bouncy curls, medium chestnut (#8A5A32)", "Enfant aux cheveux bouclés"),
    ("frises", "a big round cloud of tight FRIZZY / kinky coily hair, medium chestnut (#8A5A32)", "Enfant aux cheveux frisés"),
    ("raides", "STRAIGHT sleek hair at chin length with a straight fringe, medium chestnut (#8A5A32)", "Enfant aux cheveux raides"),
    ("en_epis", "short SPIKY hair, spikes pointing up and to the sides, medium chestnut (#8A5A32)", "Enfant aux cheveux en épis"),
    ("tresses", "hair in two long BRAIDS (plaits) over the shoulders, small turquoise hair ties, medium chestnut (#8A5A32)", "Enfant aux cheveux en tresses"),
    ("rases", "a SHAVED / buzz-cut head, very short even hair showing the head shape, medium chestnut (#8A5A32)", "Enfant aux cheveux rasés"),
]

SIGNES = [
    ("lunettes", "wearing big ROUND GLASSES with thick turquoise frames (#18C8D0)", "Enfant avec des lunettes rondes"),
    ("taches", "with lots of FRECKLES clearly drawn on the cheeks and nose", "Enfant avec des taches de rousseur"),
    ("dent", "smiling wide with ONE MISSING upper front tooth, clearly visible", "Enfant qui sourit avec une dent en moins"),
    ("appareil", "smiling wide with a DENTAL BRACE (metal braces with small grey squares) on the teeth, clearly visible", "Enfant qui sourit avec un appareil dentaire"),
    ("pansement", "with a beige adhesive BANDAGE across the bridge of the NOSE, cheerful", "Enfant avec un pansement sur le nez"),
    ("capuche", "wearing a parent-blue HOODIE (#1E4FD8) with white drawstrings, the hood UP on the head", "Enfant en sweat à capuche"),
    ("casquette", "wearing a plain yellow BASEBALL CAP (#FCDB01) with no logo, peak to the front", "Enfant avec une casquette"),
    ("bonnet", "wearing an orange knitted BEANIE (#FF5F00) with a big cream pompom", "Enfant avec un bonnet à pompon"),
    ("bandeau", "wearing a turquoise HEADBAND (#18C8D0) tied across the forehead, knot visible on the side", "Enfant avec un bandeau sur le front"),
    ("sac", "seen in full body (not a bust), carrying a hugely OVERSIZED mustard-yellow BACKPACK that rises above the head and hangs below the knees, wobbling a little", "Enfant avec un sac à dos beaucoup trop grand"),
]

NIVEAUX = [  # métaphore du catalogue : la vitesse de lecture (objets seuls, pas d'enfant)
    ("N1", "a cute cartoon TURTLE walking slowly and happily, a small open book balanced on its shell", "Une tortue qui avance doucement avec un livre sur la carapace"),
    ("N2", "a small child's BICYCLE with training wheels, two thin books in its front basket", "Un petit vélo à roulettes avec deux livres dans le panier"),
    ("N3", "a kick SCOOTER (trottinette) rolling with speed lines, a book in a little bag hanging from the handlebar", "Une trottinette qui roule avec un livre accroché au guidon"),
    ("N4", "a cardboard toy ROCKET blasting off with puffy clouds, an open book flying beside it like a bird", "Une fusée en carton qui décolle avec un livre"),
]

AGES = [(n, f"a round birthday CAKE with cream icing, orange and yellow decorations, and EXACTLY {n} lit candles in one neat row "
            f"(count them: {n}), each candle clearly separated", f"Un gâteau d'anniversaire avec {n} bougies") for n in range(6, 13)]

CACHETTES = [
    ("chateau", "a small stone CASTLE with a lowered DRAWBRIDGE over a moat, round towers, plain colourful pennants, a secret window lit up", "Un château fort avec un pont-levis"),
    ("lune", "a little round dome BASE on the surface of the MOON, a turquoise porthole glowing, the Earth small in the sky, craters", "Une petite base sur la Lune"),
    ("toits", "the curved ROOF of a temple at NIGHT under a big pale round moon, a paper lantern, a tiny hidden lookout spot behind the roof ridge, calm and mysterious (night drawn with light blue-violet tones, not black)", "Le toit d'un temple, la nuit, sous la lune"),
    ("jungle", "a TREEHOUSE perched high in a JUNGLE tree, rope ladder, big leaves, a colourful bird", "Une cabane perchée dans un arbre de la jungle"),
    ("cabane", "a little wooden SHED-HIDEOUT at the bottom of a GARDEN, a hand-drawn star on the door (no letters), a flower pot, a curtain at the window", "Une cabane en bois au fond du jardin"),
]

CARACTERES = [
    ("courageux", "the child standing firm on a big rock, chest out, cape flapping, facing a huge but funny cartoon wave splashing, not afraid at all", "Enfant courageux, debout sur un rocher face à une grosse vague"),
    ("curieux", "the child crouching with a big magnifying glass, eyes wide, inspecting a surprised snail on a leaf", "Enfant curieux qui observe un escargot à la loupe"),
    ("drole", "the child pulling a hilarious face and balancing a spoon on the nose while juggling three oranges, laughing", "Enfant drôle qui fait le clown avec une cuillère sur le nez"),
    ("prudent", "the child carefully testing a wobbly plank bridge over a small stream with one foot, wearing a bike helmet, arms out for balance", "Enfant prudent qui teste une planche avant de traverser"),
    ("malin", "the child with a clever grin pulling a rope on a home-made pulley that lifts a cookie jar from a high shelf, one finger raised (idea!)", "Enfant malin qui attrape les biscuits avec une poulie bricolée"),
    ("gentil", "the child kindly holding an umbrella over a small wet puppy in light rain, both smiling", "Enfant gentil qui abrite un chiot sous son parapluie"),
    ("reveur", "the child lying in the grass, hands behind the head, dreaming, looking at clouds shaped like a dragon and a rocket", "Enfant rêveur allongé dans l'herbe qui regarde les nuages"),
    ("rapide", "the child sprinting so fast that leaves swirl behind, big speed lines, one sneaker lace flying, huge smile", "Enfant rapide qui court à toute vitesse"),
]

ACCESSOIRES = [
    ("epee", "a WOODEN toy sword (clearly wood, rounded tip) crossed with a short red cape, neatly laid together", "Une épée en bois et une cape"),
    ("casque", "a round cartoon ASTRONAUT HELMET, white with an orange stripe and a turquoise reflective visor showing a little star", "Un casque d'astronaute"),
    ("bandeau", "a black ninja HEADBAND with long tails and a pair of soft cloth ninja slippers", "Un bandeau de ninja et des chaussons pour marcher sans bruit"),
    ("boussole", "a brass COMPASS (needle only, no letters on the dial) and a big MAGNIFYING GLASS side by side", "Une boussole et une loupe"),
    ("doudou", "a soft, worn plush teddy bear hugging a huge snack: a giant sandwich, an apple and a juice bottle with no label", "Un doudou et un gros goûter"),
]

COMPAGNONS = [  # noms par défaut du catalogue
    ("mini_dragon", "Étincelle, a TINY cute dragon (fits in two hands), orange with yellow belly and turquoise wing tips, SNEEZING a little burst of yellow sparks, eyes squeezed", "Étincelle, un mini-dragon qui éternue des étincelles"),
    ("robot_chien", "Bip, a round friendly ROBOT DOG, cream and turquoise metal plates, an antenna with a glowing orange bulb, wagging a spring tail, sniffing the ground", "Bip, un chien-robot avec une antenne"),
    ("renard", "Ombre, a slim mysterious FOX, deep orange with a white tail tip, half-closed knowing eyes, sitting elegantly, a few small stars around (night hint)", "Ombre, un renard mystérieux"),
    ("perroquet", "Coco, a chatty PARROT, bright turquoise and yellow feathers with an orange crest, beak wide open mid-chatter, little sound-burst shapes (no letters)", "Coco, un perroquet bavard"),
    ("chat", "Caramel, a soft round CAT with caramel-coloured fur and a cream belly, purring with closed eyes, curled tail, a little heart-shaped burst (no letters)", "Caramel, un chat tout doux"),
    ("personne", "the child alone in a proud solo-hero pose, fists on hips, a short turquoise cape flapping, ready to go", "Enfant en pose de héros, prêt à partir seul"),
]
COMPAGNONS_ENFANT = {"personne"}

MONSTRES = [  # q6 : jamais effrayant
    ("rigolo", "a round, fluffy, turquoise MONSTER with tiny horns peeking from under a child's bed, LAUGHING out loud while a child's hand tickles its belly", "Un monstre tout doux qui rit sous le lit"),
    ("frisson", "under a child's bed, only two big round glowing yellow EYES and the tip of a fluffy tail in the shadow, mysterious but cute, the bed lit by a soft night light (shadow in blue-violet, never black)", "Deux grands yeux qui brillent sous le lit, un peu mystérieux"),
    ("enquete", "the child lying on the floor shining a flashlight under the bed with a magnifying glass, discovering a trail of small funny footprints", "Enfant qui mène l'enquête sous le lit avec une lampe"),
    ("non_merci", "a cosy child's bed with a big teddy bear on the pillow and a sleeping cat under the bed instead of any monster, warm night light", "Un lit douillet avec un ours en peluche et un chat qui dort : pas de monstre"),
]
MONSTRES_ENFANT = {"enquete"}

MISSIONS = [
    ("tresor", "an open wooden TREASURE CHEST overflowing with golden coins and colourful gems, sparkles", "Un coffre au trésor ouvert"),
    ("animal", "the child gently carrying a little kitten down a small garden ladder from a tree, the kitten safe and happy", "Enfant qui sauve un chaton dans un arbre"),
    ("mystere", "the child with a magnifying glass following giant funny footprints that lead to a half-open door with light behind it", "Enfant qui suit des traces de pas avec une loupe"),
    ("chevalier", "the child in cardboard armour with a WOODEN sword raised proudly in front of a small castle, a plain banner", "Enfant en armure de carton devant un château"),
    ("astronaute", "the child in a round cartoon space suit floating happily above the Moon, planting a plain flag with a yellow star (no letters, no country)", "Enfant astronaute qui flotte au-dessus de la Lune"),
    ("ami", "the child giving a helping hand to a friend (a cartoon kid with dark curly hair and a yellow raincoat) to climb onto a big rock, both smiling", "Enfant qui aide un copain à grimper"),
    ("explorer", "the child holding an unrolled treasure map (drawings only, no writing) at the entrance of a mysterious jungle path, a lantern in the other hand", "Enfant explorateur avec une carte devant un chemin inconnu"),
]
MISSIONS_OBJET = {"tresor"}

PASSIONS = [  # ids avec espaces et accents : on les garde tels quels, seul le nom de fichier est simplifié
    ("le foot", "a football (classic black and white panels) flying into a small goal net, motion lines", "Un ballon de foot qui entre dans le but"),
    ("les dinosaures", "a cute round friendly green dinosaur (long neck) with orange spots, smiling, standing next to a palm tree", "Un gentil dinosaure"),
    ("les blagues", "a jack-in-the-box springing out with a funny cartoon face (big nose, wide grin, not a clown) on a spring, confetti bursts", "Une boîte à surprise qui fait rire"),
    ("les énigmes", "a big jigsaw puzzle with one piece missing floating above it, and a little treasure box with a dial lock (symbols only, no numbers)", "Un puzzle avec une pièce qui manque"),
    ("les volcans", "a friendly cartoon VOLCANO puffing round cream clouds and a few bright orange lava drops, a tiny palm tree at its foot", "Un volcan qui fume"),
    ("la danse", "the child dancing joyfully, one leg up and arms in the air, music drawn as swirls and stars (no musical notes)", "Enfant qui danse"),
    ("les crêpes", "a crêpe flipped high in the air above a frying pan, a stack of crêpes with melting butter and a jar of jam (no label)", "Une crêpe qui saute au-dessus de la poêle"),
    ("les cartes à collectionner", "a fan of five collectible cards, each showing a different little picture (a dragon, a rocket, a star, a fox, a volcano), no writing on them", "Un éventail de cartes à collectionner"),
]
PASSIONS_ENFANT = {"la danse"}

INTENSITES = [
    ("douce", "a calm little village at bedtime under a soft pale-yellow crescent moon, warm lit windows, a cat on a roof, gentle and reassuring (light night tones, blue-violet, never black)", "Un village paisible au clair de lune : aventures douces"),
    ("aventure", "a sunny mountain path with a rope bridge, a backpack and a flag on the summit (plain, no letters), full of excitement", "Un chemin de montagne ensoleillé avec un pont de corde : de l'aventure"),
    ("frissons", "an old house at dusk with one lit window, a curious owl on a branch and soft mist, a little mysterious but never scary (violet dusk, not black)", "Une vieille maison au crépuscule et une chouette : de légers frissons"),
]

TONS = [
    ("humour", "a parrot wearing funny joke glasses with a big nose, laughing so hard it falls backwards, little burst shapes", "Un perroquet rigolo avec des lunettes farces : l'humour"),
    ("mystere", "a trail of glowing footprints leading to a half-open door with warm light behind it, a mysterious, inviting mood", "Des traces de pas jusqu'à une porte entrouverte : le mystère"),
    ("frisson", "a candle in a corridor casting a huge shadow on the wall that is in fact just a tiny cat, gently thrilling and funny", "L'ombre géante d'un tout petit chat : le frisson"),
    ("tendresse", "a fox and a cat cuddled together sharing one long striped scarf, small hearts drawn as shapes", "Un renard et un chat blottis dans la même écharpe : la tendresse"),
]

STYLES = [  # chaque vignette montre SON genre : on injecte le bloc de style de la saison, pas le bloc du formulaire
    ("bd_europeenne", "Une scène dessinée en BD européenne"),
    ("comic_us", "Une scène dessinée en comic américain"),
    ("manga", "Une scène dessinée en manga"),
]
SCENE_STYLE = ("the child jumping joyfully over a puddle in a park, arms up, a little splash, a dog running alongside "
               "(the same scene is drawn in three different comic styles so that parents can compare them)")

PROCHES = [  # personnages inventés, variés, jamais des personnes réelles
    ("maman", "a cartoon MOTHER in her thirties, warm brown skin, dark hair in a high bun, orange sweater, kind laughing face", "Une maman souriante"),
    ("papa", "a cartoon FATHER in his thirties, light skin, short ginger beard, blue checked shirt, friendly wink", "Un papa qui fait un clin d'œil"),
    ("mamie", "a cartoon GRANDMOTHER, white hair in a short bob, round golden glasses, green cardigan, mischievous smile", "Une mamie malicieuse"),
    ("papi", "a cartoon GRANDFATHER, bald with a white moustache, dark skin, flat cap (plain), yellow scarf, cheerful", "Un papi jovial avec une casquette plate"),
    ("soeur", "a cartoon little SISTER about 5 years old, black pigtails, yellow dungarees, giggling", "Une petite sœur qui rigole"),
    ("frere", "a cartoon big BROTHER about 11 years old, curly red hair, turquoise hoodie, confident grin", "Un grand frère avec un sourire en coin"),
    ("copain", "two cartoon FRIENDS about 8 years old side by side, one with straight black hair and an orange t-shirt, one with curly hair and a yellow raincoat, high-five", "Deux copains qui se tapent dans la main"),
    ("maitre", "a cartoon primary-school TEACHER (gender-neutral look) in their forties, glasses, parent-blue jumper, holding a book and a piece of chalk, encouraging smile, no blackboard writing", "Un maître ou une maîtresse avec un livre"),
]

HEROS = [  # portraits : canon de brand/heros/<id>.md
    ("timeo", "Timéo, 8 ans, en ninja, cheveux bruns en épis, pansement sur le nez et sweat orange"),
    ("leo", "Léo, 6 ans, en chevalier, lunettes rondes rouges et cheveux bouclés"),
    ("nina", "Nina, 9 ans, en exploratrice, bandana bleu et sac à dos trop grand"),
    ("ines", "Inès, 7 ans, en astronaute, longue tresse sur l'épaule"),
    ("sacha", "Sacha, 7 ans, en ninja, cheveux blonds et sweat vert"),
]

GRANDES = [
    ("accueil-hero", 1,
     "the welcome illustration of the sign-up page: a cartoon parent (warm brown skin, parent-blue jumper) and the mascot child "
     "leaning together over a big open envelope from which a comic adventure bursts out like a pop-up book: a small friendly dragon, "
     "a rocket and a paper lantern fly out among stars. The stage-1 wooden soapbox kart (see reference) is parked beside them, "
     "seat empty. Joyful, inviting, a promise of adventure.",
     "Un parent et un enfant ouvrent une grande enveloppe d'où s'échappent un dragon, une fusée et des étoiles, à côté de la caisse à savon"),
    ("relais-hero", 3,
     "the hand-over screen: the cartoon parent (warm brown skin, parent-blue jumper) hands a round steering wheel to the "
     "mascot child, like passing a relay baton, both grinning; the stage-3 orange kart (see reference) waits behind them, seat empty.",
     "Le parent tend le volant à l'enfant, comme un relais, devant le bolide orange"),
    ("fin-hero", 6,
     "the final screen: the complete stage-6 hero kart (see reference) parked right on a black-and-white checkered finish line, "
     "confetti and star bursts all around, its seat EMPTY with the cream cushion, waiting for its hero. A celebration, no character.",
     "Le bolide de héros complet sur la ligne d'arrivée à damier, sous les confettis, siège vide qui attend son pilote"),
]

# ---------------------------------------------------------------- vitrine du site (page d'accueil publique)
# Les héros de démo (canon brand/heros/<id>.md, portrait heros-<id> joint) montrent la cohérence des visuels.
# Timéo, l'exemple du formulaire, porte le fil « une semaine avec Fabulettre » ; sa famille vient de la section
# Proches de brand/heros/timeo.md (traduite ici). vitrine-famille est dessinée en premier : elle sert ensuite de
# référence pour Papa, Romane et Pistache.

FAMILLE_TIMEO = {
    "PAPA": "Timéo's father, a man in his forties, warm light-brown skin, short brown beard, blue checked shirt, warm smile",
    "ROMANE": "Timéo's little sister, 5 years old, warm light-brown skin, two black pigtails, yellow dungarees, always giggling",
    "PISTACHE": "Timéo's cat, short cream fur, ONE brown patch over the LEFT eye, pistachio-green collar with a little bell",
}
TIMEO_BASE = "TIMÉO in his BASE outfit (orange hoodie, jeans, white sneakers; NOT the ninja outfit)"
LETTRE = "his printed comic letter (an A4 sheet showing comic panels with little drawings only, no writing)"

# (id, famille, sujet, alt, héros présents, membres de la famille de Timéo, images jointes en plus)
VITRINE = [
    ("vitrine-famille", "vitrine",
     f"FAMILY READING TIME: on a big sofa in a warm, light living room, {TIMEO_BASE} reads {LETTRE} aloud with theatrical "
     "gestures, one arm raised like a ninja; his little sister ROMANE laughs out loud hugging a cushion; PAPA listens with a big "
     "smile, an arm around them; the cat PISTACHE dozes on the backrest.",
     "Timéo lit sa lettre à voix haute sur le canapé, sa petite sœur rit, son papa sourit et le chat somnole",
     ["timeo"], ["PAPA", "ROMANE", "PISTACHE"], []),
    ("vitrine-hero", "large",
     "the grand opening scene of the website: a giant open envelope lying on a child's bedroom floor like a pop-up theatre, and "
     "a whole comic adventure bursts out of it: LÉO (medieval outfit) leaps out raising his wooden sword, INÈS (space outfit, "
     "transparent bubble helmet) rides a little round rocket, NINA (explorer outfit) swings on a vine holding a treasure map "
     "(drawings only); around them fly a small friendly dragon, stars, paper comic panels with little drawings, and confetti.",
     "Une grande enveloppe ouverte d'où jaillissent Léo le chevalier, Inès l'astronaute et Nina l'exploratrice, avec un dragon et des étoiles",
     ["leo", "ines", "nina"], [], []),
    ("vitrine-enfant-lit", "vitrine",
     f"{TIMEO_BASE} sitting cross-legged on his bed, holding open {LETTRE}, eyes shining, a huge delighted grin, one fist raised "
     "in victory; the torn cream envelope with an orange star seal lies beside him; his cat PISTACHE peeks over his shoulder at "
     "the letter. Cosy bedroom, morning light, pale walls.",
     "Timéo, ravi, lit sa lettre assis sur son lit, son chat regarde par-dessus son épaule",
     ["timeo"], ["PISTACHE"], ["vitrine-famille"]),
    ("vitrine-boite-aux-lettres", "vitrine",
     "a cheerful private house mailbox on a wooden post in front of a garden hedge: a rounded TURQUOISE mailbox (#18C8D0) with "
     "its little red flag raised (no lettering, no number, no postal logo, not a public post box); a cream envelope sealed with "
     "a big orange star sticker pokes out of the slot, and tiny comic elements escape from it like magic: a mini dragon, a "
     "rocket, stars and sparkles. Sunny morning, pale sky. No people.",
     "Une boîte aux lettres turquoise d'où dépasse une enveloppe scellée d'une étoile, avec un mini-dragon et des étoiles qui s'en échappent",
     [], [], []),
    ("vitrine-etape-1", "etape",
     f"STEP 1, SIGNING UP: {TIMEO_BASE} and his PAPA sit side by side on a sofa looking at a tablet; the screen shows only big "
     "colourful picture cards (a castle, a rocket, a dragon), no writing; Papa smiles, Timéo taps a card with an excited finger.",
     "Timéo et son papa choisissent les ingrédients de l'histoire sur une tablette",
     ["timeo"], ["PAPA"], ["vitrine-famille"]),
    ("vitrine-etape-2", "etape",
     "STEP 2, THE STORY WRITES ITSELF: a magical little writing desk under a warm lamp, where three friendly animated tools with "
     "tiny simple faces work as a team on a big sheet of paper: a turquoise feather quill writes wavy lines (no letters), a "
     "yellow pencil draws a comic panel of a little knight and a dragon, and a big magnifying glass wearing a yellow star badge "
     "checks the page with a satisfied smile; small sparkles show the magic. No people.",
     "Une plume, un crayon et une loupe à étoile écrivent, dessinent et relisent ensemble le chapitre",
     [], [], []),
    ("vitrine-etape-3", "etape",
     f"STEP 3, THE LETTER ARRIVES: {TIMEO_BASE} runs out of his front door to the rounded turquoise mailbox (same as the "
     "attached mailbox picture), pulls out the cream envelope with the orange star seal and jumps with joy; the cat PISTACHE "
     "bounds after him.",
     "Timéo court chercher sa lettre dans la boîte aux lettres, suivi de son chat",
     ["timeo"], ["PISTACHE"], ["vitrine-famille", "vitrine-boite-aux-lettres"]),
    ("vitrine-etape-4", "etape",
     f"STEP 4, THE CHILD CHOOSES WHAT HAPPENS NEXT: {TIMEO_BASE} kneels at a low table, a big orange pencil in hand, about to "
     "tick one of the two big round picture choices printed at the bottom of his comic letter: a dragon cave on the left, a rope "
     "bridge on the right (pictures and empty tick circles only, no writing). Behind him, a soft dreamy transparent image of "
     "himself as a ninja crossing the rope bridge shows what he imagines. Determined, happy grin.",
     "Timéo coche la suite de son histoire sur sa lettre : la grotte du dragon ou le pont de corde",
     ["timeo"], [], ["vitrine-famille"]),
    ("vitrine-parent-confiance", "vitrine",
     "A PARENT WHO TRUSTS US: PAPA sits at the kitchen table with a cup of coffee, calmly reading a printed comic letter (pictures "
     "only) that has just come out of a small home printer beside him; he smiles, relieved and proud. On the fridge behind him, "
     "a child's drawing of a ninja and a chart of star stickers (shapes only). On the table, a small shield-shaped badge with a "
     "yellow star, a symbol of safety. Calm, warm, reassuring morning light.",
     "Le papa de Timéo lit tranquillement la lettre qui sort de l'imprimante, rassuré et fier",
     [], ["PAPA"], ["vitrine-famille"]),
    ("vitrine-univers-medieval", "vitrine",
     "LÉO in his medieval outfit stands proudly on the lowered drawbridge of a friendly little castle with round towers and "
     "plain colourful pennants (no emblem), raising his wooden sword; a small friendly green dragon peeks over the battlements "
     "and smiles at him; his cat MOUSTACHE (ginger tabby, long white whiskers, white tail tip, green eyes) sits at his feet.",
     "Léo le chevalier sur le pont-levis d'un château, un gentil dragon et son chat Moustache",
     ["leo"], [], []),
    ("vitrine-univers-espace", "vitrine",
     "INÈS in her space outfit and transparent bubble helmet floats joyfully outside a round cartoon rocket with a turquoise "
     "porthole, reaching for a small ringed planet as if it were a ball; big stars and a pale moon. Space is drawn in light "
     "blue-violet tones full of stars, never a large black area.",
     "Inès l'astronaute flotte près de sa fusée et attrape une petite planète",
     ["ines"], [], []),
    ("vitrine-univers-ninja", "vitrine",
     "SACHA in his ninja outfit leaps lightly between two curved temple rooftops at dusk under a big pale round moon, paper "
     "lanterns glowing; his little dog BISCUIT (light beige, floppy brown ears, brown patch around the right eye, red scarf) "
     "watches from the roof ridge. His left-knee bandage is clearly visible. Dusk in light violet tones, never black.",
     "Sacha le ninja saute de toit en toit sous la lune, son chien Biscuit le regarde",
     ["sacha"], [], []),
    ("vitrine-univers-aventure", "vitrine",
     "NINA in her explorer outfit crosses a rope bridge over a jungle river, one foot forward, pointing at a waterfall in the "
     "distance; a treasure map (drawings only) sticks out of her oversized backpack; a colourful parrot flies beside her.",
     "Nina l'exploratrice traverse un pont de corde dans la jungle",
     ["nina"], [], []),
    ("vitrine-univers-vie_quotidienne", "vitrine",
     f"{TIMEO_BASE} and his little sister ROMANE play detectives in their sunny street: Timéo follows a trail of small paw "
     "prints with a magnifying glass, Romane tiptoes behind him giggling, and the cat PISTACHE watches from the top of a garden "
     "fence, clearly the culprit. Everyday life turned into an adventure.",
     "Timéo et sa sœur mènent l'enquête dans leur rue en suivant des traces de pattes",
     ["timeo"], ["ROMANE", "PISTACHE"], ["vitrine-famille"]),
]

DECO = [  # éléments isolés sur fond magenta, pour le motion design
    ("etoile", "a single chunky five-pointed STAR in yellow (#FCDB01), slightly rounded points, one small white shine mark",
     "Étoile jaune"),
    ("nuage", "a single puffy cartoon CLOUD in cream (#FDF9B4), three round bumps on top and a flat bottom", "Nuage crème"),
    ("plume", "a single writing QUILL feather in turquoise (#18C8D0) with a black ink nib and one tiny drop of ink at the tip, "
              "slightly tilted", "Plume turquoise"),
    ("enveloppe", "a single closed cream ENVELOPE (#FDF9B4) seen from the back, its flap sealed with a big orange (#FF5F00) "
                  "star sticker, slightly tilted", "Enveloppe scellée d'une étoile"),
    ("crayon", "a single wooden PENCIL with a yellow body (#FCDB01), an orange eraser (#FF5F00) and a sharpened tip, lying "
               "diagonally, no brand, no writing", "Crayon jaune"),
    ("tache-encre", "a single black INK SPLAT (#04070A), roundish with a few short splashes, three small droplets around it and "
                    "one white glossy highlight", "Tache d'encre"),
]


def slug(texte: str) -> str:
    s = unicodedata.normalize("NFKD", texte).encode("ascii", "ignore").decode().lower()
    s = re.sub(r"[^a-z0-9_]+", "-", s)
    return s.strip("-")


def images() -> list[dict]:
    """Liste ordonnée (ordre de génération) des images du formulaire."""
    L: list[dict] = []

    def ajoute(id_: str, groupe: str, famille: str, sujet: str, alt: str, enfant=False, joindre=None, style=None,
               heros=(), famille_timeo=(), bolide=False):
        refs = list(joindre or [])
        if enfant and id_ != ANCRE_ENFANT:
            refs.append((f"{ANCRE_ENFANT}.png", "the FORM MASCOT CHILD: keep exactly the same face, proportions, skin and outfit"))
        L.append({"id": id_, "groupe": groupe, "famille": famille, "sujet": sujet, "alt": alt, "enfant": enfant,
                  "refs": refs, "style": style, "fichier_png": f"{slug(id_)}.png", "ratio": RATIO[famille],
                  "heros": list(heros), "famille_timeo": list(famille_timeo), "bolide": bolide})

    for k in range(1, 7):
        refs = []
        if k > 1:
            refs.append(("bolide-1.png", "STAGE 1 of the same kart: keep the same view, scale, wheels, star, pennant and cushion"))
        if k > 2:
            refs.append((f"bolide-{k - 1}.png", f"STAGE {k - 1} of the same kart: keep every part and add only what is new"))
        ajoute(f"bolide-{k}", "01_bolide", "bolide", ETAPES_BOLIDE[str(k)], BOLIDE_ALT[k], joindre=refs)
    for hid, alt in HEROS:
        ajoute(f"heros-{hid}", "02_portraits", "portrait", "", alt)
    # L'ancre de l'enfant-modèle passe en premier : toutes les autres images d'enfant la reçoivent.
    for cid, sujet, alt in CHEVEUX:
        ajoute(f"cheveux-{cid}", "03_cheveux", "buste", f"the FORM MASCOT CHILD with {sujet}.", alt, enfant=True)
    for sid, sujet, alt in SIGNES:
        ajoute(f"signe-{sid}", "04_signes", "action" if sid == "sac" else "buste", f"the FORM MASCOT CHILD {sujet}.", alt, enfant=True)
    for id_, etape, sujet, alt in GRANDES:
        ajoute(id_, "05_ecrans", "grande", sujet.replace("the mascot child", "the FORM MASCOT CHILD"), alt, enfant=etape != 6,
               joindre=[(f"bolide-{etape}.png", f"STAGE {etape} of the mascot kart: draw it exactly like this")],
               bolide=etape != 6)
    for uid, sujet, alt in UNIVERS:
        ajoute(f"univers-{uid}", "06_univers", "objet" if uid in {"dragons", "fusees"} else "scene",
               (f"{sujet}." if uid not in UNIVERS_ENFANT else sujet.replace("the mascot child", "the FORM MASCOT CHILD") + "."),
               alt, enfant=uid in UNIVERS_ENFANT)
    for cid, sujet, alt in CACHETTES:
        ajoute(f"cachette-{cid}", "07_cachettes", "scene", f"a secret hideout: {sujet}.", alt)
    for cid, sujet, alt in CARACTERES:
        ajoute(f"caractere-{cid}", "08_caracteres", "action", sujet.replace("the child", "the FORM MASCOT CHILD", 1) + ".", alt, enfant=True)
    for aid, sujet, alt in ACCESSOIRES:
        ajoute(f"accessoire-{aid}", "09_accessoires", "objet", f"items packed for an adventure: {sujet}.", alt)
    for cid, sujet, alt in COMPAGNONS:
        e = cid in COMPAGNONS_ENFANT
        ajoute(f"compagnon-{cid}", "10_compagnons", "action" if e else "objet",
               (sujet.replace("the child", "the FORM MASCOT CHILD", 1) if e else f"an animal companion: {sujet}") + ".", alt, enfant=e)
    for mid, sujet, alt in MONSTRES:
        e = mid in MONSTRES_ENFANT
        ajoute(f"monstre-{mid}", "11_monstres", "scene", (sujet.replace("the child", "the FORM MASCOT CHILD", 1) if e else sujet) + ".", alt, enfant=e)
    for mid, sujet, alt in MISSIONS:
        o = mid in MISSIONS_OBJET
        ajoute(f"mission-{mid}", "12_missions", "objet" if o else "action",
               (sujet if o else sujet.replace("the child", "the FORM MASCOT CHILD", 1)) + ".", alt, enfant=not o)
    for pid, sujet, alt in PASSIONS:
        e = pid in PASSIONS_ENFANT
        ajoute(f"passion-{pid}", "13_passions", "action" if e else "objet",
               (sujet.replace("the child", "the FORM MASCOT CHILD", 1) if e else sujet) + ".", alt, enfant=e)
    for pid, sujet, alt in PROCHES:
        ajoute(f"proche-{pid}", "14_proches", "objet" if pid == "copain" else "buste", f"a family member or friend of the hero: {sujet}.", alt)
    for nid, sujet, alt in NIVEAUX:
        ajoute(f"niveau-{nid}", "15_niveaux", "objet", f"a metaphor of reading speed: {sujet}.", alt)
    for n, sujet, alt in AGES:
        ajoute(f"age-{n}", "16_ages", "objet", f"{sujet}.", alt)
    for iid, sujet, alt in INTENSITES:
        ajoute(f"intensite-{iid}", "17_intensites", "scene", f"{sujet}.", alt)
    for tid, sujet, alt in TONS:
        ajoute(f"ton-{tid}", "18_tons", "scene", f"{sujet}.", alt)
    for sid, alt in STYLES:
        ajoute(f"style-{sid}", "19_styles", "scene", f"{SCENE_STYLE.replace('the child', 'the FORM MASCOT CHILD', 1)}.", alt,
               enfant=True, style=sid)
    for id_, famille, sujet, alt, heros, membres, extra in VITRINE:
        refs = [(f"heros-{h}.png", f"portrait of {canon_nom(h)}: copy the face, hair, distinctive features and colours exactly")
                for h in heros]
        refs += [(f"{e}.png", "earlier showcase picture: keep the same characters, colours and line" if e == "vitrine-famille"
                  else "earlier showcase picture: draw this object exactly like this") for e in extra]
        ajoute(id_, "20_vitrine", famille, sujet, alt, joindre=refs, heros=heros, famille_timeo=membres)
    for did, sujet, alt in DECO:
        ajoute(f"deco-{did}", "21_deco", "deco", f"{sujet}, thick black outline (#04070A), flat colours.", alt)
    return L


def canon_nom(hid: str) -> str:
    """LÉO, INÈS… : le prénom tel qu'écrit dans la première ligne du canon."""
    m = re.search(r"HERO REFERENCE\s*[—-]\s*([^(]+?)\s*\(", canon_heros(hid))
    return m.group(1).strip() if m else hid.upper()


def prompt(img: dict) -> str:
    support = "the public showcase website" if img["famille"] in FAMILLES_VITRINE else "the sign-up form"
    p = [f"Illustration for {support} of Fabulettre, a weekly illustrated comic letter for children aged 6 to 12."]
    if img["famille"] == "bolide":
        p += [f"SUBJECT: the Fabulettre mascot kart, {img['sujet']}", BOLIDE]
    elif img["famille"] == "portrait":
        hid = img["id"].removeprefix("heros-")
        p += ["SUBJECT: full-body portrait of the hero described below, in the outfit of his or her universe, a confident, "
              "friendly pose that shows the personality. Every distinctive feature must be clearly visible.", canon_heros(hid)]
    else:
        p.append(f"SUBJECT: {img['sujet']}")
        if img.get("bolide"):
            p += [BOLIDE, BOLIDE_EN_SCENE]
    for h in img.get("heros", []):
        p.append(canon_heros(h))
        if h == "timeo" and "BASE outfit" in img["sujet"]:
            p.append("OUTFIT FOR THIS IMAGE (replaces the ninja outfit above): his orange hoodie with the hood down, blue jeans, "
                     "white sneakers. He keeps his spiky chocolate-brown hair and the bandage across his nose.")
    if img.get("famille_timeo"):
        p.append("TIMÉO'S FAMILY (invented characters, fixed for the whole season; only those named in the subject appear):\n" +
                 "\n".join(f"- {n}: {FAMILLE_TIMEO[n]}" for n in img["famille_timeo"]))
    if img["enfant"]:
        p.append(ENFANT)
    p.append(COMPO[img["famille"]])
    if img["refs"]:
        p.append("ATTACHED REFERENCE IMAGES (in this order):\n" +
                 "\n".join(f"{i}. {f}: {r}" for i, (f, r) in enumerate(img["refs"], start=1)))
    if img["style"]:
        p.append(STYLES_GENRE[img["style"]].replace("landscape 4:3 unless told otherwise", "square 1:1") +
                 "\nFORM EXTRAS: plain or very light background, no text at all, readable as a 120-pixel thumbnail.")
    elif img["famille"] in FAMILLES_VITRINE - {"deco"} or img["famille"] == "grande":
        p.append(STYLE_VITRINE)
    else:
        p.append(STYLE)
    return "\n\n".join(p) + "\n"


VERIFS = {
    "vignette": "aucun texte dans l'image, fond uni, lisible en tout petit (120 px).",
    "bolide": "aucun texte, même vue et même taille que bolide-1, petite roue turquoise avant, étoile, fanion, coussin, siège vide.",
    "portrait": "aucun texte, fond blanc, tous les signes distinctifs du héros visibles (voir la fiche).",
    "grande": "aucun texte, fond clair, bolide reconnaissable (roue turquoise, étoile, fanion, coussin).",
    "large": "aucun texte (même sur l'enveloppe et les cases), chaque héros reconnaissable à ses signes distinctifs.",
    "vitrine": "aucun texte (même sur la lettre ou l'écran), personnages reconnaissables, fond clair.",
    "etape": "aucun texte, même fond crème clair et même échelle que les autres étapes.",
    "deco": "fond magenta parfaitement uni, sans ombre, élément entier avec 10 % de marge, aucun texte.",
}


def entete(img: dict, n: int, total: int) -> str:
    joindre = [f for f, _ in img["refs"]]
    lignes = [f"# Image {n}/{total} : {img['id']} ({img['alt']})",
              f"# Image à enregistrer sous : {img['fichier_png']}",
              f"# Format : {img['ratio']}",
              "# Images à joindre AVANT de coller le prompt, dans cet ordre : " + (", ".join(joindre) if joindre else "aucune")]
    if img["famille"] == "portrait":
        hid = img["id"].removeprefix("heros-")
        lignes.append(f"# Facultatif : joindre aussi 00_fiche_{hid}.png (planche de référence de la démo) si vous l'avez déjà.")
    lignes.append("# À vérifier : " + VERIFS.get(img["famille"], VERIFS["vignette"]))
    return "\n".join(lignes) + "\n# ---------------- PROMPT (à copier à partir de la ligne suivante) ----------------\n"


# ---------------------------------------------------------------- contrôle des identifiants

def verifier_ids(L: list[dict]) -> list[str]:
    """Compare nos identifiants à ceux du site (catalogue.ts, gouts.json). Renvoie les écarts."""
    ts = (ROOT / "web" / "lib" / "catalogue.ts").read_text("utf-8")
    gouts = json.loads((ROOT / "data" / "gouts.json").read_text("utf-8"))

    def ids_tableau(nom: str) -> list[str]:
        m = re.search(rf"export const {nom}\b[^=]*=\s*\[(.*?)\n\];", ts, re.S)
        return re.findall(r'id:\s*"([^"]+)"', m.group(1)) if m else []

    def ids_q(q: str) -> list[str]:
        return [c["id"] for c in next(x for x in gouts["questions"] if x["id"] == q)["choix"]]

    m = re.search(r"export const COMPAGNONS\b[^=]*=\s*\{(.*?)\n\};", ts, re.S)
    attendus = {
        "univers": gouts["axes"]["univers"] + ids_q("q1"), "cachette": ids_q("q2"), "accessoire": ids_q("q4"),
        "compagnon": ids_q("q5") + ["personne"], "monstre": ids_q("q6"), "caractere": ids_tableau("CARACTERES"),
        "cheveux": ids_tableau("CHEVEUX_FORMES"), "signe": ids_tableau("SIGNES"), "niveau": ids_tableau("NIVEAUX"),
        "mission": ids_tableau("MISSIONS"), "passion": ids_tableau("PASSIONS"), "intensite": ids_tableau("INTENSITES"),
        "proche": ids_tableau("TYPES_PROCHES"), "ton": gouts["axes"]["ton"], "style": gouts["axes"]["style"],
        "age": [str(a) for a in json.loads(re.search(r"AGES = (\[[^\]]*\])", ts).group(1))],
    }
    if m:
        attendus["compagnon_catalogue"] = re.findall(r"^\s*(\w+):", m.group(1), re.M)
    nos = {i["id"] for i in L}
    ecarts = [f"vitrine-univers-{u}" for u in gouts["axes"]["univers"] if f"vitrine-univers-{u}" not in nos]
    for cat, ids in attendus.items():
        if cat == "compagnon_catalogue":
            ecarts += [f"compagnon-{x} (COMPAGNONS)" for x in ids if f"compagnon-{x}" not in nos]
            continue
        if not ids:
            ecarts.append(f"{cat} : aucun identifiant lu (format du catalogue changé ?)")
        ecarts += [f"{cat}-{x}" for x in ids if f"{cat}-{x}" not in nos]
    return ecarts


def ecrire_manifeste_web(L: list[dict], chemin: Path = MANIFESTE_WEB, ext: str = EXT_WEB) -> dict:
    """web/public/img/form/manifest.json : { "<id>": { "fichier", "alt", "ratio" } }, lu par <Illu id> du site."""
    web = {i["id"]: {"fichier": i["fichier_png"][:-4] + ext, "alt": i["alt"], "ratio": i["ratio"]} for i in L}
    # Les poses et les scènes de Léo réutilisent des images déjà livrées avec les lettres.
    if chemin.is_file():
        ancien = json.loads(chemin.read_text("utf-8"))
        web.update({k: v for k, v in ancien.items() if k not in web and v["fichier"].startswith("/lettres/")})
    chemin.parent.mkdir(parents=True, exist_ok=True)
    chemin.write_text(json.dumps(web, ensure_ascii=False, indent=2) + "\n", "utf-8")
    return web


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--zip", type=Path, default=ZIP_DEFAUT)
    ap.add_argument("--manifeste", type=Path, default=MANIFESTE_WEB)
    ap.add_argument("--ext", default=EXT_WEB, choices=[".webp", ".png"], help="extension annoncée dans le manifeste web")
    a = ap.parse_args()

    L = images()
    ids = [i["id"] for i in L]
    assert len(ids) == len(set(ids)), "identifiant en double"
    fichiers_png = [i["fichier_png"] for i in L]
    assert len(fichiers_png) == len(set(fichiers_png)), "nom de fichier en double"
    ecarts = verifier_ids(L)
    if ecarts:
        sys.exit("Identifiants du site sans image : " + ", ".join(ecarts))

    total = len(L)
    fichiers: dict[str, str] = {}
    for n, img in enumerate(L, start=1):
        fichiers[f"prompts/{img['groupe']}/{n:03d}_{img['fichier_png'][:-4]}.txt"] = entete(img, n, total) + prompt(img)

    par_groupe: dict[str, int] = {}
    for img in L:
        par_groupe[img["groupe"]] = par_groupe.get(img["groupe"], 0) + 1
    tableau = "\n".join(f"| `{g}` | {c} |" for g, c in par_groupe.items())

    fichiers["LISEZ-MOI.md"] = f"""# Images du formulaire d'inscription et de la vitrine Fabulettre ({total} images)

Toutes les images partagent le même style : BD européenne, contour encre épais, aplats de la palette Fabulettre
(orange #FF5F00, jaune #FCDB01, crème #FDF9B4, turquoise #18C8D0, encre #04070A, bleu parent #1E4FD8),
fond uni, **aucun texte dans l'image**. Chaque vignette doit rester lisible à 120 pixels.

## Ordre de génération (important : certaines images servent de référence aux suivantes)
1. **Le bolide** (`prompts/01_bolide/`, 6 images) : `bolide-1` d'abord, à refaire tant qu'il ne plaît pas, puis `bolide-2` à `bolide-6`
   en joignant à chaque fois `bolide-1.png` et l'étape précédente. Les 6 images doivent avoir la même vue et la même taille :
   elles défilent dans la barre de progression.
2. **Les portraits des héros** (`prompts/02_portraits/`, 5 images). Si vous avez déjà la planche `00_fiche_<héros>.png` de la démo, joignez-la.
3. **L'enfant-modèle** : `cheveux-courts` (`prompts/03_cheveux/`) est la première image de l'enfant-modèle. Elle est ensuite jointe
   à toutes les images où il apparaît (cheveux, signes, caractères, missions…), pour qu'il garde le même visage partout.
4. **Tout le reste**, dans l'ordre des dossiers (`04_signes` … `19_styles`). Les numéros `001_`, `002_`… donnent l'ordre exact.
5. **La vitrine** (`20_vitrine/`) : `vitrine-famille` d'abord (elle fixe la famille de Timéo, jointe ensuite aux autres), en
   joignant les portraits `heros-*.png` indiqués. Puis **les éléments de décor** (`21_deco/`), sur fond magenta uni à détourer.

| Dossier | Images |
|---|---|
{tableau}

## Pour chaque image (Gemini, modèle d'image « Nano Banana »)
1. **Nouvelle conversation** pour chaque image (sinon Gemini mélange les sujets).
2. **Joindre les images** listées en tête du fichier, dans l'ordre indiqué.
3. Copier-coller le prompt (tout ce qui suit la ligne `PROMPT`).
4. Vérifier : **aucun texte, chiffre ni logo** dans l'image, fond uni, sujet bien gros. Pour le bolide : petite roue turquoise à
   l'avant, étoile jaune, fanion à damier, coussin crème, siège vide. Sinon, régénérer.
5. **Enregistrer sous le nom exact** indiqué en tête (`Image à enregistrer sous`), en PNG (JPG accepté).

## Retour
Mettre toutes les images **à plat** dans un zip (sans sous-dossier) et nous l'envoyer. On peut livrer en plusieurs fois :
une image manquante est simplement remplacée par un dessin de repli sur le site. Les noms attendus sont dans `manifeste.json`.
Import : `python scripts/demo_import.py --zip <votre zip>`.
"""
    fichiers["manifeste.json"] = json.dumps({"total": total, "images": [
        {"ordre": n, "id": i["id"], "fichier": i["fichier_png"], "ratio": i["ratio"], "alt": i["alt"],
         "joindre": [f for f, _ in i["refs"]]} for n, i in enumerate(L, start=1)]}, ensure_ascii=False, indent=2)

    a.zip.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(a.zip, "w", zipfile.ZIP_DEFLATED) as z:
        for nom, contenu in fichiers.items():
            z.writestr(nom, contenu)

    web = ecrire_manifeste_web(L, a.manifeste, a.ext)

    print(f"{a.zip} : {total} images à générer, {len(fichiers)} fichiers")
    print(f"{a.manifeste} : {len(web)} entrées")
    for g, c in par_groupe.items():
        print(f"  {g:<16} {c}")


if __name__ == "__main__":
    main()
