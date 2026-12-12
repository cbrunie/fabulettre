# Jury simulé : formulaire d'inscription et backoffice

Skill `/mock-jury`, centrée sur le formulaire (`web/app/inscription/`) et le backoffice (`web/app/backoffice/`), à la demande des fondateurs. Rédaction : growth-cfo, 12 décembre 2026.

**Matériel examiné** : `web/docs/parcours.md`, captures `web/docs/captures/` (mobile-form-00 à 21, desktop-form-22-timeo, desktop-bo-01 à 08), `web/lib/gouts.ts`, `web/lib/fiche.ts`, `web/app/inscription/Inscription.tsx`, `web/app/backoffice/relecture/[id]/Relecture.tsx`, `src/fabulettre/schemas.py`, `src/fabulettre/pipeline.py`, `src/prompts/story/scenariste.md`, `out/timeo-ch1/`, `team/memory/decisions.md`, `docs/jury/dossier-jury.md`, `docs/BRIEF.md`.

Légende : ✅ réponse solide avec preuve · 🟨 réponse partielle, faille à corriger · ❌ pas de bonne réponse aujourd'hui.

## Les trois constats qui comptent

1. **La carte du héros promet des choses que le pipeline ne reçoit pas.** Le ton, le grand rêve, les intérêts, le niveau de frisson, les sujets à éviter et l'intensité sont rangés dans `hero.preferences` (`web/lib/fiche.ts`, commentaire « ignorés par le pipeline »). Le modèle pydantic `Hero` (`src/fabulettre/schemas.py`) n'a pas ce champ : il est **supprimé à la lecture**. Preuve : `out/timeo-ch1/hero.json` ne contient plus `preferences`. Le prompt du Scénariste prévoit un bloc `{% if gouts %}`, mais `pipeline.contexte()` ne fournit jamais de variable `gouts`.
2. **« Ce que l'histoire doit éviter » n'est vu par personne** : ni par les agents (constat 1), ni par le gestionnaire, puisque l'écran de relecture (capture desktop-bo-04) n'affiche aucune information de la fiche famille.
3. **La seule histoire issue du formulaire, Timéo ch. 1, est un texte mock qui trahit la fiche** (`out/timeo-ch1/chapter.json`, modèles `mock-claude-sonnet-5-5`) : « Timéo a choisi : partir à l'aventure » au chapitre 1, où il n'y a pas encore de choix ; « Romane […] Il tremble un peu, mais il ne lâche pas son ami » (Romane est sa sœur) ; « Papa pose la patte dessus et miaule une fois » ; un « château » dans l'univers ninja ; et le chat Pistache n'apparaît pas une seule fois. Le mock remplace les personnages de Léo par les proches dans l'ordre de la liste (`src/fabulettre/mock.py`, l. 71). Si le jury ouvre la relecture de Timéo, c'est la première chose qu'il lira.

---

## Juré 1 : G2M (client) : parcours, envie, réutilisabilité

