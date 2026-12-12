# Chapitre de référence : Léo, chapitre 4, option 1, avis « trop dur »

> Écrit à la main par head-of-story. Sert d'exemple dans les prompts (variable `exemple_reference`) et d'étalon pour les évaluations.
> Situation : `data/situations/leo-ch4.json`. Choix : « Descendre par la trappe ». Avis : « trop dur » → niveau appliqué **CP_debut** (`data/niveaux.json`) : répliques de 2 à 4 mots, syllabes simples, graphèmes `ou` et `on` seulement, 10 cases, cartouches de 35 mots maximum, police enfant 24 pt.
> Tom est co-lecteur (`co_lecteurs: ["Tom"]`) : ses répliques suivent les mêmes règles.

## Le chapitre en planches de BD (format de sortie du Rédacteur et de l'Adaptateur)

3 pages, 10 cases (une illustration par case), cartouches lus par le parent, bulles lues par Léo et Tom. Aucun texte dans les images.

```json
{
  "titre": "Le tunnel aux perles d'or",
  "accroche": "Sous la trappe, quelqu'un ronfle…",
  "planches": [
    {
      "page": 1,
      "gabarit": "ouverture",
      "cases": [
        {
          "id": "c1",
          "scene": "Sous la tour du château, Tom tire l'anneau de fer d'une trappe qui s'ouvre sur un escalier de pierre plongeant dans le noir. Moustache saute sur la première marche, queue dressée. Tom brandit son bouclier rond en bois, prêt à foncer.",
          "cadrage": "plan_large",
          "personnages": [
            "Léo",
            "Tom",
            "Moustache"
          ],
          "illustration_id": "ill-c1",
          "cartouche": "Crac ! Tom tire l'anneau de fer. La trappe s'ouvre en grinçant. Dessous, un escalier plonge dans le noir. Ça sent la cave et le vieux fromage.",
          "bulles": [
            {
              "personnage": "Tom",
              "voix": "enfant",
              "lecteur": "Tom",
              "type": "cri",
              "texte": "On y va !"
            }
          ],
          "onomatopee": "CRAC"
        },
        {
          "id": "c2",
          "scene": "Léo reste en retrait au bord de la trappe, une main sur sa ceinture, il remonte ses lunettes rondes rouges sur son nez, sourcils levés, l'air de se poser mille questions. Tom, à côté, bombe le torse.",
          "cadrage": "plan_moyen",
          "personnages": [
            "Léo",
            "Tom"
          ],
          "illustration_id": "ill-c2",
          "cartouche": "Léo, lui, ne bouge pas. Un bon chevalier pose des questions avant de sauter dans un trou noir.",
          "bulles": [
            {
              "personnage": "Léo",
              "voix": "enfant",
              "lecteur": "Léo",
              "type": "parole",
              "texte": "C'est sûr, Tom ?"
            },
            {
              "personnage": "Tom",
              "voix": "enfant",
              "lecteur": "Tom",
              "type": "parole",
              "texte": "Sûr de sûr !"
            }
          ],
          "onomatopee": ""
        }
      ]
    },
    {
      "page": 2,
      "gabarit": "4-cases",
      "cases": [
        {
          "id": "c3",
          "scene": "En bas de l'escalier, Tom assis par terre, son bouclier tombé sur la tête comme un chapeau, grand sourire. Léo descend derrière lui avec une lanterne. Moustache regarde d'un air blasé.",
          "cadrage": "plan_moyen",
          "personnages": [
            "Léo",
            "Tom",
            "Moustache"
          ],
          "illustration_id": "ill-c3",
          "cartouche": "Tom dévale l'escalier… beaucoup trop vite. Il rate une marche. Il atterrit sur les fesses, le bouclier sur la tête comme un chapeau.",
          "bulles": [
            {
              "personnage": "Léo",
              "voix": "enfant",
              "lecteur": "Léo",
              "type": "parole",
              "texte": "Tom ! Tu as mal ?"
            },
            {
              "personnage": "Tom",
              "voix": "enfant",
              "lecteur": "Tom",
              "type": "parole",
              "texte": "Pas de bobo !"
            }
          ],
          "onomatopee": "PATATRAS"
        },
        {
          "id": "c4",
          "scene": "Un long tunnel de pierre entre de vieux tonneaux, éclairé par la lanterne. Tom se cache derrière son bouclier, Léo serre son épée en bois, les yeux grands ouverts.",
          "cadrage": "plan_large",
          "personnages": [
            "Léo",
            "Tom"
          ],
          "illustration_id": "ill-c4",
          "cartouche": "En bas, un long tunnel file sous le château, entre de vieux tonneaux. Soudain, un bruit énorme rebondit partout !",
          "bulles": [
            {
              "personnage": "Léo",
              "voix": "enfant",
              "lecteur": "Léo",
              "type": "chuchote",
              "texte": "Qui est là ?"
            }
          ],
          "onomatopee": "GRRRROOOU"
        },
        {
          "id": "c5",
          "scene": "Gros plan sur Tom, rouge comme une tomate, les mains sur son ventre, un quignon de pain qui dépasse de sa poche. Léo, derrière, lève sa lanterne, étonné.",
          "cadrage": "gros_plan",
          "personnages": [
            "Léo",
            "Tom"
          ],
          "illustration_id": "ill-c5",
          "cartouche": "Encore ce bruit ! Léo lève sa lanterne… Le bruit vient du ventre de Tom ! Tom devient rouge comme une tomate.",
          "bulles": [
            {
              "personnage": "Tom",
              "voix": "enfant",
              "lecteur": "Tom",
              "type": "parole",
              "texte": "C'est moi ! Pardon !"
            }
          ],
          "onomatopee": "GROOOU"
        },
        {
          "id": "c6",
          "scene": "Léo éclate de rire, la bouche grande ouverte qui montre sa dent en moins. À ses pieds, Moustache gratte la terre avec sa patte ; quelque chose brille par terre.",
          "cadrage": "plan_moyen",
          "personnages": [
            "Léo",
            "Moustache"
          ],
          "illustration_id": "ill-c6",
          "cartouche": "Léo éclate de rire : l'air siffle par le trou de sa dent. Mais Moustache ne rit pas. Il gratte la terre. Quelque chose brille…",
          "bulles": [],
          "onomatopee": "FIIIOU"
        }
      ]
    },
    {
      "page": 3,
      "gabarit": "4-cases",
      "cases": [
        {
          "id": "c7",
          "scene": "Gros plan sur la main de Léo qui tient une petite perle dorée à la lumière de la lanterne ; son visage émerveillé derrière ses lunettes rondes rouges.",
          "cadrage": "gros_plan",
          "personnages": [
            "Léo"
          ],
          "illustration_id": "ill-c7",
          "cartouche": "Une petite perle dorée ! Léo la reconnaît : la couronne de la Reine Dupuis en avait plein.",
          "bulles": [
            {
              "personnage": "Léo",
              "voix": "enfant",
              "lecteur": "Léo",
              "type": "cri",
              "texte": "Là, de l'or !"
            }
          ],
          "onomatopee": ""
        },
        {
          "id": "c8",
          "scene": "Une ligne de petites perles dorées file dans le tunnel vers le noir. Léo, accroupi, les ramasse et les glisse dans sa poche ; Tom croque son quignon de pain derrière lui.",
          "cadrage": "plongee",
          "personnages": [
            "Léo",
            "Tom"
          ],
          "illustration_id": "ill-c8",
          "cartouche": "Une autre perle. Puis une autre. Une vraie route de perles ! Léo les ramasse. Un chevalier prudent garde les preuves.",
          "bulles": [
            {
              "personnage": "Léo",
              "voix": "enfant",
              "lecteur": "Léo",
              "type": "parole",
              "texte": "Là ! Et là !"
            }
          ],
          "onomatopee": ""
        },
        {
          "id": "c9",
          "scene": "Au bout du tunnel, une petite porte ronde en bois, pas plus haute que Moustache, une plume noire et blanche posée sur le seuil. Moustache a le poil hérissé ; Léo tient la plume ; Tom lève le poing pour frapper.",
          "cadrage": "plan_moyen",
          "personnages": [
            "Léo",
            "Tom",
            "Moustache"
          ],
          "illustration_id": "ill-c9",
          "cartouche": "Les perles mènent à une petite porte ronde. Sur le seuil, une plume noire et blanche. Derrière, quelqu'un ronfle. Moustache miaule deux fois : non ! Mais Tom frappe déjà.",
          "bulles": [
            {
              "personnage": "Léo",
              "voix": "enfant",
              "lecteur": "Léo",
              "type": "parole",
              "texte": "On file, Tom ?"
            },
            {
              "personnage": "Tom",
              "voix": "enfant",
              "lecteur": "Tom",
              "type": "cri",
              "texte": "Toc, toc, toc !"
            }
          ],
          "onomatopee": "RRRR… PFIOU"
        },
        {
          "id": "c10",
          "scene": "La poignée de la petite porte ronde est en train de tourner. Léo et Tom, figés côte à côte, yeux écarquillés ; Moustache caché derrière les jambes de Léo. Lumière chaude de la lanterne, mystérieux mais pas effrayant.",
          "cadrage": "contre_plongee",
          "personnages": [
            "Léo",
            "Tom",
            "Moustache"
          ],
          "illustration_id": "ill-c10",
          "cartouche": "Trop tard ! Le ronflement s'arrête. Une grosse voix gronde : « QUI A PRIS MES PERLES ? » Et la poignée se met à tourner…",
          "bulles": [
            {
              "personnage": "Léo",
              "voix": "enfant",
              "lecteur": "Léo",
              "type": "chuchote",
              "texte": "Oh non…"
            }
          ],
          "onomatopee": ""
        }
      ]
    }
  ],
  "options_suite": [
    "Se cacher derrière les tonneaux",
    "Répondre : « Je suis le chevalier Léo ! »"
  ],
  "enigme": {
    "type": "code_secret",
    "consigne": "Léo a trouvé une plume noire et blanche. À qui est-elle ? Remplace chaque signe par sa lettre pour le savoir.",
    "contenu": "▲ = P     ★ = I     ● = E\n\nLe mot secret :   ▲   ★   ●\n\n_ _ _",
    "solution": "PIE : la pie, un oiseau noir et blanc qui adore tout ce qui brille."
  }
}
```

