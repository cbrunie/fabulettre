# Feuille de référence : le Bolide (mascotte du formulaire)

> **Statut : canonique, figée pour la saison 1.** Propriétaire : `creative-director`. Issue #23.
> Création 100 % originale de l'équipe. Inspirée seulement de l'**esprit** des voitures loufoques du template Canva (énergie, contour noir, couleurs franches) : **aucune marque, aucun logo, aucun flammé, aucun numéro de course, rien qui rappelle Hot Wheels, Mattel, Cars ou un jouet existant.**
> Le texte entre `<!-- canon:debut -->` et `<!-- canon:fin -->` est injecté **tel quel** (en anglais) dans les prompts `bolide-*`, `accueil-hero`, `relais-hero` et `fin-hero` par `scripts/form_prompts.py`.

## L'idée
Pendant que la famille remplit le formulaire, une caisse à savon bricolée se transforme, étape après étape, en bolide de héros. Chaque réponse « ajoute une pièce ». À l'écran de fin, le bolide est complet et **le siège est vide** : il attend son pilote, le héros de l'histoire. On ne dessine donc jamais de conducteur (le héros, c'est l'enfant, et on ne sait pas encore à quoi il ressemble).

| Champ | Valeur |
|---|---|
| Vue | Toujours la même : trois-quarts avant, le bolide roule vers la **gauche** de l'image, on voit son **flanc gauche** |
| Silhouette (ombre chinoise) | Grosses roues arrière, petite roue avant turquoise, fanion à damier sur une antenne tordue |
| Visage | **Aucun** : pas d'yeux sur le pare-brise, pas de bouche sur la calandre (évite toute ressemblance avec un film existant) |
| Fond | Blanc uni, petite ombre ovale au sol, pas de décor |

