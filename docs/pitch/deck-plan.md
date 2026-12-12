# Plan du deck de démo jury (8 slides + annexes)

> Rédigé par growth-cfo, à mettre en forme par presentation-designer (`docs/pitch/deck/`).
> DA : `brand/DA.md` (orange #FF5F00, jaune #FCDB01, crème #FDF9B4, turquoise #18C8D0, contours noirs, Archivo / Lexend / Andika). Aucun élément du template Canva d'origine (marque, personnages, photo).
> Chiffres : **uniquement** lus dans `out/**/chapter.json` et `iterations.json`. Tant qu'ils ne sont pas mesurés, la case affiche `[À MESURER]` : ne rien inventer, même pour une maquette.
> Calé sur `docs/pitch/script-demo.md` (le minutage indique quand la slide est à l'écran ; le reste du temps, l'écran montre le terminal, la lettre ou le backoffice).

| # | Minutage | Titre | Message clé (une idée) | Visuel attendu | Chiffre |
|---|---|---|---|---|---|
| 1 | 0:00 – 0:20 | **« Va lire un peu ! »** | Pour l'enfant qui n'aime pas lire, la lecture est une corvée, et le parent qui l'impose devient le méchant. | Illustration générée (pas de photo) : un enfant fictif qui boude devant un livre, une tablette qui brille à côté. Gros titre Archivo sur fond orange. | Aucun (pas de statistique sans source nommée) |
| 2 | 0:20 – 0:40 | **La lettre dont il est le héros** | Une vraie lettre par semaine pendant 3 mois ; il choisit la suite ; la lettre suivante s'adapte à son niveau ; aucun écran pour l'enfant. | Une **vraie** lettre générée de Léo (page 1 avec l'accroche + une page intérieure), rendu de `lettre.html`. Pastilles 01-02-03 : je lis, je choisis, la suite arrive. | 12 lettres · 3 mois |
| 3 | 0:40 – 1:00 | **Une équipe d'agents qui écrit et dessine** | Chaque agent a un rôle ; le choix de l'enfant et sa mémoire entrent, un chapitre relu sort. | Schéma : Choix + avis + Mémoire → Scénariste → Rédacteur → Adaptateur → Dessinateur (avec feuille de référence) → Relecteur + Gardien du héros → boucle si score < seuil → Archiviste → chapitre + mémoire. Boucle de retour en orange. | Seuil : [valeur réglée, ex. 80/100 à confirmer] |
| 4 | 1:00 – 1:40 | **Elle ne s'arrête pas au premier jet** | Le Relecteur note, explique et renvoie au bon agent ; le score monte jusqu'au seuil. | Courbe du score par itération (run de la démo), une étiquette par point avec la remarque principale et l'agent relancé. Mini-tableau des 7 critères. | Score itération 1 → finale : [À MESURER] ; nombre d'itérations : [À MESURER] |
| 5 | 2:30 – 3:00 | **Deux choix, deux histoires** | Même situation (Léo, ch. 4), deux choix, deux chapitres vraiment différents. | Deux colonnes : « Descendre par la trappe » / « Prévenir la Reine d'abord ». Pour chacune : titre réel, 1re illustration, une phrase de résumé, les nouvelles options de suite. | Aucun |
| 6 | 3:00 – 3:20 | **Léo reste Léo** | Le héros est reconnaissable d'une image à l'autre, dans le même style. | Feuille de référence de Léo + 2 illustrations de 2 chapitres différents, côte à côte ; signes distinctifs entourés (lunettes rondes rouges, dent en moins, boucles brunes). | Score ressemblance du Gardien : [À MESURER] / 10 |
| 7 | 3:20 – 3:40 | **Ce que coûte une lettre** | Coût mesuré, boucles comprises ; l'IA n'est pas le gros poste d'une saison `[à confirmer par la mesure]`. | Gros chiffre du coût par chapitre ; barre texte / images ; ligne « saison de 12 lettres » ; encadré cibles (parents, écoles, médiathèques, CSE). | Coût chapitre [À MESURER] € · durée [À MESURER] s · appels d'IA [À MESURER] · saison (génération) [À MESURER] € |
| 8 | 3:40 – 4:00 | **Un humain valide, la suite arrive** | Rien ne part sans relecture humaine ; Fabulettre redonne au parent le rôle de complice. | Capture du backoffice (Léo passe de *Lettre à relire* à *Lettre à envoyer*) **si prêt** ; sinon la lettre de Léo avec « La suite au prochain courrier ». Ligne de fin : ce qui reste à faire + appel à G2M. | Aucun |

## Annexes (pour les 3 minutes de questions)

Une slide par question piège de `docs/pitch/jury-questions.md`, à n'afficher que si la question tombe.

| Annexe | Question (n°) | Visuel |
|---|---|---|
| A1 | Testé par un vrai enfant ? (1) et une IA qui note une IA (11) | Tableau score du Relecteur / avis du panel, chapitre par chapitre ; résultat du calibrage bon / mauvais |
| A2 | La mémoire au chapitre 12 (4) | Extrait de `memoire` (faits établis, personnages, fils ouverts) avant / après un chapitre |
| A3 | Niveau CP (9, 10) | Répliques de Léo mesurées contre les seuils CP de `data/niveaux.json` ; effet de « trop dur » |
| A4 | Lunettes oubliées (7, 8) | Itération où le Gardien rejette une image, puis l'image corrigée |
| A5 | Coût détaillé (14, 15) | Tableau de `docs/business.md` § 2, une ligne par situation du brief |
| A6 | Éthique (18, 19) | Pas de photo, fiches fictives ; double verrou : critère éliminatoire + relecture humaine |
| A7 | Reprise par G2M (16, 17) | Arborescence du dépôt, contrats, `.env.example`, « ce qui reste à faire » du README |

## Consignes pour presentation-designer

- Une idée par slide, lisible en 5 secondes ; texte minimal, le narrateur porte le reste.
- Tous les visuels de lettres et d'illustrations viennent de `out/` (sorties réelles du pipeline), jamais d'images de stock.
- Générer le deck par script pour remplacer les `[À MESURER]` dès que les logs arrivent ; exporter une version PDF de secours.
- Si un chiffre manque à 15h30, la case dit « mesuré pendant la démo » plutôt qu'un chiffre approximatif.
