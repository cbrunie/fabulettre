# Fabulettre — startup en phase de levée (Hackathon Hypersphere, 12/12/2026)

> Nom de code provisoire, à valider par les fondateurs humains.
> Brief complet : `docs/BRIEF.md` (défi G2M Solutions). À relire avant toute décision produit.

## Mission
Un feuilleton illustré, une lettre par semaine pendant 3 mois, dont l'enfant (6-12 ans, lecteur réticent) est le héros.
Au cœur : un **workflow d'agents IA** qui écrit et dessine le chapitre suivant à partir du choix de l'enfant, puis boucle sous l'œil d'un relecteur jusqu'à un score minimum.

## Ce qui gagne (ordre du jury, à ne jamais perdre de vue)
1. Envie de lire  2. Cohérence de l'histoire  3. Cohérence des visuels  4. Justesse du niveau
5. Pertinence du score  6. Coût  7. Réutilisabilité. Bonus : backoffice, modèle économique.

## Organisation : le CEO orchestre
Le **CEO** est l'agent principal (la session Claude avec qui les fondateurs parlent). Il :
- tient le cap (deadline démo **16h**), découpe le travail en tâches et les délègue aux agents de l'équipe (`.claude/agents/`) ;
- lance les agents **en parallèle** quand les tâches sont indépendantes, et arbitre les conflits ;
- ne code lui-même que les petites choses ; tout le reste passe par le bon rôle ;
- consigne chaque décision dans `team/memory/decisions.md` et l'état du sprint dans `team/memory/standup.md` ;
- remonte aux fondateurs humains uniquement les choix qui leur reviennent (DA, clés d'API, pitch, coupes de périmètre).

### L'équipe
| Agent | Rôle | Possède |
|---|---|---|
| `cto` | Architecture, pipeline d'agents, boucle de score, coûts | `src/pipeline/`, `src/agents/` |
| `head-of-story` | Prompts Scénariste / Rédacteur / Adaptateur de niveau, qualité narrative | `src/prompts/story/`, `data/` |
| `creative-director` | DA, cohérence du héros, prompts du Dessinateur, mise en page A4 | `brand/`, `src/prompts/art/`, `src/layout/` |
| `quality-lead` | Grille de score, Relecteur, évaluations, sécurité contenu 6-12 ans | `src/prompts/review/`, `evals/` |
| `product-engineer` | Backoffice (bonus), CLI de démo, README | `src/backoffice/`, `README.md` |
| `growth-cfo` | Modèle économique, coût par saison, récit du pitch, script de démo de 4 min, réponses au jury | `docs/pitch/*.md`, `docs/business.md` |
| `presentation-designer` | Decks PowerPoint (démo jury, investisseurs), slides de résultats | `docs/pitch/deck/` |
| `panel-lecteurs` | Enfants lecteurs simulés (CP, CE1, CM1) et parent : avis indépendant de la grille de score | `evals/panel/` |

### Mémoire de l'équipe
- `team/memory/decisions.md` : journal des décisions (ADR courts). **Toujours le lire avant de proposer un changement d'architecture.**
- `team/memory/standup.md` : état courant, qui fait quoi, ce qui bloque.
- `team/memory/<agent>.md` : carnet propre à chaque agent (apprentissages, prompts qui marchent, pièges).
Chaque agent relit son carnet en début de tâche et y ajoute ses apprentissages en fin de tâche.

### Skills de l'équipe (`.claude/skills/`)
`/standup` point d'équipe · `/sprint` planifier et lancer un sprint · `/brand-check` conformité DA ·
`/story-review` relecture enfant d'un chapitre · `/demo-prep` répétition de la démo · `/mock-jury` simulation du jury · `/ship` commit et push propres.

## Règles non négociables (issues du brief)
- **Aucune donnée d'enfant réel.** Seulement les fiches fictives du brief ou des personnages inventés.
- Contenu en **français**, adapté aux 6-12 ans, lisible une fois imprimé sur une imprimante domestique.
- **Aucune clé d'API ni secret dans le dépôt.** Les clés passent par les variables d'environnement (`.env` ignoré par git, `.env.example` versionné).
- Lister chaque modèle d'IA, bibliothèque, police et image utilisés, avec sa licence, dans `docs/CREDITS.md`.
- Code sous licence MIT.
- Une génération n'échoue pas : elle boucle jusqu'au score minimum, sinon elle passe au gestionnaire avec le meilleur score.

## GitHub : c'est là qu'on avance
- **Un chantier = une issue** (modèle « Chantier »), avec un label `agent:*`, une priorité (`P0-coeur` > `P1-demo` > `P2-bonus`) et un jalon (S1 à S5, calés sur `docs/ROADMAP.md`). Ce qui attend les humains porte le label `décision-fondateurs` ; ce qui est bloqué, le label `bloqué`.
- Le CEO crée et met à jour les issues ; chaque brief d'agent cite son numéro d'issue.
- **`master` est toujours démontrable.** On y intègre par PR (modèle `.github/pull_request_template.md`, avec `Closes #n`), seulement une fois la CI au vert : pipeline en mode mock, pytest et recherche de secrets.
- Branche de travail de la session : `claude/magical-newton-ff757t`.

## Conventions
- Commits petits et fréquents, en français, au présent.
- Faire simple et livrer vite : une partie 1 solide vaut mieux qu'un backoffice bancal.
