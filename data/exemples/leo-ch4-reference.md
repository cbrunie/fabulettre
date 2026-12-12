# Chapitre de référence : Léo, chapitre 4, option 1, avis « trop dur »

> Écrit à la main par head-of-story. Sert d'exemple dans les prompts (variable `exemple_reference`) et d'étalon pour les évaluations.
> Situation : `data/situations/leo-ch4.json`. Choix : « Descendre par la trappe ». Avis : « trop dur » → niveau appliqué **CP_debut** (`data/niveaux.json`) : répliques de 2 à 4 mots, syllabes simples, graphèmes `ou` et `on` seulement, 4 illustrations, police enfant 24 pt.
> Tom est co-lecteur (`co_lecteurs: ["Tom"]`) : ses répliques suivent les mêmes règles.

## Le chapitre (format du Rédacteur / de l'Adaptateur)

```json
{
  "titre": "Le tunnel aux perles d'or",
  "accroche": "Sous la trappe, quelqu'un ronfle…",
  "blocs": [
    {
      "voix": "parent",
      "texte": "Crac ! Tom tire l'anneau de fer. La trappe s'ouvre en grinçant. Dessous, un escalier de pierre plonge dans le noir. Ça sent la cave et le vieux fromage. Hop ! Moustache saute sur la première marche, la queue dressée comme un drapeau. Tom lève son bouclier et crie :"
    },
    {
      "voix": "enfant",
      "personnage": "Tom",
      "lecteur": "Tom",
      "texte": "On y va !"
    },
    {
      "voix": "parent",
      "texte": "Léo, lui, ne bouge pas. Il remonte ses lunettes rouges sur son nez. Un bon chevalier pose des questions avant de sauter dans un trou noir. Il demande :"
    },
    {
      "voix": "enfant",
      "personnage": "Léo",
      "texte": "C'est sûr, Tom ?"
    },
    {
      "voix": "enfant",
      "personnage": "Tom",
      "lecteur": "Tom",
      "texte": "Sûr de sûr !"
    },
    {
      "voix": "parent",
      "texte": "Et Tom dévale l'escalier… beaucoup trop vite. Il rate une marche. Patatras ! Il atterrit sur les fesses, le bouclier sur la tête comme un chapeau. Léo prend la lanterne et descend derrière lui, une marche après l'autre."
    },
    {
      "voix": "enfant",
      "personnage": "Léo",
      "texte": "Tom ! Tu as mal ?"
    },
    {
      "voix": "enfant",
      "personnage": "Tom",
      "lecteur": "Tom",
      "texte": "Pas de bobo !"
    },
    {
      "voix": "parent",
      "texte": "En bas, un long tunnel file sous le château, entre de vieux tonneaux. La lanterne fait danser des ombres sur les murs. Soudain : GRRRROOOU ! Un bruit énorme rebondit partout. Tom se cache derrière son bouclier. Léo serre son épée en bois :"
    },
    {
      "voix": "enfant",
      "personnage": "Léo",
      "texte": "Qui est là ?"
    },
    {
      "voix": "parent",
      "texte": "Encore : GRRRROOOU ! Léo lève sa lanterne. Le bruit vient du ventre de Tom ! Tom devient rouge comme une tomate. Il sort son quignon de pain."
    },
    {
      "voix": "enfant",
      "personnage": "Tom",
      "lecteur": "Tom",
      "texte": "C'est moi ! Pardon !"
    },
    {
      "voix": "parent",
      "texte": "Léo éclate de rire, et l'air siffle par le trou de sa dent : fiiiou ! Mais Moustache ne rit pas. Il gratte la terre avec sa patte. Quelque chose brille : une petite perle dorée. Léo la reconnaît. La couronne de la Reine Dupuis en avait plein !"
    },
    {
      "voix": "enfant",
      "personnage": "Léo",
      "texte": "Là, de l'or !"
    },
    {
      "voix": "parent",
      "texte": "Un peu plus loin, une autre perle. Puis une autre. Une vraie petite route de perles s'enfonce dans le noir. Léo les ramasse et les glisse dans sa poche. Un chevalier prudent garde les preuves."
    },
    {
      "voix": "enfant",
      "personnage": "Léo",
      "texte": "Là ! Et là !"
    },
    {
      "voix": "parent",
      "texte": "Les perles mènent à une petite porte ronde, pas plus haute que Moustache. Sur le seuil, Léo trouve une plume noire et blanche. Il la garde aussi. Derrière la porte, quelqu'un ronfle : Rrrr, pfiou ! Rrrr, pfiou ! Moustache hérisse ses poils et miaule deux fois. Deux fois, ça veut dire non."
    },
    {
      "voix": "enfant",
      "personnage": "Léo",
      "texte": "On file, Tom ?"
    },
    {
      "voix": "parent",
      "texte": "Mais Tom ne réfléchit jamais longtemps. Il lève le poing et frappe :"
    },
    {
      "voix": "enfant",
      "personnage": "Tom",
      "lecteur": "Tom",
      "texte": "Toc, toc, toc !"
    },
    {
      "voix": "enfant",
      "personnage": "Léo",
      "texte": "Non ! Chut, Tom !"
    },
    {
      "voix": "parent",
      "texte": "Trop tard. Le ronflement s'arrête net. Derrière la porte, une grosse voix gronde : « QUI A PRIS MES PERLES ? » Ses perles ? Mais ce sont celles de la Reine ! Lentement, très lentement, la poignée se met à tourner…"
    }
  ],
  "illustrations": [
    {
      "id": "ill-1",
      "apres_bloc": 1,
      "scene": "Sous la tour du château, la trappe ouverte. Tom, bouclier rond en bois levé, prêt à foncer ; Moustache saute sur la première marche, queue dressée ; Léo en retrait, une main sur sa ceinture, sourcils levés derrière ses lunettes rondes rouges, l'air de se poser mille questions."
    },
    {
      "id": "ill-2",
      "apres_bloc": 7,
      "scene": "En bas de l'escalier de pierre, Tom assis par terre, le bouclier rond en bois tombé sur la tête comme un chapeau, grand sourire. Léo, lanterne à la main, se penche vers lui. Moustache, assis, regarde la scène d'un air blasé."
    },
    {
      "id": "ill-3",
      "apres_bloc": 15,
      "scene": "Dans le tunnel entre de vieux tonneaux, Léo accroupi ramasse une perle dorée à la lumière de la lanterne, sourire qui montre sa dent en moins. Une ligne de petites perles brillantes file vers le noir. Tom croque son quignon de pain derrière lui."
    },
    {
      "id": "ill-4",
      "apres_bloc": 21,
      "scene": "Une petite porte ronde en bois au bout du tunnel, la poignée en train de tourner. Léo et Tom figés, yeux grands ouverts, Léo tient une plume noire et blanche ; Moustache le poil hérissé. Ambiance mystérieuse mais pas effrayante : lumière chaude de la lanterne."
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
| Niveau CP_debut | 12 répliques de 2 à 4 mots (7 pour Léo, 5 pour Tom), syllabes simples (on, ou), prénoms en mots-étiquettes, mots-outils (c'est, qui, est, là). Chaque réplique est annoncée par le récit (« il demande : ») pour que l'enfant sache quand lire. Les répliques sont des moments forts, pas du remplissage. |
| Plusieurs voix | Le parent lit le récit et fait les voix des adultes et animaux ; Léo et Tom (co-lecteur) lisent leurs répliques. |
| Pas de morale plaquée | La prudence de Léo n'est ni félicitée ni moquée : elle est montrée en action. |
| Âge | Frisson doux (noir, bruit, voix) désamorcé par l'humour ; aucune violence. |
| Options | Deux actions du héros, courtes, aussi tentantes l'une que l'autre (se cacher / se présenter). |
