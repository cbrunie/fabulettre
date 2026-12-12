# Script de la démo jury : 4 minutes chrono

> Propriétaire : growth-cfo. Version v0 (sprint 1). Slides : `docs/pitch/deck-plan.md` → presentation-designer.
> Tout ce qui est marqué `[à confirmer]` dépend du code pas encore écrit (noms de commandes, chiffres, backoffice).
> Les chiffres à l'écran (score, itérations, coût, durée) sont **lus dans les sorties du run**, jamais écrits à l'avance : on remplace chaque `[X]` par la valeur de `out/leo/ch4*/chapter.json` et `iterations.json` le jour J.
> Aucune donnée d'enfant réel : Léo est la fiche fictive du brief. La voix « enfant » est tenue par un membre de l'équipe.

## Les rôles

| Rôle | Qui | Ce qu'il fait |
|---|---|---|
| **N** (narrateur) | Fondateur 1 | Raconte, tient le chrono, répond au jury |
| **P** (pilote) | Fondateur 2 | Aux commandes du terminal et de l'écran, ne parle presque pas |
| **Voix parent** | N | Lit le récit (police Lexend) |
| **Voix enfant** | Fondateur 2 ou 3, voix de Léo | Lit les répliques du héros (police Andika) |

## Avant d'entrer en scène (T-10 min)

- [ ] Terminal ouvert dans le dépôt, police agrandie (≥ 20 pt), `.env` chargé, réseau testé.
- [ ] Deux onglets navigateur prêts : `out/leo/leo-ch4/lettre.html` **pré-générée** et `out/leo/leo-ch4-option2/lettre.html` **pré-générée** `[à confirmer : chemins de sortie, le contrat dit out/<histoire>/ch<n>/]`.
- [ ] Feuille de référence du héros Léo ouverte (`out/leo/fiche-heros.png` `[à confirmer]`).
- [ ] Backoffice lancé et ouvert sur la liste des histoires, si prêt `[à confirmer]`.
- [ ] Deck ouvert sur la slide 1, en mode présentateur.
- [ ] Une lettre **imprimée** de Léo en main (version économe en encre), pour la montrer physiquement.
- [ ] Plan B prêt (voir en bas) : dossier `demo/secours/` avec les sorties pré-générées, et commande `--mock` testée.

## Le déroulé minuté

| Temps | Qui | Ce qu'on dit | À l'écran | Commande / action |
|---|---|---|---|---|
| **0:00 – 0:20** | N | « Le soir, 19 h. Vous dites à votre fils de 6 ans : *va lire un peu*. Il soupire, il négocie, il finit sur la tablette. Et vous, vous êtes devenu le méchant de l'histoire. Nous, on a changé le méchant en héros. » *(Pas de statistique dans l'ouverture tant qu'on n'a pas de source nommée.)* | Slide 1 : l'enfant face au livre, l'écran qui brille à côté | — |
| **0:20 – 0:40** | N | « Voici Fabulettre : une vraie lettre, dans la boîte aux lettres, chaque semaine, pendant trois mois. L'enfant est le héros, il choisit la suite, et la lettre suivante s'adapte à son niveau. Aucun écran pour l'enfant. » *(montre la lettre imprimée)* « Aujourd'hui, Léo, 6 ans, CP. Chapitre 4. La couronne de la Reine Dupuis a disparu, le chat Moustache l'a mené à une trappe. Léo a choisi : **descendre par la trappe**. Et il a coché : **trop dur**. » | Slide 2 puis bascule terminal : fiche de Léo et situation `leo-ch4` affichées | P : `cat data/situations/leo-ch4.json` `[à confirmer]` |
| **0:40 – 1:00** | N | « On lance. Ce que vous voyez, ce sont nos agents : le Scénariste décide de ce qui arrive, le Rédacteur écrit à deux voix, l'Adaptateur simplifie parce que Léo a dit *trop dur*, le Dessinateur illustre à partir de la feuille de référence de Léo, l'Archiviste tient la mémoire de la saison. » | Terminal : l'agent actif s'affiche ligne par ligne | P : `python -m fabulettre generate --situation leo-ch4 --choix 1 --score-min 80 --iterations-max 3` `[à confirmer : nom exact de la CLI, product-engineer]` |
| **1:00 – 1:40** | N | « Et voilà la partie qui nous distingue : la génération ne s'arrête pas au premier jet. Le Relecteur note sur 100 avec une grille de 7 critères, l'envie de lire pèse le plus. Itération 1 : **[X1]**. Il explique pourquoi : *[remarque réelle du relecteur, ex. phrase trop longue pour un CP]*, et renvoie le travail **à l'agent concerné**, pas à tout le monde. Itération 2 : **[X2]**. Seuil atteint, on garde. À côté, le Gardien du héros vérifie que Léo a bien ses lunettes rondes rouges et sa dent en moins sur chaque image. » | Terminal ou slide 4 : tableau des itérations (n, score, agents relancés, coût) et courbe du score | Lecture de `out/leo/ch4/iterations.json` `[à confirmer]` |
| *Repli 1:40* | P | Si le run n'est pas fini à 1:40 : on ne l'attend pas. N dit « Le run continue, voici celui qu'on a lancé ce matin avec la même commande », P ouvre la sortie pré-générée. On revient au run live à 3:20 pour le coût. | — | Onglet `ch4-opt1` pré-généré |
| **1:40 – 2:30** | Voix parent puis voix enfant | Page 1, l'accroche en gros : **[accroche réelle]**. Le parent lit 2 à 3 phrases de récit. L'enfant lit **les répliques de Léo**, courtes, en grosse police. Puis une réplique de Tom si elle existe. *(Choisir à la répétition le passage de 30 s le plus vivant, avec le cliffhanger final.)* N conclut : « Le parent lit le récit, l'enfant lit son héros. On lit **ensemble**, le parent n'est plus le méchant. Et la lettre finit sur un suspense et deux choix pour la semaine prochaine. » | `lettre.html` en plein écran : accroche, puis le bloc lu, répliques de l'enfant surlignées (Andika, badge turquoise) | Défilement dans le navigateur |
| **2:30 – 3:00** | N | « Le choix change-t-il vraiment l'histoire ? Même situation, même Léo. À gauche, il descend par la trappe : **[1 phrase de résumé réel option 1]**. À droite, il prévient d'abord la Reine : **[1 phrase de résumé réel option 2]**. Deux chapitres différents, deux nouvelles paires de choix, et la mémoire de l'Archiviste n'enregistre pas les mêmes faits. » | Slide 5 : les deux lettres côte à côte, titres, première illustration et options de suite surlignées | P bascule entre onglets `ch4-opt1` et `ch4-opt2` |
| **3:00 – 3:20** | N | « Et Léo reste Léo. Sa feuille de référence, puis deux illustrations de deux chapitres différents : mêmes boucles brunes, mêmes lunettes rouges, même dent en moins, même style BD européenne. Le Gardien du héros a donné **[score ressemblance]** sur 10. » | Slide 6 : feuille de référence + 2 illustrations côte à côte, signes distinctifs entourés | — |
| **3:20 – 3:40** | N | « Combien ça coûte ? Ce chapitre, boucles comprises : **[X] €**, **[n] itérations**, **[a] appels d'IA**, **[d] secondes**. Coût mesuré dans nos logs, pas estimé. Sur une saison de 12 lettres, la génération coûte **[12 × coût moyen mesuré] €** ; le reste du prix sert à la relecture humaine, à l'impression et au timbre. » | Slide 7 : coût du chapitre (texte / images), extrapolation saison | Bas de la sortie du run live, ou `chapter.json` → `generation` |
| **3:40 – 3:55** | N + P | **Si backoffice prêt :** « Avant l'envoi, un humain relit toujours. Côté gestionnaire : l'histoire de Léo est *Lettre à relire*. Je valide… elle passe en *Lettre à envoyer*. » **Sinon :** « Avant l'envoi, un humain relit toujours : le chapitre sort en statut *prêt à relire*, ou *à arbitrer* avec ses remarques s'il n'a pas atteint le seuil. Jamais d'envoi automatique. » | Backoffice : liste des histoires, fiche Léo, bouton Valider, pastille de statut qui change `[à confirmer]` — sinon slide 8 | P clique Valider |
| **3:55 – 4:00** | N | « Une lettre que l'enfant attend, un parent qui redevient complice. Fabulettre. Merci. » | Slide 8 : lettre de Léo + « La suite au prochain courrier » | — |

