# Panel lecteurs : formulaire d'inscription `/inscription` (v1)

Date : 12/12/2026. Mission spéciale des fondateurs. On teste le formulaire, pas un chapitre.
Avis indépendant de la grille de `quality-lead`, qui n'a pas été lue.

## Méthode

- Build de production de `web/`, servi sur le port 3100, puis arrêté à la fin.
- Le script Playwright se trouve dans le scratchpad de session (`parcours.cjs`). Il fait 3 parcours et prend une capture à chaque écran. Sur chaque écran, il vérifie les cibles de moins de 44 px, les débordements, le contraste WCAG et la saisie conservée après un retour arrière ou un rechargement.
  - **Claire** : mobile 390 x 844, tactile.
  - **Jean-Pierre** : zoom 150 %, soit 960 x 600 px CSS à une échelle de 1,5. On a aussi testé `html { font-size: 150% }`.
  - **Clavier seul** : 1440 x 900.
- Les captures ont été relues à l'œil, écran par écran.

| Parcours | Taps ou clics | Frappes | Temps machine (hors captures) |
|---|---|---|---|
| Claire, parcours complet avec facultatifs, 2 rechargements, 1 retour | 43 (environ 38 sans les incidents) | 26 (5 en trop : prénom à retaper) | 20,5 s |
| Jean-Pierre, chemin le plus court (il passe tout ce qui est facultatif) | 22 | 3 | 11,3 s |
| Clavier seul | 0 | 98 | 15,0 s |

Au clavier, il faut 19 Tab pour atteindre « Passer » sur l'écran des cheveux, 10 sur passions, 12 sur proches, 13 sur « éviter » et 5 sur la carte.

Le temps machine ne dit rien du temps réel. Le temps humain est dominé par la lecture à voix haute et la discussion avec l'enfant (`parcours.md` l'estime à 291 s).

## Les voix

### Timéo, 8 ans, CE2 (écrans « enfant » 7 à 15)
- **Hésite** dès le premier écran enfant, « Plutôt dragons ou fusées ? ». Il aime les ninjas, et sa seule autre option est « Ni l'un ni l'autre : mes copains et ma maison ». Il dit « Y a pas ninja ? ». Le ninja n'arrive qu'à l'écran 8, avec « Le toit d'un temple, la nuit, sans faire de bruit ».
- **Mots durs** : « pont-levis », « frissonnant », « Prudent », « Rêveur », « Résoudre un mystère ». Les titres sont en CAPITALES italiques élargies, avec un contour : il les déchiffre mal, mais c'est le parent qui les lit.
- **Agacé** par « Ton héros est… (choisis 2) ». Après un seul choix, rien ne se passe et « Continuer » reste gris pâle : il ne comprend pas qu'il en faut un deuxième.
- **Rit** sur « Un perroquet qui parle trop », « Mon chat (ou celui des voisins !) », « Rigolo, je lui fais des chatouilles » et « gros BOUM ! ».
- **Moment waouh** : la carte d'identité. Son avatar a « une dent en moins », et on lit « Ninjas, parce que Timéo se cache la nuit sur le toit d'un temple ». En plus, il peut nommer son chien-robot « Bip ».
- **Risque d'abandon : 1/5.** Neuf questions passent vite, une par écran, avec une grosse carte à toucher.

### Lecteur CP, 6 ans (il ne lit presque pas : peut-il répondre avec les images seules ?)
- **Oui** pour q1 (🐉 🚀 🏡), q5 (compagnons), q7 (les trois vignettes dessinées sont parfaites) et passions.
- **Bloque** sur la cachette (q2) :
  - 🏯 « toit d'un temple » ressemble à 🏰 « château fort » ;
  - 🛖 « cabane au fond du jardin » ressemble à une case dans la jungle ;
  - 🌴 « cabane perchée au fond de la jungle » se lit « la plage ».
