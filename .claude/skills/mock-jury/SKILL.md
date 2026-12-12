---
name: mock-jury
description: Simulation du jury Hypersphere / G2M sur la démo réelle de Fabulettre. Pose les questions difficiles, note selon les 7 critères du brief et liste les failles à corriger avant 16h. À lancer vers 14h30 après une répétition, ou quand un fondateur demande « qu'est-ce que le jury va nous demander ».
---
# Mock jury

1. Lire `docs/BRIEF.md` (« Ce qui fera la différence »), `docs/pitch/jury-questions.md`, le script de démo, le deck (`docs/pitch/deck/`), le README et les dernières sorties du pipeline (`out/`).
2. Jouer trois membres du jury :
   - **G2M** (client) : envie de lire, cohérence, réutilisabilité du code ;
   - **expert IA** : pertinence du score (une IA qui note une IA), convergence de la boucle, coût ;
   - **pédagogue** : justesse du niveau, contenu adapté à l'âge, éthique et données d'enfants.
3. Chacun pose ses 3 questions les plus dures **sur ce qu'on montre réellement**, pas en théorie. Vérifier dans le code et les sorties si on a une réponse avec preuve.
4. Noter chaque critère du brief de 1 à 5 avec une justification d'une ligne.
5. Rendre les **5 failles prioritaires**, avec pour chacune une correction faisable avant 16h et l'agent responsable. Mettre à jour `docs/pitch/jury-questions.md` (colonne « Preuve / réponse »).
