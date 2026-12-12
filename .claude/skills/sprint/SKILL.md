---
name: sprint
description: Planifier et lancer un sprint Fabulettre. Le CEO découpe un objectif en tâches indépendantes, les attribue aux agents de l'équipe et les lance en parallèle avec des briefs autonomes. À utiliser quand un fondateur fixe un objectif (« fais la boucle de score », « prépare la démo ») ou au début d'un créneau de la roadmap.
---
# Sprint

1. Reformuler l'objectif et le critère de « fini » (ce qu'on pourra montrer au jury).
2. Relire `docs/ROADMAP.md`, `team/memory/standup.md` et `team/memory/decisions.md`.
3. Découper en tâches d'au plus 45 minutes, chacune attribuée au propriétaire de la zone de code (voir le tableau de `CLAUDE.md`). Repérer les dépendances : ce qui est séquentiel attend, le reste part **en parallèle dans un seul message**.
4. Chaque brief d'agent contient : l'objectif, les fichiers concernés, les contrats d'interface (formats JSON), ce qui est déjà décidé, le critère de fini, et la consigne de mettre à jour son carnet `team/memory/<agent>.md`.
5. Pendant le sprint, ne pas refaire le travail délégué. À la réception des rendus : vérifier (lancer le code, lire les diffs), arbitrer, puis consigner dans `decisions.md`.
6. Finir par `/standup` puis `/ship`.
