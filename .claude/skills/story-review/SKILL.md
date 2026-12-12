---
name: story-review
description: Relecture d'un chapitre généré du point de vue d'un enfant de 6-12 ans et de son parent, avec la grille de score de l'équipe. À utiliser pour juger un chapitre avant la démo, calibrer le Relecteur automatique ou comparer deux versions.
---
# Story review

1. Charger le chapitre, la fiche héros, la mémoire de continuité, le choix et l'avis en entrée.
2. Lire comme l'enfant : à quel endroit je décroche ? Est-ce que je réclame la suite ? Est-ce que mes répliques sont lisibles à mon niveau (le compter : mots par réplique, syllabes complexes) ?
3. Lire comme le parent : le récit se lit-il bien à voix haute ? Le contenu convient-il à l'âge ?
4. Vérifier la continuité : le choix est-il respecté ? Y a-t-il une contradiction avec le résumé ? Les personnages gardent-ils leur caractère ?
5. Noter avec la grille de `src/prompts/review/` (ou celle de `quality-lead.md` si elle n'existe pas encore) et proposer **trois corrections actionnables maximum**, chacune adressée à un agent du pipeline.
6. Si l'écart avec le score du Relecteur automatique dépasse 10 points, le noter dans `team/memory/quality-lead.md` (signal de calibrage).
