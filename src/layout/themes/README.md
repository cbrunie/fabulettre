# Thèmes de lettre (styles de lettre BD)

Un thème habille la lettre selon l'univers du héros : couleurs d'accent, fond, cadre de page, ornement d'en-tête, forme des cartouches, décor de la page de choix et de l'énigme. Le **cadre commun Fabulettre** ne change pas : damier en bandeau, contours noirs épais, palette de `brand/DA.md`, polices (Archivo, Lexend, Andika, Archivo Black), tailles du niveau de lecture, repère « ★ prénom » des bulles de l'enfant.

**Ajouter un style de lettre = ajouter un dossier ici, sans toucher au code.**

## Choix du thème
`src/layout/rendu.py` lit `hero.univers`, le normalise (minuscules, sans accents, `_`) et prend :
1. le dossier qui porte ce nom (`espace` → `themes/espace/`) ;
2. sinon le dossier dont `theme.json` liste cet univers dans `"univers"` (alias : `moyen_age` → `medieval`) ;
3. sinon `aventure` (thème par défaut).

Pour forcer un thème : `python src/layout/rendu.py ... --theme ninja`.

## Contenu d'un dossier
| Fichier | Rôle |
|---|---|
| `theme.css` (obligatoire) | Règles préfixées par `.theme-<dossier>` (classe posée sur `<body>`). Chargé après `src/layout/bd.css`. |
| `theme.json` (facultatif) | `"nom"`, `"univers"` (alias), `"textes"` (libellés, voir plus bas). |
| `*.svg`, `*.png` | Éléments maison, référencés dans le CSS par `url("fichier.svg")`. `rendu.py` les **inline en data URI** : la lettre reste un seul fichier HTML. |
| autres `*.css` | Chargés après `theme.css` (ordre alphabétique), par exemple pour des variantes de gabarits. |

## Variables à définir (sur `.theme-<dossier>`)
| Variable | Usage | Défaut |
|---|---|---|
| `--accent` | titres de rubrique, ombres des options, « lettre » de la marque | orange |
| `--accent-2` | accroche, pastilles numérotées, éclats de la case-choc | jaune |
| `--accent-3` | badges étoile (n° de chapitre, énigme) | turquoise |
| `--titre-couleur` | prénom du héros sur la une | `--accent` |
| `--fond-page` | fond de page (rester très clair : économie d'encre) | blanc |
| `--fond-case-vide` | case dont l'image manque | crème |
| `--cartouche-fond` | fond des cartouches (couleur ou `url()`) | crème |
| `--onomatopee`, `--onomatopee-ombre` | remplissage et ombre portée des onomatopées | jaune / orange |
| `--damier-a`, `--damier-b` | couleurs du damier | encre / blanc |
| `--decor-entete` | ornement centré dans l'en-tête (`url()`, bandeau d'environ 10:1) | aucun |
| `--decor-choix` | vignette devant le titre de la page de choix (carré) | aucun |
| `--decor-enigme` | fond du cadre de l'énigme, étiré au cadre (`preserveAspectRatio="none"` conseillé) | aucun |
| `--fond-enigme` | couleur sous le décor de l'énigme | crème |
| `--motif` | motif discret de la légende de la une | aucun |

Le cadre de page se dessine dans `.theme-<dossier> .page::after` (filets, coins de viseur…), **dans les 9 mm de marge latérale** pour ne jamais toucher le texte. Un thème peut aussi surcharger `.cartouche`, `.cartouche--haut`, `.cartouche--bas`, `.enigme`, `.jeu-titre h2`, `.legende`, `.onomatopee`.

## Textes du thème (`theme.json` → `"textes"`)
`surtitre` (« Les aventures du chevalier »), `titre_choix`, `consigne_choix`, `mon_idee`, `titre_avis`, `titre_enigme` (texte du badge, 10 lettres au plus), `retour`, `legende_parent`, `legende_enfant`, `dessin`. Les clés absentes prennent les valeurs par défaut de `rendu.py` (`TEXTES_PAR_DEFAUT`).

## Ce qu'un thème ne doit pas faire
- Changer les tailles de police des bulles et des cartouches (elles viennent du niveau de lecture).
- Retirer le contour épais ou l'étiquette « ★ prénom » des bulles de l'enfant (repère en noir et blanc).
- Poser un aplat foncé sur une grande surface (impression domestique, économie d'encre).
- Utiliser une image tierce : SVG dessinés par l'équipe uniquement, listés dans `docs/CREDITS.md`.

## Thèmes livrés
| Dossier | Éléments maison |
|---|---|
| `medieval` | parchemin (énigme), blason (choix), frise de créneaux à bannières (en-tête), double filet d'enluminure |
| `espace` | barre HUD de cockpit (en-tête), écran de bord quadrillé (énigme), planète à anneau (choix), champ d'étoiles, coins de viseur |
| `ninja` | rouleau makimono (énigme), frise et motif seigaiha, emblème rond à vague (choix), liseré de cartouche |
| `aventure` | carte au trésor (énigme), boussole (choix), piste en pointillés jusqu'au X (en-tête), filets en tirets |
| `vie_quotidienne` | page de cahier à carreaux (énigme), cartouches lignés, morceaux de scotch, crayon (choix), gribouillis (en-tête) |

## Vérifier un thème
```bash
python src/layout/rendu.py --theme <dossier> --out /tmp/essai.html
node src/layout/capture.mjs /tmp/essai.html /tmp/essai.png [--nb]   # 3 pages A4, aucun débordement
```