## Pourquoi c'est la qualité visée (grille d'étalonnage)

| Point | Ce que fait le chapitre |
|---|---|
| Choix respecté | Dès la première ligne, ils descendent par la trappe. Pas de détour, pas de « mais d'abord ». |
| Continuité | Trappe sous la tour, Moustache guide, couronne disparue : tout est repris. Rien ne contredit la mémoire (la Reine n'apparaît pas et ne sait toujours rien). Nouveaux faits utiles : la couronne avait des perles d'or ; Léo garde des perles et une plume dans sa poche. |
| Héros qui agit | Léo hésite (prudent), mais c'est lui qui trouve la piste, la suit, garde les preuves. Son caractère sert l'histoire au lieu de la freiner. |
| Proches qui ont du caractère | Tom fonce et provoque le cliffhanger en frappant ; Moustache miaule deux fois pour non (règle posée dans la fiche) ; Léo propose de filer, fidèle à sa prudence. |
| Humour | La chute de Tom avec le bouclier en chapeau ; le « monstre » qui est le ventre de Tom ; la dent qui siffle. |
| Cliffhanger | Une voix qui réclame « ses » perles et une poignée qui tourne : on veut la lettre suivante. |
| Mystère qui avance | Un indice (la plume), une énigme papier qui révèle « PIE » sans résoudre qui a pris la couronne. |
| Niveau CP_debut | 12 bulles de 2 à 4 mots (7 pour Léo, 5 pour Tom), syllabes simples (on, ou), prénoms en mots-étiquettes, mots-outils (c'est, qui, est, là). Chaque bulle est posée sur l'image du personnage qui parle : l'enfant sait quand lire. Les répliques sont des moments forts, pas du remplissage. |
| Plusieurs voix | Le parent lit les cartouches et fait les voix des adultes et animaux ; Léo et Tom (co-lecteur) lisent leurs bulles. |
| BD | Chaque case montre une action différente ; une case-choc par page (la trappe, la chute, la perle) ; onomatopées en mise en page ; la dernière case est le cliffhanger. |
| Pas de morale plaquée | La prudence de Léo n'est ni félicitée ni moquée : elle est montrée en action. |
| Âge | Frisson doux (noir, bruit, voix) désamorcé par l'humour ; aucune violence. |
| Options | Deux actions du héros, courtes, aussi tentantes l'une que l'autre (se cacher / se présenter). |