- **Bloque** sur le caractère : 🛡️ Prudent, ☁️ Rêveur, 💛 Gentil, ⚡ Rapide. Ce sont des idées abstraites : il choisit le dessin qu'il trouve joli, pas le sens.
- **Hésite** sur le monstre (q6) : 🔦 n'évoque pas « mystère », et 🙅 se lit « non ».
- **Hésite** sur le rêve : 🏰 « Devenir chevalier » reprend le château de q2, et 🤝 « Aider un ami » n'est pas clair.
- **Hésite** sur le sac (q4) : 🥷 pour « Un bandeau et des chaussons pour marcher sans bruit » marche, mais 👨‍🚀 pour « casque » montre un bonhomme.
- **Mots** : tous les libellés sont trop longs pour lui. Une option comme « Le toit d'un temple, la nuit, sans faire de bruit » fait 10 mots.
- **Moment waouh** : la page orange avec la grosse étoile « 9 » et son prénom en énorme (« À toi de jouer »).
- **Risque d'abandon : 2/5**, à condition que le parent lise. Les images seules suffisent pour environ 5 écrans sur 9.

### Claire, 39 ans, mobile le soir, pressée
- **Hésite**, sur l'écran des cheveux, devant « Peau (facultatif) » : les pastilles sont cachées sous le bouton collant « Passer ». Elle ne les voit pas sans faire défiler l'écran, et l'avatar s'affiche d'office en peau claire et cheveux bruns.
- **Hésite** sur l'écran niveau : il y a les classes en puces plus 4 cartes, et le conseil « Vous hésitez entre deux ? Prenez le plus simple » est placé **sous** les cartes. Elle le lit après avoir touché une carte, et l'écran a déjà avancé.
- **Hésite** sur l'écran « éviter » : la puce « Araignées » qu'elle vient de cocher ne change pas visuellement. La sélection est turquoise sur un fond turquoise, donc elle tape une deuxième fois et décoche.
- **Bloque** à la fin, sur « La fiche de Timéo est prête ». On lui propose de télécharger la fiche, « Copier le JSON », « Enregistrez le fichier dans `data/situations/timeo-ch1.json` », la commande « `python -m fabulettre generate --situation timeo-ch1 --mock` », le « backoffice » et « Télécharger le héros seul ». Elle se demande : « Et la lettre, elle arrive quand ? ».
- **Agacée** :
  - le prénom tapé est perdu si l'onglet se recharge sur l'écran 1 ;
  - « Modifier une réponse » la renvoie à l'écran 1, et sur les écrans à choix unique il n'y a pas de bouton « Continuer » : il faut retoucher chaque réponse ;
  - « Mamie » peut être ajoutée deux fois, et la puce ne montre pas qu'elle est déjà ajoutée.
- **Moment waouh** : le portrait qui se dessine en direct, puis la carte avec « Parce que Timéo… ».
- **Risque d'abandon : 2/5 pendant le parcours, 4/5 sur l'écran final.**

### Nadia, 44 ans, fils en CM1 suivi en orthophonie
- **Hésite** sur l'écran niveau. En CM1, la carte N3 porte « Le plus courant en CM1 », et choisir N2 lui donne l'impression d'avouer un retard. Rien ne dit comment le niveau sert ensuite : police plus grande, phrases plus courtes, progression.
- **Mots incompris** : « le gestionnaire le vérifiera », dans l'alerte de la fin. Qui est-ce ? Un humain ? Une IA ? Même question pour « au format du pipeline ».
- **Agacée** de ne trouver aucune case « dyslexie, besoin d'une police adaptée » et aucune mention du bilan ou de l'avis de niveau promis.
- **Moment waouh** : « Prenez le plus simple : la première lettre doit être une réussite ». C'est exactement ce qu'elle veut lire, mais trop bas sur l'écran.
- **Risque d'abandon : 3/5.** Elle cherche le « sérieux » et ne le trouve qu'en une phrase.

### Jean-Pierre, 68 ans, desktop, texte à 150 %
- **Sa préférence de taille de texte est ignorée** : avec `html { font-size: 150% }`, le texte d'accueil reste à 18 px, parce que toutes les tailles sont en `px`. Seul le zoom de page marche.
- **Hésite** dès l'accueil sur « Les réponses restent sur ce téléphone » : il est sur un ordinateur. Rien n'est prévu pour « J'offre », alors que le dossier jury prévoit une carte cadeau.
- **Risque de mauvais clic** : il peut cliquer sur « Remplir avec Timéo (exemple) » et arriver sur la carte d'un autre enfant, sans comprendre.
- **Au zoom 150 %**, le bouton « Passer » de l'écran cheveux est sous la ligne de flottaison (en y = 875 pour 600 de haut). Sur desktop, la barre n'est pas collante.
- **Bloque** à la fin, sur la commande Python, comme Claire.
- **Moment waouh** : la puce 👴 « Papi », puis « aide le héros ». Il se voit dans l'histoire.
- **Risque d'abandon : 4/5** s'il remplit seul. Le dossier dit qu'il ne doit pas remplir, mais le formulaire ne le lui dit pas.

