# Carnet de growth-cfo

Apprentissages, prompts qui marchent, pièges rencontrés. Ajouter en bas, une ligne datée par entrée.

- 2026-12-12 (sprint 1) : livré v0 de `docs/pitch/script-demo.md`, `docs/business.md`, `docs/pitch/jury-questions.md` (22 réponses 🟨/⬜), `docs/pitch/deck-plan.md` (8 slides + 7 annexes). Aucun code ni log n'existait encore : tous les chiffres sont `[À MESURER]` / `[À RELEVER]`.
- Règle tenue : pas de statistique dans l'ouverture tant qu'aucune source n'est nommée ; tarifs Claude / Gemini / La Poste à relever le jour J sur les pages officielles, avec la date du relevé.
- Démo : le run live est le risque n°1. Repli prévu à 1:40 sur la sortie pré-générée (même commande, même commit, annoncée comme telle). Si le run dure > 60 s, le lancer dès 0:20.
- À faire dès que le pipeline tourne : lire `generation` (cout_eur, duree_s, appels_ia, iterations) des 4 situations + Léo ch4 option 2, remplir business.md § 2 et slide 7, puis passer les questions 12, 14, 15 en ✅.
- À confirmer avec product-engineer : nom exact de la CLI (`python -m fabulettre generer --situation leo-ch4 --choix 1` est une hypothèse) et chemins de sortie pour deux options du même chapitre (le contrat dit `out/<histoire>/ch<n>/`, collision possible entre option 1 et option 2).
