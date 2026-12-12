# Carnet de panel-lecteurs

Apprentissages, pièges rencontrés. Ajouter en bas, une ligne datée par entrée.

- 2026-12-12 : test du formulaire /inscription (evals/panel/formulaire-v1.md). Pièges de méthode : en émulation Playwright mobile, `(hover: hover)` reste vrai, donc les badges clavier 1 à 9 s'affichent alors qu'ils sont cachés sur un vrai téléphone. `innerText` renvoie les libellés en CAPITALES (text-transform) : comparer en minuscules. Les couleurs `rgb(...)` du focus contiennent des chiffres : ne pas chercher « 8 » dans une chaîne qui les inclut. Le serveur `npm start` laisse un `next-server` orphelin : le tuer par son PID.
- 2026-12-12 : pour le lecteur CP, vérifier que chaque image se suffit à elle-même (deux choix ne doivent pas avoir des emojis voisins, comme 🏯 et 🏰). Vérifier aussi qu'un réglage parent (intensité) n'est pas réécrit par une réponse de l'enfant.
