# Parcours d'inscription : écrans, buts et temps

Personas (fictifs, `docs/jury/dossier-jury.md`) : **Claire**, 39 ans, sur mobile le soir, pressée ; **Jean-Pierre**, 68 ans, peu à l'aise avec le numérique (il offre une carte cadeau, le parent remplit) ; **Timéo**, 8 ans, CE2, répond à côté de sa mère. Le parent tient le téléphone : aucune interface n'est destinée à l'enfant seul.

Trois couleurs disent qui répond (v2, consigne des fondateurs) : **bleu** `#1E4FD8` pour le parent (texte blanc, 6,6:1 ; badge « Le parent répond » blanc à texte bleu, badge « Parent seul » encre), **orange** pour les questions posées à l'enfant (texte encre, 6,6:1, jamais blanc ; cartes jaunes inclinées), **crème** pour les écrans « ensemble » (prénom, proches, carte du héros ; badge blanc à pastille bleu et orange). Le turquoise ne sert plus pour le parent. Une sélection se voit sur tous les fonds : puce encre avec coche jaune, carte jaune (encre sur fond orange) avec coche, pastille de couleur bordée d'encre avec coche. Une question par écran, avance automatique après un choix simple, bouton Retour toujours visible, damier de progression, sauvegarde à chaque réponse.

Temps estimés pour un parent sur mobile avec son enfant (lecture de la question à voix haute et réponse de l'enfant comprises). Le parcours automatisé Playwright prend 16 s : le temps réel dépend surtout de la discussion avec l'enfant.

| # | Écran | Qui | But | Saisie | Temps |
|---|---|---|---|---|---|
| 0 | Accueil « Un héros va naître… » | Parent | Promesse, 5 minutes, ni compte ni e-mail, photo facultative ; encart « Vos données » et bouton « Effacer mes réponses » ; reprise dès qu'un prénom est saisi ; bouton discret « Remplir avec Timéo (exemple pour la démo) » | 1 tap | 10 s |
| 1 | Prénom du héros | Ensemble | Prénom, surnom ou nom inventé (seule saisie libre obligatoire) ; « Il / Elle » facultatif pour accorder le texte | clavier + 1 tap | 20 s |
| 2 | Âge | Parent | 6 à 12 ans ; la classe en découle | 1 tap, avance seule | 4 s |
| 3 | Niveau de lecture | Parent | Les 4 profils N1-N4 du dossier jury, celui de la classe est signalé ; la classe peut être corrigée ; conseil « en cas de doute, le plus simple » placé au-dessus des cartes | 1 tap, avance seule | 15 s |
| 4 | Cheveux (et peau) | Parent | Forme, couleur, peau facultative ; le portrait se dessine en direct | 2-3 taps | 15 s |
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
| 16 | Qui peut apparaître ? | Ensemble | Jusqu'à 3 proches en un tap (« Mamie » suffit), rôle, frère ou sœur qui lit aussi | 2-6 taps | 40 s |
| 17 | Ce que l'histoire doit éviter | Parent seul | **Intensité en premier** (préremplie d'après le monstre, à confirmer), puis sujets sensibles ; jamais montré comme une question à l'enfant | 0-3 taps | 20 s |
| 18 | Carte d'identité du héros | Ensemble | Portrait, univers, dessin et ton déduits avec le pourquoi, chacun modifiable d'un clic ; chaque ligne a un bouton qui ramène à son écran, puis revient à la carte ; case de consentement parental ; « Terminer la fiche du héros » | 2-3 taps | 35 s |
| 19 | Votre héros est prêt | Parent | « Pour recevoir la première lettre, contactez-nous » (mailto factice) ; bloc « Démo » : « Voir la première lettre s'écrire » ; bloc repliable « Pour la démo » : JSON, commandes avec et sans `--mock`, lien backoffice | 1 tap | 10 s |

**Total estimé : 296 s** (v2 : +5 s pour la case de consentement), **ancienne estimation 291 s, soit un peu moins de 5 minutes**, la limite du dossier jury. Un parent pressé qui passe les écrans facultatifs (peau, intérêts, proches, sujets à éviter) termine en 3 min 45 environ. La marge est faible : toute question ajoutée doit en remplacer une.

