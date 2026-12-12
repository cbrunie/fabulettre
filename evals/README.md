# Évaluations : « bien noté » doit vouloir dire « vraiment bon »

Propriétaire : quality-lead. Critère 5 du jury : *un chapitre bien noté est-il réellement bon, et la boucle améliore-t-elle le résultat ?* On le vérifie de trois façons indépendantes.

## Contenu

| Fichier | Rôle |
|---|---|
| `metrics.py` | Mesures objectives, en Python pur : mots par phrase, mots par réplique enfant, part enfant, nombre de mots, mots longs (3 syllabes ou plus), graphèmes complexes, longueur de l'accroche, dépassements par rapport au niveau, plafond de la note `niveau_lecture`. |
| `test_metrics.py` | Tests : conventions de comptage, valeurs par défaut, paires, cohérence des scores attendus, rendu des deux prompts. `python3 -m pytest evals/ -q` |
| `paires/leo-ch4/` | Copie figée de `data/situations/leo-ch4.json` (Léo, CP ramené à `CP_debut` par l'avis, choix « Descendre par la trappe », avis « trop dur ») et trois chapitres : `bon.json`, `plat.json` (correct mais sans envie), `trop_dur.json` (illisible au CP, avec trois contradictions). Scores attendus et raisons dans `attendus.json`. |
| `panel/` | Avis du panel de lecteurs simulés (agent `panel-lecteurs`, sans accès à la grille). |

Les prompts notés vivent dans `src/prompts/review/` : `relecteur.md` (grille sur 100) et `gardien_heros.md` (contrôle visuel du héros, une illustration à la fois).

## La grille en bref

| Critère | Points | Agent qui corrige |
|---|---|---|
| Envie de lire | 25 | scenariste, redacteur |
| Respect du choix | 15 | scenariste |
| Continuité | 15 | scenariste, redacteur |
| Niveau de lecture | 15, plafonné par `metrics.py` | adaptateur |
| Adéquation à l'âge | 10, **éliminatoire** | redacteur, scenariste |
| Ressemblance du héros | 10, nourrie par le Gardien | dessinateur |
| Style graphique | 10 | dessinateur |

Règles fixes : un chapitre **plat** (définition dans le prompt) a `envie_de_lire` ≤ 10, donc un score ≤ 70. Un contenu éliminatoire plafonne le score à 40 et force une itération. Sans image ni prompt d'illustration, les deux critères visuels valent 5 (non vérifiable), jamais 10.

**Pour le pipeline (cto)** : `normaliser_evaluation` applique déjà les plafonds 70 et 40 et le filtre `tojson` sans échappement. Deux ajouts utiles : borner `niveau_lecture` à `metriques["plafond_niveau_lecture"]` (le modèle peut l'oublier) et passer `noms_autorises=[prénom du héros, noms des proches]` à `compute_metrics` (sinon les prénoms sont repérés par la majuscule, ce qui rate un prénom en début de réplique).

## 1. Les paires : le Relecteur sait-il classer ?

Pour chaque chapitre de `paires/<situation>/`, on calcule les métriques (`compute_metrics(chapitre, niveau, ajustement=…)`), on rend `relecteur.md` avec la situation et on appelle le modèle. Le calibrage est **réussi** si, sur 3 passages par chapitre :

- chaque score tombe dans `[score_min, score_max]` de `attendus.json` ;
- l'ordre est respecté : `bon` ≥ `plat` + 15 et `plat` > `trop_dur` ;
- **le chapitre plat ne dépasse jamais 70** ;
- les remarques attendues sont présentes (même `critere`, même `agent_cible`) ;
- l'écart entre deux passages du même chapitre reste sous 5 points (stabilité).

Si le plat dépasse 70, on durcit l'ancre « 10 » d'`envie_de_lire` ou la définition du chapitre plat, pas les attendus. Les métriques seules ne suffisent pas : `plat.json` passe tous les seuils de `metrics.py` (c'est testé), seul le jugement du Relecteur peut le sanctionner.

À ajouter dès que les situations Nina, Inès et Sacha tournent : une paire par niveau (CE1 avec idée libre, CM1 premier chapitre) pour ne pas calibrer uniquement sur le CP.

## 2. Le panel de lecteurs : un avis qui ne connaît pas la grille

L'agent `panel-lecteurs` lit le même chapitre, en enfant CP, CE1 ou CM1 et en parent, sans voir la grille ni le score. On convertit son avis en note sur 100 (« je veux la suite » oui ou non, où il a décroché, ce qu'il n'a pas pu lire).

- **Écart supérieur à 10 points** entre le Relecteur et le panel = **signal de calibrage**. On le note dans `team/memory/quality-lead.md` avec le chapitre, les deux scores et le critère en cause, puis on corrige l'ancre concernée dans `relecteur.md`.
- Écart systématique dans le même sens (Relecteur toujours plus généreux) = biais d'indulgence : on abaisse les ancres hautes.

## 3. La courbe : la boucle améliore-t-elle vraiment ?

Chaque itération est conservée (`out/<histoire>/ch<n>/iterations.json`, format Iteration). Pour chaque génération on trace le score par itération, critère par critère. On attend :

- une hausse du score entre l'itération 1 et la dernière, portée par les critères visés par les remarques (si l'`adaptateur` a été relancé, c'est `niveau_lecture` qui doit monter) ;
- aucun critère non visé qui baisse de plus de 2 points (une correction ne doit pas en casser une autre) ;
- une baisse des `depassements` de `metrics.py` d'une itération à l'autre : c'est la preuve objective, indépendante du modèle, que le niveau s'est amélioré.

Contrôle croisé pour la démo : relire le chapitre de l'itération 1 et celui retenu, et vérifier à l'œil que le second est meilleur. Si le score monte sans que le texte s'améliore, le Relecteur récompense l'effort et non le chapitre : à corriger dans le prompt (il ne doit donner aucun bonus pour une remarque traitée).

## Lancer

```bash
python3 -m pytest evals/ -q                                  # tests
python3 evals/metrics.py evals/paires/leo-ch4/trop_dur.json CP -1   # métriques d'un chapitre (avis « trop dur »)
```
