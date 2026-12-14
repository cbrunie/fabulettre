# Fabulettre web : inscription et backoffice

Next.js 16 (App Router), React, TypeScript et Motion. Le site utilise les styles de `brand/tokens.css` et les fichiers de `public/`.

| Page | Pour qui | Ce qu'elle fait |
|---|---|---|
| `/exemples` | La famille | Six lettres à lire et à imprimer, dont les deux suites au choix de Léo. |
| `/inscription` | Le parent, avec l'enfant à côté | Crée le héros en 5 minutes au plus, déduit univers, style et ton, et produit la **ChapterRequest du chapitre 1** (`docs/CONTRATS.md`), téléchargeable et copiable. Tout reste dans le navigateur (localStorage). |
| `/backoffice` | Le gestionnaire | Les 10 histoires du brief et celles générées : statut et **ce qu'elle attend, de qui**, filtres par statut ou par acteur. |
| `/backoffice/generation/<id>` | Le gestionnaire | Agent actif, itération, courbe du score, remarques du Relecteur par agent, coût texte et images, cache. Se rafraîchit toutes les 2 s. |
| `/backoffice/relecture/<id>` | Le gestionnaire | Planches, cases, bulles et illustrations, score et remarques ; **Valider** ou **Renvoyer en génération** avec un commentaire : le statut change. |
| `/backoffice/couts` | Le gestionnaire | Durée, itérations, appels d'IA et euros, par chapitre et en cumul par histoire. |

## Lancer en local
```bash
cd web
npm install
npm run dev            # http://localhost:3000, rechargement à chaud
npm test               # tests de la déduction des goûts et de la fiche (node --test, sans dépendance)
npm run build && npm start   # version de production
```
Node 22.18 ou plus (les tests s'appuient sur l'exécution native du TypeScript).

## Livrer le site statique

Depuis `web/`, après `npm ci`, lancez les commandes suivantes.

```bash
npm test
npm run build:static
python3 -m http.server 3000 --bind 127.0.0.1 --directory out
```