## Ce qu'on coupe si on est en retard (dans cet ordre)

1. La réplique de Tom pendant la lecture (gagne 10 s).
2. L'explication des agents à 0:40 : la slide 3 parle seule (gagne 10 s).
3. Le backoffice : on dit la phrase « Sinon » (gagne 10 s).

On ne coupe **jamais** : les itérations et le score, la lecture à voix haute, les deux choix, le même héros dans deux images, le coût. Ce sont les attendus du brief.

## Plan B hors ligne

| Panne | Réaction | Ce qu'on montre |
|---|---|---|
| Réseau ou API en panne avant la démo | On lance la même commande avec `--mock` `[à confirmer]` pour montrer le déroulé de la boucle, puis on ouvre les sorties réelles pré-générées. On le dit : « Le réseau ne suit pas, voici le run réel de ce matin. » | `demo/secours/leo-leo-ch4/`, `demo/secours/leo-leo-ch4-option2/` : `chapter.json`, `iterations.json`, `ill-*.png`, `lettre.html` |
| Run live trop lent | Repli à 1:40 (voir le tableau), on garde le terminal ouvert et on revient au coût à 3:20 s'il a fini. | Sorties pré-générées |
| Run live qui finit en *à arbitrer* | On le montre comme une force : « Le seuil n'est pas atteint, le chapitre passe au gestionnaire avec son meilleur score et les remarques. Pas d'échec, un passage de relais. » | Statut `a_arbitrer` dans `chapter.json` |
| Image moche ou héros méconnaissable | On ne montre que les illustrations pré-validées pour la slide 6. | Slide 6 figée |
| Projecteur ou ordinateur en panne | Le deck PDF sur une clé USB et un 2e ordinateur, plus la lettre imprimée en main. | `docs/pitch/deck/*.pdf` `[à confirmer]` |

**Règle d'honnêteté** : toute sortie pré-générée est annoncée comme telle. Elle vient de la même commande sur le même commit, et ses logs sont dans le dépôt.

## Répétition (`/demo-prep`)

- Chronométrer deux répétitions complètes avec les vraies commandes.
- Noter ici la durée réelle du run live : `[À MESURER]` s. Si elle dépasse 60 s, lancer le run dès 0:20 (pendant la présentation de la lettre) plutôt qu'à 0:40.
- Choisir le passage lu à voix haute dans le chapitre réellement obtenu, et l'imprimer pour le lecteur.
