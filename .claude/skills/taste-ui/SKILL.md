---
name: taste-ui
description: Exigence de goût pour toutes les interfaces Fabulettre (formulaire d'inscription, backoffice, lettre BD, deck). Adapte le skill open source « taste-skill » (Leonxlnx, MIT) à notre produit — anti-« look généré par IA », micro-interactions, cartes, tokens, perf, textes. À charger avant de créer ou de retoucher une interface, et à repasser comme checklist avant de rendre.
---
# taste-ui : le goût Fabulettre

Source : https://github.com/Leonxlnx/taste-skill (commit 952435f, licence MIT, voir `LICENSE-taste-skill`). On reprend uniquement les **références** (`references/`). Les scripts, le hook « gate » et la recherche de photos ne sont **pas** importés : ils exécutent du code et appellent le réseau.

## Ordre de priorité
1. `brand/DA.md` et `brand/tokens.css` (notre DA) **l'emportent toujours**.
2. Le brief G2M (enfants de 6 à 12 ans, parents, aucune photo d'enfant réel).
3. Ce skill.

## Ce qu'on prend
| Référence | Pour quoi |
|---|---|
| `references/motion.md` | Micro-interactions : bouton qui s'enfonce au clic, carte qui se soulève de 2 px au survol, entrée unique à l'arrivée, durées et easing. Respecter `prefers-reduced-motion`. |
| `references/cards.md` | Cartes : hiérarchie, une seule action par carte, densité. Pour les choix du formulaire et les histoires du backoffice. |
| `references/system.md` | Système de tokens, un seul style de bouton principal, états focus visibles. |
| `references/layout-v4.md` | Bords gauche et droit égaux, rythme vertical, une idée par écran (= une question par écran dans le formulaire). |
| `references/copy.md`, `copy-tells.md`, `copy-voice.md` | Textes simples et concrets, sans tics d'IA (« boostez », « révolutionnez », listes à trois adjectifs) ; une voix propre (pour nous : complice, joyeuse, en français). |
| `references/icons.md` | Icônes : jamais de pictos génériques flous ; nos pictos SVG maison en trait noir épais (DA BD). |
| `references/backgrounds.md`, `moments.md` | Un ou deux « moments » marquants par page, pas plus (ex. : l'écran final « carte d'identité du héros »). |
| `references/perf.md` | Budget de performance : mobile le soir, connexion moyenne. |

## Ce qu'on adapte ou qu'on écarte
- « Real photographs » : **interdit chez nous** (pas de photo d'enfant réel). On le remplace par des illustrations BD (Gemini) et des pictos maison.
- « Shader effects, scenes » : réservés aux sites tech ; **on n'en met pas**.
- « One section per screen » : pour le formulaire, ça devient **une question par écran**. Pour le backoffice, c'est la densité qui prime (outil de travail).
- Le reste est en anglais et pensé pour des sites vitrines : en prendre l'esprit, pas la lettre.

## Checklist avant de rendre une interface
- [ ] Aucun « look dashboard générique » : la DA BD (contours noirs, cartes arrondies, damier, badges en étoile) se reconnaît au premier coup d'œil.
- [ ] Chaque action a un état survol, appui et focus ; les animations restent sous 300 ms et respectent `prefers-reduced-motion`.
- [ ] Un seul bouton principal par écran ; bords égaux ; texte de 16 px au moins sur mobile.
- [ ] Les textes relus avec `copy-tells.md` : aucun tic d'IA, des phrases qu'un parent pressé comprend en 2 secondes.
- [ ] Testé à 390 px et à 1440 px (captures Playwright), sans contenu vide ni débordement.
