# Parcours d'inscription : écrans, buts et temps

Personas (fictifs, `docs/jury/dossier-jury.md`) : **Claire**, 39 ans, sur mobile le soir, pressée ; **Jean-Pierre**, 68 ans, peu à l'aise avec le numérique (il offre une carte cadeau, le parent remplit) ; **Timéo**, 8 ans, CE2, répond à côté de sa mère. Le parent tient le téléphone : aucune interface n'est destinée à l'enfant seul.

Trois couleurs disent qui répond (v2, consigne des fondateurs) : **bleu** `#1E4FD8` pour le parent (texte blanc, 6,6:1 ; badge « Le parent répond » blanc à texte bleu, badge « Parent seul » encre), **orange** pour les questions posées à l'enfant (texte encre, 6,6:1, jamais blanc ; cartes jaunes inclinées), **crème** pour les écrans « ensemble » (prénom, proches, carte du héros ; badge blanc à pastille bleu et orange). Le turquoise ne sert plus pour le parent. Une sélection se voit sur tous les fonds : puce encre avec coche jaune, carte jaune (encre sur fond orange) avec coche, pastille de couleur bordée d'encre avec coche. Une question par écran, avance automatique après un choix simple, bouton Retour toujours visible, damier de progression, sauvegarde à chaque réponse.

Temps estimés pour un parent sur mobile avec son enfant (lecture de la question à voix haute et réponse de l'enfant comprises). Le parcours automatisé Playwright prend 16 s : le temps réel dépend surtout de la discussion avec l'enfant.

| # | Écran | Qui | But | Saisie | Temps |
|---|---|---|---|---|---|
| 0 | Accueil « Un héros va naître… » | Parent | Deux cases de la lettre de Léo et Léo lui-même en vitrine ; promesse, 5 minutes, ni compte ni e-mail, photo facultative ; encart « Vos données » et bouton « Effacer mes réponses » ; reprise dès qu'un prénom est saisi ; « Voir la carte de Timéo » seulement avec `/inscription?demo` | 1 tap | 10 s |
| 1 | Prénom du héros | Ensemble | Prénom, surnom ou nom inventé (seule saisie libre obligatoire) ; « Il / Elle » facultatif pour accorder le texte | clavier + 1 tap | 20 s |
| 2 | Âge | Parent | 6 à 12 ans ; la classe en découle | 1 tap, avance seule | 4 s |
| 3 | Niveau de lecture | Parent | Les 4 profils N1-N4 du dossier jury, celui de la classe est signalé ; la classe peut être corrigée ; conseil « en cas de doute, le plus simple » placé au-dessus des cartes | 1 tap, avance seule | 15 s |
| 4 | Cheveux (et peau) | Parent | Forme, couleur, peau facultative ; le portrait se dessine en direct ; photo de référence facultative (aperçu en mémoire seulement) | 2-3 taps | 15 s |
| 5 | Signes distinctifs | Parent | 1 ou 2 détails visibles sur chaque dessin | 1-2 taps, avance au 2e | 10 s |
| 6 | « À toi de jouer, Timéo ! » | Relais | Bascule vers l'enfant, consigne au parent | 1 tap | 5 s |
| 7 | Plutôt dragons ou fusées ? | Enfant | Univers (gouts q1) | 1 tap | 10 s |
| 8 | Ta cachette secrète | Enfant | Univers, mystère (q2) | 1 tap | 12 s |
| 9 | Ton héros est… (choisis 2) | Enfant | Caractère du QCM (remplace q3) : ton | 2 taps, avance au 2e | 15 s |
| 10 | Ton sac de voyage | Enfant | Univers (q4) | 1 tap | 10 s |
| 11 | Qui part à l'aventure avec toi ? | Enfant | Compagnon du QCM fusionné avec l'animal rêvé (q5) | 1 tap | 10 s |
| 12 | Un monstre sous ton lit | Enfant | Ton et niveau de frisson (q6) ; préremplit l'intensité **seulement si le parent ne l'a jamais choisie** | 1 tap | 10 s |
| 13 | Le dessin que tu préfères | Enfant | Style graphique (q7, compte triple), vignettes SVG | 1 tap | 10 s |
| 14 | Le grand rêve de ton héros | Enfant | Mission du QCM (remplace q8 et q9) | 1 tap | 10 s |
| 15 | En ce moment, tu adores… | Enfant | Intérêts (q10) : 3 au plus, texte libre facultatif | 0-3 taps | 15 s |
| 16 | Qui peut apparaître ? | Ensemble | Exemple de Léo (Mme Dupuis, Tom, Moustache) ; jusqu'à 3 proches en un tap (« Mamie » suffit), rôle, photo facultative, frère ou sœur qui lit aussi | 2-6 taps | 40 s |
| 17 | Ce que l'histoire doit éviter | Parent seul | **Intensité en premier** (préremplie d'après le monstre, à confirmer), puis sujets sensibles ; jamais montré comme une question à l'enfant | 0-3 taps | 20 s |
| 18 | Carte d'identité du héros | Ensemble | La carte arrive pièce par pièce ; portrait, univers, dessin et ton déduits avec le pourquoi, chacun modifiable d'un clic ; chaque ligne a un bouton qui ramène à son écran, puis revient à la carte ; case de consentement parental ; « Terminer la fiche du héros » | 2-3 taps | 35 s |
| 19 | Votre héros est prêt | Parent | « Pour recevoir la première lettre de Timéo, écrivez-nous » (mailto factice) ; « À quoi ressemble une lettre » : trois cases de Léo, « Voir la première lettre s'écrire » (génération en direct plein écran), « Télécharger la lettre » (vrai PDF, coche et « Lettre téléchargée »), « Lire la lettre ». Plus de JSON ni de commande ; « Télécharger la fiche » (JSON) seulement avec `?demo` | 1 tap | 10 s |