Ouvrez [la démo](http://127.0.0.1:3000/), puis copiez le **contenu** de `web/out/` à la racine d’un hébergement HTTP qui sert les fichiers `index.html`. La CI fournit ce même dossier dans l’archive `fabulettre-static`. Les pages, les scripts, les polices, les lettres et les images sont inclus. Les chemins commencent à la racine du site, donc le double-clic sur un fichier HTML ne suffit pas.

Le suivi de génération affiche l’état enregistré au moment de l’export. La commande habituelle `npm run build && npm start` conserve le suivi en direct du pipeline local via `/api/etat/`.

## Vérifier la mise en page des lettres

Les bulles et les onomatopées sont placées dans les dessins. Sur téléphone, les cases se lisent de haut en bas et les panoramas gagnent en hauteur pour agrandir les répliques. À l’impression, chaque lettre de démonstration occupe quatre pages A4. Les textes restent sélectionnables.

Les fichiers [data/lettrage](data/lettrage) décrivent les six lettres case par case. Quand un dessin change, ajustez ses repères dans le fichier de la lettre concernée.

- Les entrées de `bulles` suivent l’ordre des répliques du chapitre. Les distances aux bords et la largeur maximale sont en pourcentage du cadre illustré. La taille est en pixels à la largeur de référence. La pointe part du côté indiqué par `queue`, avec un décalage facultatif en pourcentage de la bulle.
- `focus` donne la position horizontale et verticale du dessin dans le cadre. Chaque entrée de `zones` protège un visage ou un indice. Son centre est exprimé en pourcentage de la largeur puis de la hauteur du dessin original, son rayon en pourcentage de la largeur.
- `reference` et `format` correspondent à la largeur en pixels et au rapport largeur / hauteur du dessin cadré sur la planche A4. La première case peut aussi préciser les hauteurs relatives des `lignes` de la planche.

Après une modification du gabarit dans `src/layout/`, exécutez ces commandes depuis la racine du dépôt, avec les dépendances Python et web installées et Google Chrome disponible.

```bash
python scripts/demo_import.py --lettres
cd web
npm run test:lettres -- --pdf
```

La première commande régénère les six lettres HTML à partir des chapitres, du lettrage et des WebP publiés. La seconde vérifie le placement des textes, les zones protégées, les énigmes et le nombre de pages à l’impression, puis actualise les deux PDF de Léo. La commande `npm run test:lettres` lance les mêmes contrôles sans réécrire les PDF. Pour vérifier visuellement les cas les plus chargés, ouvrez la page 3 de Nina et la page 2 de Sacha.

## Ajouter des illustrations

Les originaux de `images/` et `images_v2/` sont suivis par Git LFS. Le site utilise directement les WebP de `web/public/` et se construit même si les originaux n’ont pas été téléchargés. Pour mettre à jour le lot v2, installez les [dépendances Python du projet](../README.md#lancer-en-local), puis lancez depuis la racine du dépôt les commandes suivantes.

```bash
git lfs pull --include="images_v2/*.png"
python scripts/demo_import.py --site images_v2
cd web
npm test
```

L’import associe les noms de fichiers au [manifeste](public/img/form/manifest.json) et aux chapitres de `data/demo/` nommés `<héros>-ch<numéro>`. Il garde les décors déjà détourés et les deux lettres de Léo avec leurs PDF. Il accepte aussi un dossier contenant uniquement les images modifiées. Versionnez ensemble les PNG concernés et les fichiers produits sous `web/public/`. Les archives ZIP et `web/out/` restent hors du dépôt.

La vignette « Son frère » reprend provisoirement le pictogramme du formulaire. L’import de `images_v2/proche-frere.png` remplacera le WebP au même emplacement.

## Brancher les sorties du pipeline
Le backoffice lit des JSON statiques. Après une génération :
```bash
python -m fabulettre generate --situation leo-ch4 --mock
python -m fabulettre generate --situation leo-ch4 --mock --choix 2
python scripts/export_web.py          # tous les dossiers de out/ ; ou : python scripts/export_web.py leo-ch4
```
`scripts/export_web.py` copie `chapter.json`, `iterations.json`, `etat.json`, `hero.json` et les illustrations retenues dans `web/public/generations/<id>/`, met à jour `web/public/generations/index.json`, et recopie `data/gouts.json` dans `web/data/` (le formulaire en a besoin, et Vercel ne voit que `web/`). Une génération est rattachée à une histoire du brief si elle a le même héros et le même chapitre ; sinon elle apparaît comme « nouvelle inscription ».

**Suivi en direct** : en local (`npm run dev` ou `npm start` lancés depuis `web/`), la page de suivi interroge `/api/etat/<id>`, qui lit `../out/<id>/etat.json` pendant que le pipeline tourne. En ligne, elle lit la copie exportée.

## Du formulaire au pipeline
1. Finir le parcours, puis « Créer la première lettre » et « Télécharger la fiche » (`<prenom>-ch1.json`).
2. Copier le fichier dans `data/situations/`.
3. `python -m fabulettre generate --situation <prenom>-ch1 --mock` (sans `--mock` avec les clés d'API).
4. `python scripts/export_web.py <prenom>-ch1`, puis le backoffice.

Vérifié avec Timéo : la fiche passe la validation pydantic (`ChapterRequest`) et la génération mock aboutit (score 87, 3 itérations).

La fiche contient, en plus du contrat Hero v1, un bloc `hero.preferences` (ton principal et secondaire, niveau de frisson, intérêts, grand rêve, compagnon, sujets à éviter, intensité, explication). Le pipeline l'ignore pour l'instant : à ajouter au contrat par le CTO (voir `team/memory/decisions.md`).

## Déployer sur Vercel
- Projet Vercel avec **Root Directory = `web`**, framework Next.js détecté, commandes par défaut (`npm install`, `npm run build`).
- Aucune variable d'environnement, aucun secret.
- Avant de déployer, exporter les générations voulues (`python scripts/export_web.py`) et versionner `web/public/generations/` et `web/data/`.
- `/api/etat/<id>` renvoie 404 en ligne (pas de dossier `out/`) : la page de suivi se rabat sur les fichiers exportés.

## Vérification et captures
```bash
npm run build && PORT=3000 npm start &
node scripts/captures.mjs http://localhost:3000
```
Le script (Playwright, Chromium préinstallé) parcourt le formulaire de bout en bout en 390 px et en 1440 px, la démo Timéo, puis le backoffice (validation et renvoi), et écrit les captures dans `docs/captures/`. Description de chaque écran et temps estimé : [`docs/parcours.md`](docs/parcours.md).

## Organisation du code
| Fichier | Rôle |
|---|---|
| `lib/gouts.ts` | Déduction univers, style, ton (fonction pure `deduireGouts`), règles de `data/gouts.json` |
| `lib/fiche.ts` | État du formulaire → Hero + ChapterRequest (`construireFiche`), exemple Timéo |
| `lib/catalogue.ts` | Choix proposés (niveaux, apparence, caractère, proches, sujets à éviter…) |
| `lib/backoffice.ts` | Statuts, « qui attend », agrégats de coûts |
| `lib/donnees.ts` | Lecture des JSON au build |
| `lib/useBackoffice.ts` | Décisions du gestionnaire, gardées dans le navigateur |
| `components/Pictos.tsx` | Pictos SVG maison : vignettes de style, portrait du héros, drapeau |
| `tests/*.test.ts` | Tests (`node --test`) |

## Ce qui reste à faire
- « Renvoyer en génération » n'appelle pas le pipeline : la décision et le commentaire restent dans le navigateur. Il faudrait une petite API qui écrit une ChapterRequest avec le commentaire et lance la génération.
- Ajouter `preferences` (ton, sujets à éviter, intensité, intérêts) au contrat Hero pour que les agents en tiennent compte.
- Une vraie persistance des statuts (fichier ou base) et un gestionnaire authentifié avant toute mise en production.
- La version papier du formulaire (lettre zéro avec QR code) décrite dans `docs/jury/dossier-jury.md`.
