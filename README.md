# Fabulettre — la lettre dont l'enfant est le héros

Prototype réalisé pour le défi **G2M Solutions** du Hackathon Hypersphere « AI Agents for Good » (12/12/2026). Brief : [`docs/BRIEF.md`](docs/BRIEF.md).

Un feuilleton illustré, une lettre papier par semaine, pour les enfants de 6 à 12 ans qui n'aiment pas lire. Des agents IA écrivent et dessinent le chapitre suivant à partir du choix de l'enfant, et un relecteur les fait recommencer jusqu'à atteindre un score minimum.

## Lancer
```bash
pip install -r requirements.txt   # ou : pip install -e .
cp .env.example .env              # ANTHROPIC_API_KEY, GEMINI_API_KEY (jamais commités)
python -m fabulettre generate --situation leo-ch4 --mock      # sans réseau
python -m fabulettre generate --situation leo-ch4             # avec les API
```
Sorties : `out/<situation>/` (chapitre, itérations, illustrations, lettre).

## Le workflow
Scénariste → Rédacteur → Adaptateur de niveau → Dessinateur → Gardien du héros et Relecteur → boucle jusqu'au score minimum → Archiviste (mémoire de continuité). Formats : [`docs/CONTRATS.md`](docs/CONTRATS.md).

## Organisation
Le projet est développé par une équipe d'agents Claude Code orchestrée par un agent CEO : voir [`CLAUDE.md`](CLAUDE.md), [`.claude/agents/`](.claude/agents/) et [`team/memory/`](team/memory/).

| Où | Quoi |
|---|---|
| [Issues](../../issues) | Un chantier = une issue, labellisée `agent:*` et `P0`/`P1`/`P2` |
| [Milestones](../../milestones) | S1 Fondations → S2 Pipeline réel → S3 Qualité → S4 Bonus → S5 Démo 16h |
| `master` | Toujours démontrable. On n'y fusionne que par PR, avec la CI au vert |
| `docs/ROADMAP.md` | Le planning de la journée |

## Ce qui reste à faire
Voir les [issues ouvertes](../../issues).

## Crédits et licences
[`docs/CREDITS.md`](docs/CREDITS.md). Code sous licence MIT.