### G1. « 17 écrans pour s'inscrire, c'est beaucoup. Un parent pressé, sur mobile, le soir, va-t-il au bout ? » 🟨
**Réponse aujourd'hui** : on est partis de 22 questions (les 12 du QCM jury et les 10 des goûts) et on en a coupé 5 qui faisaient doublon : q3, q8, q9, la question « avec qui tu vas lire » et l'objet fétiche (`team/memory/decisions.md`, décision « Formulaire d'inscription et backoffice web »). Chaque écran pose une seule question, la plupart se répondent en un tap qui fait avancer seul, et le prénom est la seule saisie obligatoire. Pas de compte ni d'e-mail. Les réponses sont sauvegardées à chaque étape et le parcours reprend là où on s'était arrêté (capture mobile-form-21-reprise). Notre estimation est de 291 s avec l'enfant et d'environ 3 min 45 pour un parent pressé qui passe les écrans facultatifs (`web/docs/parcours.md`).
**Faille** : ces temps sont une **estimation écran par écran**. Personne ne les a chronométrés. Les 16 s du parcours Playwright mesurent un robot, pas un parent. Le jury demandera « mesuré comment ? ».
**Correction** : chronométrer deux passages humains (un parent pressé seul, un parent qui lit les questions à un enfant) et remplacer l'estimation par la mesure dans `parcours.md` et dans le pitch. → Correction n°8.

### G2. « J'appuie sur "Créer la première lettre". Qu'est-ce que voit la maman ? » ❌
**Réponse aujourd'hui** : l'écran « La fiche est prête » (capture mobile-form-20) demande de télécharger un JSON, de l'enregistrer dans `data/situations/` et de lancer une commande Python. C'est un écran pour développeurs, montré à un parent. Il contient en plus une contradiction : le texte dit « sans `--mock` avec les clés d'API », alors que la commande affichée contient `--mock` (`Inscription.tsx`, l. 455 et 537).
**Correction** : l'écran de fin s'adresse au parent (« La première lettre de Timéo est en préparation. Un membre de l'équipe la relit avant l'envoi. »). Le JSON et la commande passent dans un bloc repliable « Pour la démo / pour G2M », avec une consigne cohérente. → Correction n°5.

### G3. « Le formulaire et le backoffice sont-ils reliés, ou ce sont deux maquettes ? » 🟨
**Réponse aujourd'hui** : ils sont reliés par le contrat de données. Le formulaire produit une ChapterRequest du chapitre 1, validée par pydantic. Le pipeline la génère, `scripts/export_web.py` exporte le résultat, et Timéo apparaît dans le backoffice avec le badge « nouvelle inscription » en statut *Lettre à relire* (capture desktop-bo-01).
**Faille** : la chaîne est **manuelle** (téléchargement, commande, export, redéploiement), et les décisions du gestionnaire restent dans son navigateur (`decisions.md`). Il faut le dire avant que le jury ne le découvre.
**Formulation à tenir** : « Le fil est complet de bout en bout pour la démo. Brancher le formulaire sur une API, c'est le premier chantier de G2M, et le contrat est déjà écrit (`docs/CONTRATS.md`). »

### G4. « Si on reprend le code lundi, le formulaire est-il réutilisable ou jetable ? » ✅ (sous réserve de la correction n°1)
**Réponse aujourd'hui** : la logique ne dépend pas de l'interface. `web/lib/fiche.ts` et `web/lib/gouts.ts` sont des fonctions pures testées (`web/tests/fiche.test.ts`, `web/tests/gouts.test.ts`). Les règles de déduction sont dans des données (`data/gouts.json`), pas dans le code. La sortie respecte le contrat de `docs/CONTRATS.md`. Le formulaire est en Next.js sans base de données ni bibliothèque d'interface.
**Réserve** : tant que `preferences` est supprimé à l'entrée du pipeline, G2M récupère des champs collectés pour rien (voir I1).

---

## Juré 2 : expert IA et produit : goûts, sécurité, preuves

### I1. « Votre carte dit "Humour, un peu de mystère" et "Son grand rêve : résoudre un mystère". Montrez-moi où ça change l'histoire. » ❌
**Réponse aujourd'hui** : cinq déductions arrivent bien aux agents, parce qu'elles sont dans le contrat `Hero` : l'**univers** (bible `data/univers/<univers>.md` dans le prompt du Scénariste), le **style graphique** (`src/prompts/art/styles/<style>.md` pour le Dessinateur), le **caractère**, les **proches** et le **compagnon**, ajouté aux proches (`fiche.ts`).
Le **ton**, le **niveau de frisson**, le **grand rêve**, les **intérêts**, les **sujets à éviter** et l'**intensité** sont perdus à l'entrée du pipeline (constat 1). La carte du héros (captures mobile-form-18, desktop-form-22) les présente au parent comme pris en compte : c'est une promesse qu'on ne tient pas encore.
**Correction** : (a) ajouter `preferences: dict | None` au modèle `Hero` et passer `ctx["gouts"] = hero.preferences` dans `pipeline.contexte()` ; (b) faire utiliser au Scénariste le ton, le grand rêve et un intérêt au chapitre 1. Preuve à produire : un avant/après de Timéo ch. 1 avec et sans `gouts`. → Corrections n°1 et n°2.

### I2. « Le parent coche "deuil" et "le noir". Qu'est-ce qui garantit que la lettre n'en parle pas ? » ❌
**Réponse aujourd'hui** : rien d'automatique. Le seul verrou est la relecture humaine obligatoire, et le gestionnaire ne voit pas la liste (voir P4). On est sur la question n°19 du jury (« contenu inadapté »), mais pour un enfant en particulier.
**Correction** : `a_eviter` et `intensite` sont envoyés au Scénariste et au Rédacteur comme interdits. Le Relecteur les reçoit aussi, et un sujet à éviter présent dans le texte devient **éliminatoire** (`adequation_age`), comme un contenu inadapté. Le gestionnaire voit la liste à côté de la lettre. → Corrections n°2 et n°3.

### I3. « Timéo a dit "dragons" et vous lui donnez des ninjas. Votre déduction est-elle fiable ? » ✅
**Réponse aujourd'hui** : la déduction est **déterministe et explicable**. Ce n'est pas une IA qui devine. Les règles sont celles de `data/gouts.json`, appliquées telles quelles : q7 compte triple, on départage par q1 puis par q2, et le ton suit l'ordre humour > mystère > frisson > tendresse. On y ajoute les points du caractère et du grand rêve (`CARACTERE_POINTS`, `MISSION_POINTS` dans `web/lib/gouts.ts`). Pour Timéo, la cachette sur les toits et le bandeau pèsent plus que les dragons. La carte donne le **pourquoi** (« Parce que Timéo se cache la nuit sur le toit d'un temple et emporte un bandeau… »), et chaque déduction se corrige d'un clic avec « Changer » (capture desktop-form-22). Le résultat correspond à la fiche Timéo du dossier jury (`docs/jury/dossier-jury.md` § 5 : ninja, manga).
**Limite à reconnaître** : les règles n'ont été calibrées sur aucun enfant réel. Les données d'enfants réels sont exclues par le brief.

