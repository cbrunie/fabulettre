# Parcours d'inscription : écrans, buts et temps

Personas (fictifs, `docs/jury/dossier-jury.md`) : **Claire**, 39 ans, sur mobile le soir, pressée ; **Jean-Pierre**, 68 ans, peu à l'aise avec le numérique (il offre une carte cadeau, le parent remplit) ; **Timéo**, 8 ans, CE2, répond à côté de sa mère. Le parent tient le téléphone : aucune interface n'est destinée à l'enfant seul.

Trois ambiances distinguent qui répond : **crème** pour le parent, **orange avec cartes jaunes inclinées** pour les questions posées à l'enfant, **turquoise** pour le rabat « parent seul ». Une question par écran, avance automatique après un choix simple, bouton Retour toujours visible, damier de progression, sauvegarde à chaque réponse.

Temps estimés pour un parent sur mobile avec son enfant (lecture de la question à voix haute et réponse de l'enfant comprises). Le parcours automatisé Playwright prend 16 s : le temps réel dépend surtout de la discussion avec l'enfant.

| # | Écran | Qui | But | Saisie | Temps |
|---|---|---|---|---|---|
| 0 | Accueil « Un héros va naître… » | Parent | Promesse, 5 minutes, ni compte ni e-mail ni photo ; reprise si un parcours est en cours ; bouton discret « Remplir avec Timéo (exemple) » | 1 tap | 10 s |
| 1 | Prénom du héros | Ensemble | Prénom, surnom ou nom inventé (seule saisie libre obligatoire) ; « Il / Elle » facultatif pour accorder le texte | clavier + 1 tap | 20 s |
| 2 | Âge | Parent | 6 à 12 ans ; la classe en découle | 1 tap, avance seule | 4 s |
| 3 | Niveau de lecture | Parent | Les 4 profils N1-N4 du dossier jury, celui de la classe est signalé ; la classe peut être corrigée ; conseil « en cas de doute, le plus simple » | 1 tap, avance seule | 15 s |
| 4 | Cheveux (et peau) | Parent | Forme, couleur, peau facultative ; le portrait se dessine en direct | 2-3 taps | 15 s |
| 5 | Signes distinctifs | Parent | 1 ou 2 détails visibles sur chaque dessin | 1-2 taps, avance au 2e | 10 s |
| 6 | « À toi de jouer, Timéo ! » | Relais | Bascule vers l'enfant, consigne au parent | 1 tap | 5 s |
| 7 | Plutôt dragons ou fusées ? | Enfant | Univers (gouts q1) | 1 tap | 10 s |
| 8 | Ta cachette secrète | Enfant | Univers, mystère (q2) | 1 tap | 12 s |
| 9 | Ton héros est… (choisis 2) | Enfant | Caractère du QCM (remplace q3) : ton | 2 taps, avance au 2e | 15 s |
| 10 | Ton sac de voyage | Enfant | Univers (q4) | 1 tap | 10 s |
| 11 | Qui part à l'aventure avec toi ? | Enfant | Compagnon du QCM fusionné avec l'animal rêvé (q5) | 1 tap | 10 s |
| 12 | Un monstre sous ton lit | Enfant | Ton et niveau de frisson (q6) ; préremplit l'intensité | 1 tap | 10 s |
| 13 | Le dessin que tu préfères | Enfant | Style graphique (q7, compte triple), vignettes SVG | 1 tap | 10 s |
| 14 | Le grand rêve de ton héros | Enfant | Mission du QCM (remplace q8 et q9) | 1 tap | 10 s |
| 15 | En ce moment, tu adores… | Enfant | Intérêts (q10) : 3 au plus, texte libre facultatif | 0-3 taps | 15 s |
| 16 | Qui peut apparaître ? | Ensemble | Jusqu'à 3 proches en un tap (« Mamie » suffit), rôle, frère ou sœur qui lit aussi | 2-6 taps | 40 s |
| 17 | Ce que l'histoire doit éviter | Parent seul | Sujets sensibles et intensité (rabat du QCM, jamais montré comme une question à l'enfant) | 0-3 taps | 20 s |
| 18 | Carte d'identité du héros | Ensemble | Portrait, univers, dessin et ton déduits avec le pourquoi, chacun modifiable d'un clic ; nom du compagnon ; « Créer la première lettre » | 1-2 taps | 30 s |
| 19 | La fiche est prête | Parent | Télécharger ou copier la ChapterRequest, commande à lancer | 1 tap | 10 s |

**Total estimé : 291 s, soit un peu moins de 5 minutes**, la limite du dossier jury. Un parent pressé qui passe les écrans facultatifs (peau, intérêts, proches, sujets à éviter) termine en 3 min 45 environ. La marge est faible : toute question ajoutée doit en remplacer une.

## Ce qui réduit la friction
- Aucun compte, aucun e-mail, aucune photo ; la seule saisie obligatoire est le prénom.
- Avance automatique (260 ms) après un choix simple ; « Passer » sur les écrans facultatifs.
- Valeurs par défaut : classe déduite de l'âge, niveau habituel signalé, intensité déduite du monstre, rôle des proches pré-rempli, nom du compagnon proposé.
- Sauvegarde à chaque réponse (localStorage) et reprise depuis l'accueil.
- Clavier : chaque écran place le focus sur la question ; les touches 1 à 9 choisissent une carte ; focus visible partout.
- Mobile d'abord : cibles de 44 px au moins, bouton principal collé en bas de l'écran, texte de 16 px au moins.

## Captures (`docs/captures/`)
`mobile-form-00` à `21` et `desktop-form-00` à `21` : chaque étape du parcours, en 390 px et en 1440 px (`21-reprise` : l'accueil après rechargement) ; `desktop-form-22-timeo` : la démo Timéo. `desktop-bo-01` à `08` et `mobile-bo-01` à `08` : liste des histoires, filtre, suivi de génération, relecture, validation, renvoi avec commentaire, statuts changés, coûts.