## Tableau des frictions par écran

Gravité : 3 bloque ou abîme le résultat ; 2 fait hésiter ou perd du temps ; 1 est un détail.

| # | Écran | Friction constatée | Qui | Gravité |
|---|---|---|---|---|
| 0 | Accueil | Texte et bouton « Créer le héros » blancs sur orange #FF5F00 : 3,05:1, sous le seuil AA de 4,5:1 | Jean-Pierre, tous | 2 |
| 0 | Accueil | « Les réponses restent sur ce téléphone » alors qu'on est sur un ordinateur ; aucun parcours « J'offre » | Jean-Pierre | 2 |
| 0 | Accueil | « Remplir avec Timéo (exemple) » visible pour un vrai parent (cible de 220 x 39 px) | Jean-Pierre, Claire | 1 |
| 1 | Prénom | Rechargement sur cet écran : le prénom est sauvé, mais l'accueil n'affiche pas « Reprendre » (`s.i > 1`) et « Créer le héros » efface tout (`recommencer`) | Claire | 2 |
| 1 | Prénom | Le choix « Il / Elle » n'accorde pas les écrans suivants (« Ton héros est… Courageux, Curieux, Prudent ») | Claire (fille), lectrice | 1 |
| 2 | Âge | Pas de raccourci clavier (la touche « 3 » ne fait rien) | Clavier | 1 |
| 3 | Niveau | Le conseil « Vous hésitez… prenez le plus simple » est sous les cartes, lu après l'avance automatique | Claire, Nadia | 2 |
| 3 | Niveau | « Le plus courant en CM1 » culpabilise le parent d'un lecteur plus lent ; rien ne dit à quoi sert le niveau | Nadia | 2 |
| 4 | Cheveux | Les pastilles « Peau » sont masquées par la barre collante « Passer » à 390 x 844 (et la forme aussi à 320 x 568) | Claire | 2 |
| 4 | Cheveux | L'avatar par défaut a la peau claire et les cheveux bruns avant tout choix ; « Passer » garde ce visage | Claire | 1 |
| 4 | Cheveux | 19 Tab pour atteindre « Passer » : chaque puce est un arrêt de tabulation, sans flèches dans les groupes radio | Clavier | 2 |
| 5 | Signes | Emojis trompeurs : 🧶 bonnet, 🧥 manteau pour « sweat à capuche », ✨ « taches de rousseur », 😁 « une dent en moins » montre toutes les dents | Lecteur CP | 1 |
| 7 | Dragons ou fusées | Pas d'option ninja ou mystère : l'enfant qui aime autre chose doit choisir « mes copains et ma maison » | Timéo | 2 |
| 8 | Cachette | Images ambiguës : 🏯 et 🏰, deux cabanes (🌴 et 🛖) ; libellés de 6 à 10 mots | Lecteur CP | 2 |
| 9 | Caractère | Adjectifs abstraits pour un CP ; après le 1er choix, rien n'indique qu'il en faut un 2e (« Continuer » gris à 4,49:1) | Lecteur CP, Timéo | 2 |
| 7-15 | Tous les écrans enfant | Titres en CAPITALES italiques élargies, blancs avec contour : très difficiles à déchiffrer pour un CP ou un CE1 | Lecteur CP | 1 |
| 7-15 | Tous les écrans enfant | Après un retour arrière, aucun bouton « Continuer » : il faut retoucher la même carte | Claire | 2 |
| 12 | Monstre | **Retoucher une réponse (même identique) remet l'intensité choisie par le parent à la valeur déduite** (« Douce » devient « aventure », vérifié) | Claire, Nadia | 3 |
| 13 | Dessin | Le badge « 1, 2, 3 » est affiché mais les touches ne marchent pas (pas de composant `Cartes`), et il est en partie caché par la vignette | Clavier | 1 |
| 15 | Passions | Libellé « Autre chose ? … » blanc sur orange à 3,05:1 ; mention de confidentialité coupée par la barre collante | Claire | 1 |
| 16 | Proches | Boutons de rôle de 36 px, « × » de 40 px, case « lit aussi » de 22 px | Claire | 2 |
| 16 | Proches | Le même proche peut être ajouté deux fois (« Mamie, Mamie », vérifié) ; la puce n'indique pas qu'il est déjà ajouté | Claire, Jean-Pierre | 1 |
| 17 | Éviter | **La sélection est invisible : puce cochée turquoise sur fond turquoise** (contraste turquoise/blanc de 2,06:1 pour la bordure) | Claire, Nadia | 3 |
| 17 | Éviter | L'intensité préremplie (« Aventure ») est cachée sous « Voir sa carte de héros » : le parent ne voit pas ce qui a été choisi pour lui | Claire, Nadia | 2 |
| 17 | Éviter | La touche « 1 » choisit « Douce » même quand le focus est sur une puce de sujet | Clavier | 1 |
| 18 | Carte | Boutons « Changer » de 34 px ; libellés « UNIVERS / DESSIN / TON » orange foncé à 4,02:1 en 13 px | Claire, Jean-Pierre | 2 |
| 18 | Carte | « Modifier une réponse » renvoie à l'écran 1, pas à la ligne concernée | Claire | 2 |
| 18 | Carte | « le gestionnaire le vérifiera » : jargon | Nadia | 1 |
| 19 | Fiche prête | **Fin réservée aux développeurs** : JSON, `data/situations/…`, commande `python -m fabulettre … --mock`, « backoffice ». Aucune promesse parent (quand, où, quoi) | Claire, Jean-Pierre, Nadia | 3 |
| 19 | Fiche prête | Lien « backoffice » de 21 px de haut ; `summary` « Voir le JSON » de 26 px | Claire | 1 |
| Tous | Tous | Tailles de texte en `px` : la préférence de taille de texte du navigateur est ignorée | Jean-Pierre | 2 |
| Tous | Tous | Le compteur affiche « 4 / 17 », mais le lecteur d'écran annonce « Étape 4 sur 18 » | Lecteur d'écran | 1 |
| Tous | Tous | Le badge « Le parent répond » est turquoise, alors que turquoise signifie « parent seul » (`parcours.md`). Le dossier jury parle de bleu pour l'enfant, vert pour le parent, orange pour « ensemble » | Claire | 1 |

