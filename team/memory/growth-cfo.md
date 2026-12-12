# Carnet de growth-cfo

Apprentissages, prompts qui marchent, pièges rencontrés. Ajouter en bas, une ligne datée par entrée.

- 2026-12-12 (sprint 1) : livré v0 de `docs/pitch/script-demo.md`, `docs/business.md`, `docs/pitch/jury-questions.md` (22 réponses 🟨/⬜), `docs/pitch/deck-plan.md` (8 slides + 7 annexes). Aucun code ni log n'existait encore : tous les chiffres sont `[À MESURER]` / `[À RELEVER]`.
- Règle tenue : pas de statistique dans l'ouverture tant qu'aucune source n'est nommée ; tarifs Claude / Gemini / La Poste à relever le jour J sur les pages officielles, avec la date du relevé.
- Démo : le run live est le risque n°1. Repli prévu à 1:40 sur la sortie pré-générée (même commande, même commit, annoncée comme telle). Si le run dure > 60 s, le lancer dès 0:20.
- À faire dès que le pipeline tourne : lire `generation` (cout_eur, duree_s, appels_ia, iterations) des 4 situations + Léo ch4 option 2, remplir business.md § 2 et slide 7, puis passer les questions 12, 14, 15 en ✅.
- À confirmer avec product-engineer : nom exact de la CLI (`python -m fabulettre generer --situation leo-ch4 --choix 1` est une hypothèse) et chemins de sortie pour deux options du même chapitre (le contrat dit `out/<histoire>/ch<n>/`, collision possible entre option 1 et option 2).
- 2026-12-12 (mock-jury formulaire) : livré `docs/pitch/jury-formulaire.md` (12 questions, notes, 8 corrections) ; ajout des questions 23 à 26 à `jury-questions.md`, et précisions RGPD dans la n°18.
- Piège n°1 : `hero.preferences` (ton, grand rêve, intérêts, a_eviter, intensité, alerte_niveau) est supprimé par le modèle pydantic `Hero`, et `pipeline.contexte()` ne passe jamais `gouts`. Ne jamais dire « vos goûts changent l'histoire » sans préciser lesquels, tant que la correction n°1 n'est pas faite.
- Piège n°2 : toutes les sorties `out/` (leo-ch4, leo-ch4-option2, nina-ch1, timeo-ch1) sont des mocks (modèles `mock-*`). Les 0,77 €/chapitre et 9,21 €/saison de la page Coûts sont des **coûts simulés** : ne pas les citer comme constatés. Le texte mock de timeo-ch1 trahit la fiche (Papa miaule, Romane au masculin) : ne pas l'ouvrir en démo.
- RGPD : seuil de 15 ans (art. 45 de la loi Informatique et Libertés) ; le reste du cadre (base légale, conservation, sous-traitants IA) est à faire valider par un juriste. Ne rien affirmer de plus sans source nommée.