## Signes distinctifs (présents dans les 6 étapes, sans exception)
1. **La petite roue avant gauche dépareillée** : une roue de poussette turquoise (#18C8D0) à rayons blancs, nettement plus petite que les autres. Visible dans toutes les vues (c'est la roue avant la plus proche de nous).
2. **L'étoile jaune** (#FCDB01) à cinq branches, contour encre, peinte sur le flanc gauche, au centre. Peinte à la main à l'étape 1, nette ensuite, jamais remplacée par un chiffre ou un logo.
3. **Le fanion à damier** noir et blanc, triangulaire, au bout d'une antenne tordue en zigzag fixée à l'arrière gauche.
4. **Le coussin crème** (#FDF9B4) à pois turquoise sur le siège vide.

## Palette du bolide
| Élément | Couleur | Hex |
|---|---|---|
| Bois brut (étape 1, puis dessous et volant) | Pin clair | #E9C58A |
| Carrosserie peinte (à partir de l'étape 2) | Orange Fabulettre | #FF5F00 |
| Étoile, moyeux, klaxon | Jaune Fabulettre | #FCDB01 |
| Bande de course, coussin | Crème | #FDF9B4 |
| Roue de poussette, turbo, aileron, cape | Turquoise | #18C8D0 |
| Contours, pneus, damier | Encre | #04070A |
| Petites pièces métalliques | Gris piste | #B5B2AA |

## Les 6 étapes (chaque étape garde TOUTES les pièces des précédentes)
| Étape | Fichier | Ce qui s'ajoute |
|---|---|---|
| 1 | `bolide-1` | Caisse en planches de bois brut clouées, direction à la corde, 4 roues dépareillées (dont la petite turquoise), étoile peinte au pinceau, fanion, coussin. |
| 2 | `bolide-2` | Un vrai volant rond, deux phares en bocaux de confiture, première couche d'orange sur la moitié avant (l'arrière encore en bois). |
| 3 | `bolide-3` | Carrosserie entièrement orange, nez arrondi, bande de course crème sur le dessus, klaxon à poire jaune près du volant. |
| 4 | `bolide-4` | Turbo bricolé (une gourde turquoise) à l'arrière avec deux petits pots d'échappement qui crachent des nuages ronds crème ; grosses roues arrière à moyeux jaunes. |
| 5 | `bolide-5` | Aileron arrière turquoise, deux petites ailettes latérales, bande de damier le long du bas de caisse. |
| 6 | `bolide-6` | Petite cape turquoise nouée au dossier qui flotte au vent, médaille étoile dorée sur le nez, traits de vitesse et étincelles : le bolide de héros, complet et rigolo. Les quatre roues restent au sol, même pose qu'aux étapes 1 à 5. |

## Ce qu'il ne faut JAMAIS changer
- La vue (trois-quarts avant, vers la gauche) et l'échelle : le bolide occupe environ 80 % de la largeur à chaque étape, pour que les 6 images s'enchaînent dans la barre de progression.
- La petite roue turquoise avant gauche, l'étoile, le fanion à damier, le coussin.
- Pas de flammes peintes, pas de numéro, pas de lettres, pas de logo, pas de chrome rutilant, pas de visage.
- Pas de conducteur, pas de personnage dans le bolide. Dans les illustrations d'accueil et de relais, il est garé à côté des personnages, réduit à environ un tiers de la largeur, toujours dans la même vue et avec ses quatre signes.
- Pas de visage, pas de roues « vivantes », pas de silhouette de voiture de course réelle (F1, rallye, voiture de film) : c'est une caisse à savon de jardin.

<!-- canon:debut -->
MASCOT REFERENCE — THE BOLIDE (an original home-made racing kart, fixed for the whole season, never alter):
A small, chunky, toy-like soapbox racer for one child, low and long, the front lower than the back, with BIG rear wheels and SMALL front wheels. Always drawn in the SAME view: three-quarter front view, the kart pointing toward the LEFT of the image, so we see its LEFT side; it fills about 80% of the image width, with a small oval shadow on the ground.
DISTINCTIVE FEATURES (must be visible at every stage):
1. The FRONT-LEFT wheel (the front wheel closest to the viewer) is a mismatched little TURQUOISE pram wheel (#18C8D0) with white spokes, clearly SMALLER than the other wheels.
2. A big five-pointed YELLOW STAR (#FCDB01) with a thick black outline painted in the middle of the left side.
3. A triangular BLACK-AND-WHITE CHECKERED PENNANT on top of a bent zigzag antenna fixed at the rear left.
4. An EMPTY seat with a CREAM cushion (#FDF9B4) with turquoise polka dots. NO driver, no character in the kart.
NEVER: no face or eyes on the kart, no flames, no racing numbers, no letters, no logo, no brand, no shiny chrome. It must not look like any existing toy car brand or movie car: it is a hand-made, slightly wonky kart built by a family.
<!-- canon:fin -->

## Étapes (texte injecté en anglais, une ligne par étape)
<!-- etapes:debut -->
1: STAGE 1 OF 6, THE HOME-MADE SOAPBOX: a wooden crate of raw light pine planks (#E9C58A) nailed together (visible nail dots, one plank slightly crooked), steering with a simple rope tied to the front axle, four mismatched wheels (the small turquoise pram wheel at front left, plain black cart wheels elsewhere), the yellow star painted by hand with visible brush strokes, the checkered pennant on a bent stick, the cream cushion. Charming, wonky, clearly built in a garden shed.
2: STAGE 2 OF 6, THE WORKSHOP: same wooden kart as stage 1, plus a real round black steering wheel replacing the rope, two headlights made of glass jam jars at the front, and a first coat of bright orange paint (#FF5F00) on the FRONT HALF only (the rear half is still raw wood, the paint edge shows brush strokes). The yellow star stays fully visible, painted over the orange-and-wood border.
3: STAGE 3 OF 6, FRESH PAINT: same kart, now fully painted bright orange (#FF5F00) with a rounded nose, a cream racing stripe (#FDF9B4) along the top, the yellow star now crisp and neat, jam-jar headlights, round steering wheel, plus a yellow rubber bulb horn (#FCDB01) next to the steering wheel.
4: STAGE 4 OF 6, THE ENGINE: same orange kart as stage 3, plus a home-made turbo at the back made of a turquoise water bottle (#18C8D0) with two short grey exhaust pipes puffing round cream clouds, and bigger chunky black rear tyres with yellow hubcaps. The front-left wheel is STILL the small turquoise pram wheel.
5: STAGE 5 OF 6, THE WINGS: same kart as stage 4, plus a turquoise rear spoiler (a flat plank on two struts), two small turquoise side fins, and a black-and-white checkered band along the bottom edge of the body.
6: STAGE 6 OF 6, THE HERO RACER: same kart as stage 5, complete and joyful, plus a short turquoise cape tied to the seat back and flapping in the wind, a golden star medal on the nose, speed lines and little sparkles around it, all four wheels still on the ground in exactly the same pose and scale as stages 1 to 5 (the joy comes from the cape, the sparkles and the speed lines). Still no driver: the cream cushion waits for the hero.
<!-- etapes:fin -->