Rien ne déborde horizontalement, ni à 390 px ni à 320 px. L'avance automatique, le focus sur la question et la sauvegarde à chaque réponse fonctionnent. Après un rechargement à partir de l'écran 2, la reprise est correcte, y compris pour le texte libre des passions.

## Top 10 des corrections

1. **Écran 19 : donner une vraie fin au parent** (gravité 3). Dans `web/app/inscription/Inscription.tsx`, composant `Fin`, bloc `ins-resultat` (lignes 528 à 554) :
   - remplacer le bloc par un message pour le parent, par exemple « La première lettre de Timéo part samedi » ;
   - mettre le JSON, la commande Python et le lien backoffice derrière un mode démo (paramètre `?demo` ou backoffice).
2. **Ne plus écraser l'intensité choisie par le parent** (gravité 3, sécurité du contenu). Dans `Inscription.tsx`, ligne 239, `q6` réécrit `intensite` à chaque toucher. Il faut préremplir seulement si le parent n'a jamais touché l'écran « éviter » : ajouter un drapeau `intensite_choisie` dans `EtatFormulaire` (`web/lib/fiche.ts`).
3. **Rendre la sélection visible sur l'écran turquoise** (gravité 3). Dans `web/app/inscription/inscription.css`, lignes 82 et 121, ajouter une règle `.fond-turquoise .ins-puce[aria-pressed="true"]`, avec un fond jaune ou encre et une coche, sur le modèle de `.ins-carte::after`. Faire de même pour `.fond-turquoise .ins-carte[aria-checked="true"]`.
4. **Contraste blanc sur orange, 3,05:1** (gravité 2, partout). Dans `web/app/globals.css`, `--orange: #FF5F00` porte du texte blanc : boutons `.btn`, `.ins-accueil__texte`, badge « Ensemble », `.fond-orange .ins-label`, `.carte-id__sous`. Deux options :
   - passer ces textes en `--encre` (6,6:1) ;
   - ou utiliser un orange de bouton à #C2410C (5,2:1) en gardant #FF5F00 pour les fonds décoratifs.

   Les libellés `.deduit__nom` (#DB5200 à 4,02:1 en 13 px) doivent passer en encre.
5. **La barre collante ne doit plus cacher de contenu** (gravité 2). Dans `inscription.css`, `.ins-barre`, ajouter sous `.ins-pile` une marge basse égale à la hauteur de la barre (environ 96 px). Ce contenu est aujourd'hui caché :
   - les pastilles « Peau » (écran 4) ;
   - l'intensité préremplie (écran 17) ;
   - la mention de confidentialité (écran 15).

   Sur l'écran 17, il faut aussi afficher l'intensité **au-dessus** des sujets.
6. **Cibles tactiles de 44 px au moins** (gravité 2). Dans `inscription.css`, à corriger :

   | Élément | Taille actuelle |
   |---|---|
   | `.ins-segment` (ligne 200) | 36 px |
   | `.ins-retirer` (ligne 204) | 40 px |
   | `.deduit__changer` (ligne 231) | 34 px |
   | `.ins-case input` (ligne 203) | 22 px, rendre tout le `label` cliquable sur 44 px |
   | `.lien` (`globals.css`, ligne 67) | 39 à 42 px |
   | `summary` de `.ins-json` | 26 px |
   | lien « backoffice » | 21 px |

7. **Corriger « Modifier une réponse » et le retour arrière** (gravité 2). Dans `Inscription.tsx` :
   - les lignes de la carte (`Deduit`, la ligne compagnon, les signes) doivent appeler `aller(index de l'écran)` au lieu de `aller(1)` (ligne 525) ;
   - les écrans à choix unique (`QuestionEnfant`, âge, niveau, `q7`, mission) doivent afficher un bouton « Garder ce choix » quand une valeur existe déjà.
8. **Ne plus perdre le prénom au rechargement** (gravité 2). Dans `Inscription.tsx`, ligne 85, remplacer `s.i > 1` par `s.i >= 1 && s.etat.prenom`. `recommencer()` (ligne 123) ne doit pas effacer une sauvegarde non vide sans confirmation.
9. **Écrans enfant lisibles par un CP grâce aux images** (gravité 2). Dans `web/lib/catalogue.ts` :
   - `EMOJI_GOUTS` : distinguer `q2:toits` de `q2:chateau`, mettre une image de jardin pour `q2:cabane` ;
   - `SIGNES` : remplacer 🧶 par un bonnet et 🧥 par une capuche ;
   - `CARACTERES` : prendre des personnages en action plutôt que des symboles.

   Dans `inscription.css`, passer `.ins-q--enfant` en casse normale, sans `text-transform: uppercase`. Ajouter un repère « 1 / 2 choisis » sur l'écran caractère. Côté contenu (`data/gouts.json`, `head-of-story`), ajouter une option ninja ou mystère dès q1.
10. **Clavier et taille de texte** (gravité 2).
    - Passer les tailles de police de `inscription.css` et `globals.css` en `rem`, pour respecter le réglage de taille de texte (Jean-Pierre).
    - Brancher les touches 1 à 9 sur l'âge et sur `q7` (utiliser `Cartes`, ou un gestionnaire `keydown`).
    - Ajouter une tabulation itinérante, avec les flèches, dans les `radiogroup` de `Puces` et `Pastilles` : on passerait de 19 Tab à 3 sur l'écran cheveux.

À traiter ensuite (gravité 1) :
- empêcher les doublons dans `Proches.ajouter` ;
- corriger le compteur « 17 » face à « sur 18 » dans `Progression` ;
- cacher « Remplir avec Timéo » hors démo ;
- ajouter un chemin « J'offre » pour Jean-Pierre ;
- harmoniser le code couleur de `parcours.md` et celui du dossier jury.

## Synthèse (3 lignes)
Le cœur du parcours enfant marche : une question par écran, de grosses cartes, des vignettes de style excellentes, et une carte d'identité « waouh ».
Trois défauts abîment le résultat : la fin est réservée aux développeurs, l'intensité choisie par le parent est écrasée, et la sélection est invisible sur l'écran « éviter ».
Le contraste du blanc sur orange, la barre collante qui masque du contenu et les petites cibles gênent surtout Claire le soir et Jean-Pierre.
