# Modèle économique de Fabulettre (v0)

> Propriétaire : growth-cfo. Version v0 du sprint 1 : **la structure, pas encore les chiffres.**
> C'est un **bonus** du brief (piste G). Il ne passe jamais devant la qualité des histoires.
> Règle : chaque chiffre vient de **nos logs** (`out/**/iterations.json`, `chapter.json` → `generation`) ou d'une **source nommée et datée**. Toute case sans source reste `[À MESURER]` (nos coûts) ou `[À RELEVER]` (prix public, avec la source à consulter).

## 1. Ce qu'on vend

Une **saison** : 12 lettres illustrées, une par semaine pendant 3 mois, dont l'enfant (6-12 ans, lecteur réticent) est le héros. Chaque lettre suit son choix et s'adapte à son niveau. Papier ou mail, aucun écran pour l'enfant.

## 2. Coût d'une saison de 12 lettres

### Formule

```
Coût saison = Démarrage + 12 × (Génération chapitre + Relecture humaine + Impression + Envoi)

Génération chapitre = Σ itérations (texte + images + relecture IA + gardien du héros + archiviste)
                      × (1 + taux de régénération demandée par le gestionnaire)
Démarrage           = feuille de référence du héros + traitement du formulaire d'inscription
```

Impression et envoi sont **hors périmètre du prototype** (le brief les exclut) : ils figurent ici pour le prix, pas dans la démo.

### Coût de génération (mesuré par le pipeline)

Source : `out/<histoire>/ch<n>/iterations.json` et `chapter.json` → `generation`. Tarifs des modèles configurés dans `.env.example` `[à confirmer avec cto]`.

| Poste | Par itération | Par chapitre (boucles comprises) | Source |
|---|---|---|---|
| Texte (Claude) : Scénariste, Rédacteur, Adaptateur, Archiviste | [À MESURER] € | [À MESURER] € | logs, tokens entrée et sortie |
| Relecture IA (Relecteur + Gardien du héros) | [À MESURER] € | [À MESURER] € | logs |
| Images (Gemini « Nano Banana ») | [À MESURER] € / image × [À MESURER] images | [À MESURER] € | logs, champ `images` |
| **Total génération** | [À MESURER] € | **[À MESURER] €** | `generation.cout_eur` |
| Nombre moyen d'itérations | — | [À MESURER] | moyenne sur les 4 situations du brief |
| Appels d'IA | [À MESURER] | [À MESURER] | `appels_ia` |
| Durée | [À MESURER] s | [À MESURER] s | `duree_s` |
| Feuille de référence du héros (une fois par saison) | — | [À MESURER] € | logs du Dessinateur |

Tarifs publics des modèles : à relever le jour J sur les pages officielles et à dater ici.

| Modèle | Unité | Prix public | Source | Date du relevé |
|---|---|---|---|---|
| Claude (modèle texte retenu : [à confirmer]) | million de tokens entrée / sortie | [À RELEVER] | page de tarifs officielle d'Anthropic (anthropic.com/pricing) | [À RELEVER] |
| Gemini image « Nano Banana » | image générée | [À RELEVER] | page de tarifs officielle de l'API Gemini (ai.google.dev, rubrique pricing) | [À RELEVER] |

### Coûts hors génération

| Poste | Par lettre | Source / hypothèse |
|---|---|---|
| Relecture humaine par le gestionnaire | [À MESURER] min × [À RELEVER] €/h | temps chronométré pendant la démo du backoffice ; coût horaire chargé à sourcer |
| Impression A4 couleur, 2 à 3 pages (hors prototype) | [À RELEVER] € | devis d'un imprimeur ou d'un routeur, nommé |
| Enveloppe et mise sous pli (hors prototype) | [À RELEVER] € | idem |
| Affranchissement lettre (hors prototype) | [À RELEVER] € | grille tarifaire officielle de La Poste, datée |
| Variante mail (PDF) | ≈ 0 € d'envoi | à confirmer selon l'outil d'envoi |

### Synthèse saison

| | Papier | Mail |
|---|---|---|
| Démarrage | [À MESURER] € | [À MESURER] € |
| 12 × génération | [À MESURER] € | [À MESURER] € |
| 12 × relecture humaine | [À MESURER] € | [À MESURER] € |
| 12 × impression + envoi | [À RELEVER] € | — |
| **Coût de revient d'une saison** | **[À CALCULER]** | **[À CALCULER]** |

### Leviers de réduction (à chiffrer après mesure)