**Total estimé : 296 s** (v2 : +5 s pour la case de consentement), **ancienne estimation 291 s, soit un peu moins de 5 minutes**, la limite du dossier jury. Un parent pressé qui passe les écrans facultatifs (peau, intérêts, proches, sujets à éviter) termine en 3 min 45 environ. La marge est faible : toute question ajoutée doit en remplacer une.

## Ce qui réduit la friction
- Aucun compte, aucun e-mail, photo facultative ; la seule saisie obligatoire est le prénom.
- Avance automatique (260 ms) après un choix simple ; « Passer » sur les écrans facultatifs.
- Valeurs par défaut : classe déduite de l'âge, niveau habituel signalé, intensité déduite du monstre, rôle des proches pré-rempli, nom du compagnon proposé.
- Sauvegarde à chaque réponse (localStorage) et reprise depuis l'accueil.
- Retour arrière ou correction depuis la carte : « Garder ce choix » sur les écrans qui avancent seuls ; rien n'est effacé sans confirmation.
- Clavier : chaque écran place le focus sur la question ; les touches 1 à 9 choisissent une carte ; les flèches changent le choix dans les groupes de puces et de pastilles (une seule tabulation par groupe) ; focus visible partout.
- Texte en `rem` : la taille de texte choisie dans le navigateur est respectée.
- Micro-interactions : voir « Images et mouvement » ci-dessous ; petite vibration au choix sur mobile.
- Mobile d'abord : cibles de 44 px au moins (rôles des proches, « × », cases, « Changer », liens), bouton principal collé en bas de l'écran avec 96 px réservés sous le contenu, texte de 16 px au moins.