### I4. « Montrez-moi la lettre que Timéo a reçue après ce formulaire. » ❌
**Réponse aujourd'hui** : `out/timeo-ch1` existe (score 68 → 79 → 87, 3 itérations), mais c'est une **génération mock**, et son texte contredit la fiche (constat 3 : Papa qui miaule, Romane au masculin, un choix inventé au chapitre 1, Pistache absent). La page Coûts (capture desktop-bo-08) affiche « 0,77 € » et « 9,21 € par saison » en tête de page. Ces montants viennent de ces 4 générations mock, et le badge « mock » n'apparaît que dans les lignes du tableau.
**Correction** : générer Timéo ch. 1 en mode réel si les clés sont disponibles. Sinon, corriger le mock pour qu'il place le compagnon d'après son rôle et ne parle pas de choix au chapitre 1, et ne pas ouvrir Timéo en démo. Ajouter « simulé (mock) » sur les trois cartes de tête de la page Coûts. Aucun coût mock ne doit apparaître comme un coût constaté dans le pitch. → Correction n°4.

---

## Juré 3 : pédagogue et RGPD : écran, données de mineurs, niveau, relecture

### P1. « Le brief exclut toute interface destinée à l'enfant sur écran. Votre écran dit "À toi de jouer, Zélie !" N'est-ce pas contradictoire ? » 🟨
**Réponse aujourd'hui** : le parent tient le téléphone et lit les questions à voix haute (consigne sur l'écran de relais, capture mobile-form-06). Le formulaire se remplit une seule fois, en 5 minutes, et l'enfant ne touche ensuite plus aucun écran de la saison : il reçoit du papier. Le dossier jury prévoit le même questionnaire en **lettre zéro papier** (`docs/jury/dossier-jury.md` § 4). Les sujets sensibles sont dans un rabat réservé au parent, qui n'est jamais montré comme une question à l'enfant (capture mobile-form-17).
**Faille** : les écrans 6 à 15 sont **faits pour l'enfant** : tutoiement (« Ta cachette secrète »), ambiance orange avec cartes inclinées, « 9 questions pour inventer ton histoire ». Et la lettre zéro papier n'existe pas dans le prototype.
**Correction** : chaque écran « enfant » est adressé au parent (« Demandez à Timéo : "Plutôt dragons ou fusées ?" »). L'écran de relais devient une consigne au parent. L'accueil propose « Vous préférez le papier ? Imprimer la lettre zéro », si le temps le permet. → Correction n°7.

