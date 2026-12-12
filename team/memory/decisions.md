# Journal des décisions (ADR courts)

Format : `## AAAA-MM-JJ HHhMM — Titre` puis **Contexte / Décision / Conséquences**. Les plus récentes en haut.

## 2026-12-12 — Organisation de l'équipe d'agents
**Contexte** : hackathon d'une journée, démo à 16h, défi G2M (`docs/BRIEF.md`).
**Décision** : un CEO orchestrateur (la session principale) et 6 agents spécialisés (`.claude/agents/`), une mémoire partagée en fichiers (`team/memory/`) et 6 skills d'équipe (`.claude/skills/`). Priorité absolue à la partie 1 (workflow de génération) ; le backoffice ne démarre que lorsque le pipeline tourne de bout en bout.
**Conséquences** : chaque zone de code a un seul propriétaire, et les agents travaillent en parallèle sur des zones disjointes.

## À trancher par les fondateurs
- [ ] DA : récupérer la charte du template Canva (lien fourni, mais canva.com n'est pas joignable depuis la session) → capture ou export à déposer dans `brand/`
- [ ] Modèle de texte et modèle d'image (et les clés d'API correspondantes, hors dépôt)
- [ ] Stack (proposition du CEO : Python pour le pipeline, page web légère pour le backoffice)
- [ ] **Formulaire interactif** (demandé par les fondateurs) : préciser lequel — onboarding famille (fiche héros + univers + style) et/ou retour du choix après chaque lettre (option, idée libre, avis « trop facile / parfait / trop dur ») via QR code. Formulaire pour le parent, pas d'écran pour l'enfant (hors périmètre). Source à récupérer : existant (Canva, Google Forms, Tally ?) ou à créer. Propriétaire : product-engineer, avec la DA de creative-director.
- [ ] Nom définitif de la startup (provisoire : Fabulettre)
