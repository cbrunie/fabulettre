# Fabulettre web : inscription et backoffice

Next.js 16 (App Router) + TypeScript, sans base de données ni lib UI : CSS maison avec les tokens de `brand/tokens.css`. Trois dépendances d'exécution (`next`, `react`, `react-dom`).

| Page | Pour qui | Ce qu'elle fait |
|---|---|---|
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