## Ce qui réduit la friction
- Aucun compte, aucun e-mail, aucune photo ; la seule saisie obligatoire est le prénom.
- Avance automatique (260 ms) après un choix simple ; « Passer » sur les écrans facultatifs.
- Valeurs par défaut : classe déduite de l'âge, niveau habituel signalé, intensité déduite du monstre, rôle des proches pré-rempli, nom du compagnon proposé.
- Sauvegarde à chaque réponse (localStorage) et reprise depuis l'accueil.
- Retour arrière ou correction depuis la carte : « Garder ce choix » sur les écrans qui avancent seuls ; rien n'est effacé sans confirmation.
- Clavier : chaque écran place le focus sur la question ; les touches 1 à 9 choisissent une carte ; les flèches changent le choix dans les groupes de puces et de pastilles (une seule tabulation par groupe) ; focus visible partout.
- Texte en `rem` : la taille de texte choisie dans le navigateur est respectée.
- Micro-interactions (v2) : écran qui entre avec un léger ressort, choix qui « pop », coche qui tourne en apparaissant, petite vibration au choix sur mobile ; tout est coupé avec `prefers-reduced-motion`.
- Mobile d'abord : cibles de 44 px au moins (rôles des proches, « × », cases, « Changer », liens), bouton principal collé en bas de l'écran avec 96 px réservés sous le contenu, texte de 16 px au moins.

## Captures (`docs/captures/`)
`mobile-form-00` à `21` et `desktop-form-00` à `21` : chaque étape du parcours, en 390 px et en 1440 px (`21-reprise` : l'accueil après rechargement) ; `desktop-form-22-timeo` : la démo Timéo. `desktop-bo-01` à `08` et `mobile-bo-01` à `08` : liste des histoires, filtre, suivi de génération, relecture, validation, renvoi avec commentaire, statuts changés, coûts.

`mobile-v2-01` à `09` (v2, retours du panel et du jury) : accueil avec reprise et « Vos données », écran parent en bleu, sélection visible et intensité en tête sur « éviter », écran enfant avec « Garder ce choix », carte du héros avec ses liens « Modifier », fin pour le parent, bloc « Pour la démo », panneau « Ce que la famille a demandé » en relecture, étiquette « simulé (mock) » des coûts. Les captures v1 (`mobile-form-*`, `desktop-*`) montrent l'ancienne version ; `node scripts/captures.mjs` les régénère, `--v2` ne refait que les captures v2.

## Emplacements prévus pour les composants partagés
- **Illustrations** (`form-kit`, `<Illu>`) : `IlluSlot` dans `app/inscription/Inscription.tsx` n'affiche rien tant que le composant n'est pas branché. Identifiants appelés : `univers-medieval`, `univers-espace`, `univers-vie_quotidienne` (q1 : dragons, fusées, aucun), `univers-<univers>` (carte), `cachette-<id>` (q2), `accessoire-<id>` (q4), `compagnon-<id>` (q5, plus `compagnon-personne`), `monstre-<id>` (q6), `caractere-<id>`, `accueil-hero`, `fin-hero`, `heros-<hero_id>` (portrait de la carte, repli : le portrait SVG). Aucun emoji n'est plus affiché.
- **Bolide** : `<span data-slot="bolide" data-etape-bolide>` sous la barre de progression (étape 1 à 6 calculée par `etapeBolide`).
- **Photo de référence** : `data-slot="photo-heros"` (écran cheveux) et `photo-proche-<k>` (chaque proche). Le consentement et « Vos données » la mentionnent déjà.
- **Génération en direct** : `data-slot="generation-live"` sur l'écran de fin, derrière « Voir la première lettre s'écrire » (aujourd'hui : lien vers le suivi de `timeo-ch1`).

## Reste à faire
- Brancher `<Illu>`, `<Bolide>`, `<PhotoReference>` et `<GenerationLive>` sur ces emplacements.
- Chronométrer deux inscriptions réelles (jury, correction n°8) : les temps ci-dessus restent des estimations.
- Écrans « enfant » adressés au parent (« Demandez à Timéo… », jury P1), images lisibles pour un CP (panel n°9), option ninja dès q1 (head-of-story).
- Parcours « J'offre » ; masquer « Remplir avec Timéo » hors démo.
- Les décisions du backoffice et la case « Aucun sujet à éviter » restent dans le navigateur du gestionnaire.