- **Moins d'itérations** : un meilleur premier jet coûte moins qu'une boucle. On suit l'itération moyenne par situation.
- **Relancer seulement l'agent visé** : la remarque du Relecteur cible un agent (`agent_cible`), on ne régénère pas les images si seul le texte pèche.
- **Arbre de chapitres** (piste F du brief) : réutiliser un chapitre validé quand un autre enfant fait le même choix, en ne changeant que les prénoms et les proches. Les illustrations restent propres à chaque héros.
- **Modèle texte plus léger** pour l'Archiviste et l'Adaptateur, si la qualité tient (à vérifier par le Relecteur et le panel).
- **Le temps de relecture humaine** est probablement le premier poste hors impression : le backoffice sert aussi à le réduire.

## 3. Cibles et offres

Hypothèses à valider. Aucune n'est testée à ce stade.

| Cible | Qui paie | Qui lit | Offre envisagée | Canal | Point d'attention |
|---|---|---|---|---|---|
| **Parents** (B2C) | Le parent | L'enfant avec le parent | Saison de 12 lettres papier, option mail moins chère ; carte cadeau (grands-parents) | Bouche-à-oreille, librairies, cadeau de Noël et d'anniversaire | Prix psychologique, désabonnement après la 1re saison |
| **Écoles** (B2B2C) | École, coopérative scolaire, mairie | Un groupe d'élèves en difficulté de lecture | Saison pour une classe ou un groupe de soutien, héros collectif ou un héros par élève | Enseignants, RASED, circonscriptions | Données des élèves : aucune donnée réelle sans cadre RGPD et accord des parents |
| **Médiathèques** (B2B) | Collectivité | Enfants inscrits à un atelier | Feuilleton lié à un atelier de lecture, lettre retirée à la médiathèque | Réseau de lecture publique | Marchés publics, cycle budgétaire annuel |
| **Comités d'entreprise** (B2B2C) | CSE | Enfants des salariés | Saison offerte ou subventionnée, catalogue du CSE | Plateformes CSE | Volume groupé, prix unitaire plus bas |

## 4. Prix

| Offre | Prix envisagé | Justification | Comparables (source nommée) |
|---|---|---|---|
| Saison papier, parent | [À FIXER après mesure du coût] | coût de revient × marge visée | abonnements jeunesse papier : prix à relever sur le site de l'éditeur, datés |
| Saison mail, parent | [À FIXER] | | livres personnalisés : prix à relever, datés |
| Classe / groupe (école) | [À FIXER] | | |
| Licence médiathèque | [À FIXER] | | |
| Lot CSE | [À FIXER] | | |

Règle : aucun prix concurrent n'est cité sans nom de l'éditeur, URL et date de relevé.

## 5. Marge

```
Marge unitaire saison = Prix HT − Coût de revient saison
Taux de marge         = Marge unitaire / Prix HT
```

| Offre | Prix HT | Coût de revient | Marge | Taux |
|---|---|---|---|---|
| Saison papier, parent | [À FIXER] | [À CALCULER] | [À CALCULER] | [À CALCULER] |
| Saison mail, parent | [À FIXER] | [À CALCULER] | [À CALCULER] | [À CALCULER] |
| Lot CSE | [À FIXER] | [À CALCULER] | [À CALCULER] | [À CALCULER] |

Non compris à ce stade : acquisition client, paiement, support, hébergement. Le brief les met hors périmètre ; ils comptent pour un vrai business plan.

## 6. Capacité de relecture humaine

| Indicateur | Valeur | Source |
|---|---|---|
| Temps de relecture d'une lettre dans le backoffice | [À MESURER] min | chronométrage pendant la démo |
| Lettres relues par gestionnaire et par jour | [À CALCULER] | heures de relecture par jour [À FIXER] ÷ temps de relecture |
| Saisons actives suivies par gestionnaire (1 lettre / semaine / saison) | [À CALCULER] | lettres par semaine ÷ 1 |
| Part des chapitres qui arrivent en *à arbitrer* | [À MESURER] % | statut `a_arbitrer` dans les logs |

## 7. Ce qu'on dira au jury

Une phrase, à remplir avec les chiffres mesurés : « Un chapitre coûte **[X] €** de génération boucles comprises, soit **[12X] €** par saison. Le coût d'une saison est d'abord la relecture humaine, l'impression et le timbre, pas l'IA. » `[à confirmer : vrai seulement si les mesures le montrent]`