## Captures (`docs/captures/`)
`mobile-form-00` à `21` et `desktop-form-00` à `21` : chaque étape du parcours, en 390 px et en 1440 px (`21-reprise` : l'accueil après rechargement) ; `desktop-form-22-timeo` : la démo Timéo. `desktop-bo-01` à `08` et `mobile-bo-01` à `08` : liste des histoires, filtre, suivi de génération, relecture, validation, renvoi avec commentaire, statuts changés, coûts.

`mobile-v2-01` à `09` (v2, retours du panel et du jury) : accueil avec reprise et « Vos données », écran parent en bleu, sélection visible et intensité en tête sur « éviter », écran enfant avec « Garder ce choix », carte du héros avec ses liens « Modifier », fin pour le parent, bloc « Pour la démo », panneau « Ce que la famille a demandé » en relecture, étiquette « simulé (mock) » des coûts. Les captures v1 (`mobile-form-*`, `desktop-*`) montrent l'ancienne version ; `node scripts/captures.mjs` les régénère, `--v2` ne refait que les captures v2.

## Images et mouvement (v3, consigne des fondateurs)
- **Un dessin sur chaque choix.** Toute vignette passe par `<Illu id>` (`components/form-kit/Illu.tsx`), qui lit `public/img/form/manifest.json`. Une entrée peut pointer vers une image déjà publiée (chemin absolu) et en recadrer une pose : c'est le cas de `perso-leo`, `perso-leo-montre`, `perso-tom`, `perso-mme-dupuis`, `perso-moustache` (planches de `lettres/fiches/`) et de `scene-leo-1` à `10` (cases de la lettre de Léo). Si l'image manque, le repli est un dessin SVG à la DA (`form-kit/dessins.tsx`, une soixantaine de dessins), jamais un emoji ni une forme vide. Le portrait du héros reste l'avatar SVG de `Pictos.tsx`.
- **Le héros se construit.** Dès le prénom, un bandeau en haut montre son portrait et les vignettes de ses dernières réponses, qui arrivent avec un petit ressort.
- **Le bolide est la barre de progression** (`<Bolide>`, d'après `brand/bolide.md`) : il gagne une pièce à 6 moments du parcours (caisse en bois, volant et phares, peinture, turbo, aileron, cape) et saute avec des étincelles.
- **Filtre de fréquence (skill appllama-ux).** Le fréquent est bref et sans rebond : changement d'écran (glissement de 20 px, ressort amorti), choix (pression à 0,97), coche qui se dessine en 120 ms. La joie est réservée au rare : pièce du bolide, carte du héros pièce par pièce, résultat final, génération en direct, téléchargement. `MotionConfig reducedMotion="user"` coupe les déplacements sous `prefers-reduced-motion`.
- **Photo de référence** (`<PhotoReference>`) sur l'écran des cheveux et pour chaque proche : redimensionnée dans le navigateur, gardée en mémoire seulement (ni localStorage, ni fiche JSON), oubliée à la fermeture de la page.
- **Génération en direct** (`<GenerationLive>`) : plein écran avec Fermer et Échap ; rejoue `generations/timeo-ch1/iterations.json` en 22 s environ avec quatre étapes en mots simples, la jauge de qualité (68, 79, 87, seuil 80), une remarque de relecture en clair à chaque passage et les cases de la lettre de Léo, puis le tampon « Prête à relire ». « Passer » saute à la fin. Les images de `timeo-ch1` sont des images de test marquées, d'où les cases de Léo.

## Captures v3 (`/inscription`, 390 px)
Le parcours complet est rejoué par un script Playwright (accueil, chaque question, carte, fin, génération en direct à 6, 12 et 23 s, téléchargement du PDF vérifié). Aucun mot technique dans le texte visible (« mock », « pipeline », « agent », « IA », « JSON », « modèle »).

## Reste à faire
- Générer les images du manifeste qui manquent encore (toutes les entrées en `.webp` de `public/img/form/`) : en attendant, le repli dessiné s'affiche et le navigateur note un 404 par image.
- Le tableau du backoffice affiche encore un emoji par univers (`EMOJI_UNIVERS`) : le remplacer par `<Illu>`.
- Chronométrer deux inscriptions réelles (jury, correction n°8) : les temps ci-dessus restent des estimations.
- Écrans « enfant » adressés au parent (« Demandez à Timéo… », jury P1), images lisibles pour un CP (panel n°9), option ninja dès q1 (head-of-story).
- Parcours « J'offre ».
- Les décisions du backoffice et la case « Aucun sujet à éviter » restent dans le navigateur du gestionnaire.
