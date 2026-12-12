---
name: demo-prep
description: Prépare et répète la démo de 4 minutes et les 3 minutes de questions du jury Hypersphere. Vérifie que chaque attendu du brief est couvert et qu'un plan de secours hors ligne existe. À utiliser à partir de 14h30, ou quand un fondateur demande de préparer la démo.
---
# Demo prep

Checklist des attendus (docs/BRIEF.md, « Ce qu'on attend à 16h ») :
- [ ] une situation de départ, la génération lancée en direct, les itérations et le score affichés
- [ ] le chapitre obtenu lu à voix haute (parent puis enfant)
- [ ] **deux choix différents** pour la même situation, avec deux histoires différentes
- [ ] **le même héros dans au moins deux illustrations**
- [ ] le coût constaté d'une génération complète
- [ ] (bonus) la validation dans le backoffice et l'histoire qui change de statut
- [ ] le README : comment lancer et ce qui reste à faire ; `docs/CREDITS.md` complet ; aucun secret dans le dépôt (`git grep -iE "sk-|api_key="`)

Étapes :
1. Demander à `growth-cfo` le script minuté et les questions du jury.
2. Pré-générer les sorties de secours (mode `--mock` ou résultats déjà enregistrés) au cas où le réseau tombe.
3. Faire une répétition à blanc : lancer les commandes exactes du script et chronométrer.
4. Lister aux fondateurs ce qui manque, par ordre d'importance pour le jury.
