---
name: ship
description: Commit et push propres du travail de l'équipe Fabulettre sur la branche de travail, après vérification qu'aucun secret ni donnée d'enfant réel n'est versionné. À utiliser à la fin de chaque sprint ou quand un fondateur dit « pousse ».
---
# Ship

1. `git status` et `git diff --stat` : relire ce qui part.
2. Vérifier l'absence de secrets : `git diff --cached` et `git grep -nIiE "(sk-[a-z0-9]|api[_-]?key\s*=\s*['\"][^'\"]+|secret\s*=)"`. Vérifier que `.env` est dans `.gitignore`.
3. Vérifier que les nouvelles dépendances, polices et images sont dans `docs/CREDITS.md`.
4. Commits petits et thématiques, en français, au présent (par exemple « Ajoute la boucle de relecture avec score minimum »), avec les lignes d'attribution demandées par l'environnement.
5. `git push -u origin claude/magical-newton-ff757t` (en cas d'erreur réseau : jusqu'à 4 nouvelles tentatives avec attente croissante). Jamais de force-push.
6. Ajouter une ligne dans l'historique de `team/memory/standup.md`.
