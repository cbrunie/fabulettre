---
name: appllama-ux
description: Exigence d'expérience utilisateur pour les interfaces Fabulettre (vitrine, formulaire, backoffice). Adapte au web (Next.js) le skill open source « appllama-app-design-skill » (Appllama, MIT, commit 7682d2c) : lois anti-slop, mouvement utile, navigation, cycles d'état complets. À charger avec taste-ui avant de créer ou retoucher une interface.
---

# Appllama UX, version Fabulettre (web)

L'original (`SKILL-origine.md`, `references/`) vise des apps mobiles Expo. On n'en garde que ce qui vaut pour le web, et on le complète avec taste-ui.

## À appliquer à chaque écran
1. **S'inspirer d'abord.** Avant de dessiner un écran, s'appuyer sur un schéma éprouvé (onboarding, tunnel d'inscription, page produit), sans le recopier.
2. **Anti-slop, contrôle mécanique avant de rendre :**
   - 1 seule couleur d'accent par rôle : orange pour l'enfant, bleu pour le parent ;
   - une seule échelle d'arrondis, posée en règle ;
   - 0 emoji dans l'interface (les dessins de la DA les remplacent) ;
   - 0 dégradé sans raison de marque ;
   - 0 libellé en double pour la même intention.
3. **Le mouvement passe un filtre de fréquence :**
   - ce qu'on voit souvent (passer à l'écran suivant, cocher) : sobre, moins de 150 ms ;
   - ce qui est rare (bolide qui monte d'étape, carte du héros terminée, lettre qui s'écrit, téléchargement) : c'est là qu'on met la joie ;
   - chaque animation a un but qu'on peut nommer en un mot, sinon on la supprime ;
   - un geste du doigt déclenche une animation à ressort, et prefers-reduced-motion est toujours respecté.
4. **Navigation :**
   - le retour arrière ne fait jamais revivre un état dépassé (formulaire envoyé) ;
   - une tâche à étapes s'ouvre en plein écran avec un bouton Fermer ;
   - un aperçu passe dans une feuille ou une fenêtre ;
   - une action importante n'est jamais coincée derrière une étape bloquante.
5. **Cycles d'état complets :** chargement à la forme finale, état vide composé qui dit quoi faire, erreurs écrites sur place et précises, succès confirmé. Un téléchargement doit vraiment télécharger le fichier, avec un retour visible.
6. **Images (`references/image-assets.md`) :** taille réservée (pas de saut de mise en page), chargement paresseux, formats légers, texte alternatif.
7. **Perf (`references/performance.md`) :** pas de travail inutile au rendu, animations sur transform et opacity seulement.