### P2. « Prénom, âge, apparence, prénoms de la famille, et maintenant "deuil", "séparation", "maladie" : vous collectez des données de mineurs, parfois sensibles. Quelle base légale, quel consentement ? » 🟨
**Réponse aujourd'hui** : dans le prototype, **rien ne quitte le téléphone**. Tout reste en localStorage (capture mobile-form-00 : « Ni compte, ni e-mail, ni photo. Les réponses restent sur ce téléphone » ; capture mobile-form-20 : « Rien n'a quitté ce téléphone »). On ne demande ni nom de famille, ni école, ni photo. Le prénom peut être un surnom ou un nom inventé (écran 1). La démo n'utilise que des personas fictifs (`docs/BRIEF.md`, contrainte « Aucune donnée d'enfant réel »).
**Faille** : aucun écran n'informe le parent sur ses données ni ne recueille son accord. Il n'y a pas de bouton « Effacer mes réponses » visible à l'accueil : `recommencer()` existe dans `Inscription.tsx`, mais il n'est proposé qu'à la fin. En production, ces données iront aux modèles d'IA (Claude, Gemini), qui sont des sous-traitants. Les sujets à éviter révèlent la situation familiale, voire la santé. Le cadre juridique (base légale, information, durée de conservation, sous-traitants, seuil de 15 ans fixé par l'article 45 de la loi Informatique et Libertés) reste à faire valider par un juriste. On le dit tel quel.
**Correction** : à l'accueil, un encart « Vos données » : ce qui est collecté, à quoi ça sert, ce qui part aux modèles d'IA (jamais de nom de famille ni de photo), la durée de conservation, et un bouton « Effacer ». Avant « Créer la première lettre », une case « Je suis le parent ou le titulaire de l'autorité parentale et j'accepte… ». Côté agents, on transmet les sujets à éviter **sans leur raison**. → Correction n°6.

### P3. « Un parent surestime toujours le niveau de son enfant. Comment évitez-vous la première lettre trop dure ? » 🟨
**Réponse aujourd'hui** : le parent ne choisit pas un niveau scolaire, il décrit ce qu'il observe : 4 profils N1 à N4 (« déchiffre syllabe par syllabe », « lit des phrases courtes, se fatigue vite »…), avec le conseil « en cas de doute, le plus simple » (capture mobile-form-03). Le niveau retenu est **le plus bas entre la classe et le profil**, et un écart lève `alerte_niveau` (`niveauContrat()` dans `web/lib/fiche.ts`, règle du dossier jury). Ensuite, l'avis « trop dur / parfait / trop facile » ajuste le niveau d'un cran à chaque lettre (question n°10 de `jury-questions.md`).
**Faille** : `alerte_niveau` est rangée dans `preferences`, donc perdue (constat 1), et le gestionnaire ne la voit nulle part. → Corrections n°1 et n°3.

### P4. « Le gestionnaire qui relit la lettre de Timéo sait-il ce que la famille a demandé ? » ❌
**Réponse aujourd'hui** : non. L'écran de relecture (capture desktop-bo-04, `Relecture.tsx`) montre le titre, le choix de l'enfant, le score par critère, les remarques et les planches. Il ne montre ni les sujets à éviter, ni l'intensité, ni l'alerte de niveau, ni le ton ou le grand rêve. La liste des histoires (capture desktop-bo-01) n'affiche que l'âge, la classe et l'univers. Le relecteur humain, notre dernier verrou, relit donc sans le cahier des charges de la famille.
**Correction** : ajouter un panneau « Ce que la famille a demandé » à côté du score : niveau et alerte, **sujets à éviter** et intensité en premier, puis ton, grand rêve, compagnon et proches. Ajouter une case à cocher « Aucun sujet à éviter dans la lettre » avant de pouvoir valider. → Correction n°3.

---

## Notes du jury sur le formulaire et le backoffice (1 à 5)

| Critère du brief | Note | Justification |
|---|---|---|
| Envie de lire | 3 | La carte du héros donne envie, mais le ton et le grand rêve n'atteignent pas l'histoire, et la lettre de Timéo est un mock incohérent. |
| Cohérence de l'histoire | 2 | Le compagnon et les proches arrivent au pipeline, mais le mock leur donne de mauvais rôles (Papa miaule). |
| Cohérence des visuels | 4 | Apparence et signes distinctifs bien transmis (`hero.signes_distinctifs`), portrait en direct dans le formulaire. |
| Justesse du niveau | 4 | Profils observables, minimum classe / profil ; l'alerte n'est pas visible par le gestionnaire. |
| Pertinence du score | 3 | Score bien affiché en relecture, mais il ne contrôle pas les sujets à éviter de la famille. |
| Coût | 3 | Page Coûts claire, mais le chiffre de tête vient de générations mock sans le dire. |
| Réutilisabilité | 4 | Fonctions pures testées, règles en données, contrat respecté ; `preferences` hors contrat. |

---

## Les 8 corrections à faire avant 16h, par priorité

| # | Correction | Pourquoi d'abord | Effort | Responsable |
|---|---|---|---|---|
| 1 | **Faire entrer `preferences` dans le pipeline** : champ optionnel `preferences` dans `Hero` (`schemas.py`) et `ctx["gouts"] = hero.preferences` dans `pipeline.contexte()`. Vérifier que `out/timeo-ch1/hero.json` le contient. | Les corrections 2 et 3 en dépendent, et cela répond à I1 et P3. | S | cto |
| 2 | **Appliquer les sujets à éviter et l'intensité** : interdits explicites pour le Scénariste et le Rédacteur ; pour le Relecteur, un sujet à éviter présent dans le texte = éliminatoire (`adequation_age`). Utiliser aussi le ton, le grand rêve et un intérêt au chapitre 1. | C'est une question de sécurité pour l'enfant, la plus dure du jury (I2). | M | story (prompts) avec cto (contexte du Relecteur) |
| 3 | **Panneau « Ce que la famille a demandé » dans la relecture** : sujets à éviter et intensité en premier, alerte de niveau, ton, grand rêve, compagnon, proches. Case « Aucun sujet à éviter dans la lettre » avant Valider. Export de `preferences` par `scripts/export_web.py`. | Le relecteur humain est notre dernier verrou, et il relit aujourd'hui sans consigne (P4). | M | product-engineer |
| 4 | **Ne pas montrer un mock qui trahit la fiche** : régénérer Timéo ch. 1 en mode réel. À défaut, corriger le mock (compagnon placé d'après son rôle, pas de « a choisi » au chapitre 1, décor de l'univers) et ne pas ouvrir Timéo en démo. Ajouter « simulé (mock) » sur les 3 cartes de tête de la page Coûts. | Un jury qui lit « Papa miaule » ne croit plus rien du reste (I4). Règle CFO : aucun chiffre mock présenté comme constaté. | M | cto (et product-engineer pour l'étiquette Coûts, S) |
| 5 | **Écran de fin pour le parent** : message « La première lettre est en préparation, un humain la relit avant l'envoi » ; JSON et commande dans un bloc repliable « Pour la démo » ; corriger la contradiction `--mock` / « sans --mock ». | C'est le dernier écran que voit le jury, et il est aujourd'hui écrit pour des développeurs (G2). | S | product-engineer |
| 6 | **Données et consentement** : encart « Vos données » à l'accueil (collecte, finalité, envoi aux modèles d'IA, conservation), bouton « Effacer mes réponses », case de consentement parental avant « Créer la première lettre ». growth-cfo fournit le texte. | La question RGPD des mineurs est certaine (P2). Une réponse visible à l'écran vaut mieux qu'une promesse. | S | product-engineer |
| 7 | **Écrans « enfant » adressés au parent** : « Demandez à Timéo : "…" », relais réécrit en consigne au parent ; lien « Imprimer la lettre zéro » si le temps le permet (M). | Désamorce l'objection du hors-périmètre (P1) sans toucher au parcours. | S (M avec la version papier) | product-engineer (formulations validées par story) |
| 8 | **Chronométrer deux inscriptions réelles** (parent pressé seul, parent avec enfant) et remplacer les 291 s estimés par la mesure dans `web/docs/parcours.md` et le pitch. | Seul chiffre du formulaire qu'on cite, et il n'est pas mesuré (G1). | S | product-engineer (growth-cfo reporte le chiffre dans le pitch) |

**Phrase à tenir tant que les corrections 1 à 3 ne sont pas faites** : « Aujourd'hui, l'univers, le dessin, le caractère, la famille et le compagnon passent dans l'histoire. Le ton, le grand rêve et les sujets à éviter sont collectés mais pas encore transmis aux agents. D'ici là, c'est le gestionnaire qui les vérifie. » Elle n'est vraie qu'avec la correction n°3. Sans elle, on dit seulement que ces champs ne sont pas encore transmis.
