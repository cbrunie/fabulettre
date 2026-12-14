<p align="center">
  <a href="https://fabulettre.vercel.app/"><img src="docs/readme/fabulettre.svg" alt="Fabulettre" width="460"></a>
</p>

<p align="center">
  <a href="docs/BRIEF.md"><img src="docs/readme/hypersphere.svg" alt="#1 Hackathon Hypersphere — AI Agents for Good 2026" width="270"></a>
</p>

<h1 align="center">La lettre dont l’enfant est le héros</h1>

<p align="center">
  <strong>Chaque semaine, une BD à son nom dans sa boîte aux lettres.</strong><br>
  Le parent lit le récit, l’enfant lit les bulles de son héros et choisit la suite.
</p>

<p align="center">
  <a href="https://fabulettre.vercel.app/"><strong>Découvrir la démo</strong></a> ·
  <a href="https://fabulettre.vercel.app/inscription?demo">Créer un héros</a> ·
  <a href="https://fabulettre.vercel.app/backoffice/generation/leo-ch4">Suivre les agents</a> ·
  <a href="#lancer-en-local">Lancer en local</a>
</p>

<p align="center">
  <img src="docs/readme/nina.webp" width="49%" alt="Dans le grenier de Mamie Rose, Nina tend la main vers une malle pendant que Malo tient l’échelle.">
  <img src="docs/readme/ines.webp" width="49%" alt="Dans le vaisseau, Inès et Lina découvrent un hologramme de Papi Jo projeté par un petit robot.">
</p>

<p align="center">
  <em>Nina, chapitre 1 · Le carnet secret de Mamie Rose</em> &nbsp; / &nbsp;
  <em>Inès, chapitre 7 · Le robot qui faisait des crêpes</em>
</p>

Fabulettre est un feuilleton en douze lettres pour donner le goût de la lecture aux enfants de 6 à 12 ans. Les agents IA écrivent et illustrent chaque chapitre en tenant compte du choix de l’enfant, de son niveau de lecture et des indices laissés dans les lettres précédentes.

Nous avons remporté le **hackathon Hypersphere « AI Agents for Good »** à Toulouse le 12 décembre 2026 avec notre réponse au [défi de G2M Solutions](docs/BRIEF.md).

## L’application en images

**Créer le héros.** Le parent précise le niveau de lecture et les sujets à éviter. Les réponses de l’enfant à des questions comme « Plutôt dragons ou fusées ? » guident le choix de l’univers et du style de dessin. Dans le [formulaire de démo](https://fabulettre.vercel.app/inscription?demo), sélectionnez **Voir la carte de Timéo** pour explorer ses réponses.

<p align="center">
  <img src="docs/captures/niveau-lecture.png" width="30%" alt="Le parent indique que Timéo, en CE2, lit des phrases courtes et se fatigue vite.">
  <img src="docs/captures/choix-univers.png" width="30%" alt="Timéo choisit les dragons parmi les univers proposés sur mobile.">
  <img src="docs/captures/carte-timeo.png" width="34%" alt="La carte de Timéo présente son portrait, son univers ninja, son style manga et son compagnon Pistache.">
</p>

**Suivre la création d’une lettre.** L’atelier montre les cases de la BD et les corrections en cours. Dans le [backoffice](https://fabulettre.vercel.app/backoffice/generation/leo-ch4), l’équipe suit le score et le coût de chaque version avant de relire le chapitre.

<p align="center">
  <img src="docs/captures/atelier-lettre.png" width="388" alt="L’atelier affiche six cases illustrées de Léo. Après le deuxième essai, il reste deux phrases à raccourcir.">
  <img src="docs/captures/suivi-leo.png" width="404" alt="Le backoffice affiche les coûts simulés et les trois scores du chapitre de Léo, 66, 79 puis 88 sur 100.">
</p>

## Quelle lettre Léo recevra-t-il ?

Léo a 6 ans. Dans sa BD, il est chevalier et sa maîtresse est la reine Dupuis. La couronne a disparu ! À la fin du chapitre 3, son chat Moustache l’a guidé jusqu’à une trappe sous la tour du château. **Choisissez la suite pour lire le chapitre 4.**

- [Descendre par la trappe](https://fabulettre.vercel.app/exemples/leo-ch4) — *Le tunnel aux perles d’or* ([PDF](web/public/lettres/leo-ch4/lettre-leo-ch4.pdf))
- [Prévenir d’abord la Reine](https://fabulettre.vercel.app/exemples/leo-ch4-opt2) — *Le sourcil de la Reine* ([PDF](web/public/lettres/leo-ch4-opt2/lettre-leo-ch4-option2.pdf))

Sur la dernière page, l’enfant résout une énigme, coche une des deux pistes ou invente la sienne. Il peut aussi indiquer si la lettre était trop facile ou trop difficile.

## Comment les agents adaptent la lettre

Léo a coché « trop dur » sur sa dernière lettre. Dans le [suivi du chapitre 4](https://fabulettre.vercel.app/backoffice/generation/leo-ch4), le Relecteur repère « mystérieusement » dans une bulle destinée à un élève de CP et demande des répliques de deux à quatre mots. Au dernier passage, seul le texte change et les sept dessins sont réutilisés.

Parmi les [agents](src/fabulettre/pipeline.py), le Gardien du héros vérifie que Léo reste reconnaissable d’une case à l’autre. L’Archiviste conserve les indices et les questions en suspens pour la semaine suivante. Si aucune version n’atteint le seuil de qualité après les corrections, l’équipe examine la meilleure proposition.

**Limites du prototype.** La démo en ligne rejoue des générations enregistrées avec des personnages fictifs. Les scores et les coûts affichés sont simulés. Les décisions de relecture restent dans le navigateur et le bouton de renvoi ne relance pas encore les agents.

## Lancer en local

### Explorer le site et le backoffice

Le site Next.js contient déjà les exemples. Avec Node.js 22.18 ou plus récent, lancez ces commandes depuis la racine du dépôt.

```bash
cd web
npm ci
npm run dev
```

Ouvrez [le site](http://localhost:3000), [le formulaire de démo](http://localhost:3000/inscription?demo) ou [le backoffice](http://localhost:3000/backoffice).

### Livrer une copie statique

Depuis `web/`, lancez `npm test` puis `npm run build:static`. Publiez le contenu de `web/out/` à la racine du serveur HTTP. La CI fournit aussi l’archive `fabulettre-static`. Les six lettres, les illustrations WebP et les polices sont incluses. Le suivi du backoffice affiche la dernière génération enregistrée.

Les PNG d’origine sont dans Git LFS. Seule la mise à jour des illustrations nécessite ces fichiers. Voir [l’import et la vérification du livrable](web/README.md#livrer-le-site-statique).

### Générer une lettre sans clé API

Ouvrez un terminal à la racine du dépôt. Le générateur nécessite Python 3.11 ou plus récent.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -e .
python -m fabulettre generate --situation leo-ch4 --mock
```

Ouvrez `out/leo-ch4/lettre.html`. Le mode `--mock` utilise du texte et des images de test. Le même dossier contient le chapitre (`chapter.json`) et le détail des corrections (`iterations.json`).

- Pour tester l’autre choix, ajoutez `--choix 2` à la commande de génération. Le résultat apparaît dans `out/leo-ch4-option2/`.
- Pour afficher le premier résultat dans le backoffice, lancez `python scripts/export_web.py leo-ch4`. Cette commande remplace l’exemple correspondant dans `web/public/generations/`.
- Pour utiliser les API, copiez [`.env.example`](.env.example) dans `.env`, renseignez `ANTHROPIC_API_KEY` et `GEMINI_API_KEY`, puis retirez `--mock`. Ces appels peuvent être facturés.

## Pour aller plus loin

[Parcours d’inscription](web/docs/parcours.md) · [Formats de données](docs/CONTRATS.md) · [Évaluations](evals/README.md) · [Organisation de l’équipe](CLAUDE.md) · [Crédits](docs/CREDITS.md) · [Licence MIT du code](LICENSE)

## Contributeurs

<p align="center">
  <a href="https://github.com/aymaneprojects"><img src="https://avatars.githubusercontent.com/u/181950936?s=128" width="54" height="54" alt="@aymaneprojects"></a>
  <a href="https://github.com/cbrunie"><img src="https://avatars.githubusercontent.com/u/32908034?s=128" width="54" height="54" alt="@cbrunie"></a>
  <a href="https://github.com/enzogogo6-hub"><img src="https://avatars.githubusercontent.com/u/363978984?s=128" width="54" height="54" alt="@enzogogo6-hub"></a>
  <a href="https://www.linkedin.com/in/madxence/"><img src="docs/readme/madxence.svg" width="54" height="54" alt="Madxence sur LinkedIn"></a>
  <a href="https://github.com/yousseframiyahyaoui-png"><img src="https://avatars.githubusercontent.com/u/281266438?s=128" width="54" height="54" alt="@yousseframiyahyaoui-png"></a>
</p>

<p align="center">
  <a href="https://github.com/aymaneprojects">@aymaneprojects</a> ·
  <a href="https://github.com/cbrunie">@cbrunie</a> ·
  <a href="https://github.com/enzogogo6-hub">@enzogogo6-hub</a> ·
  <a href="https://www.linkedin.com/in/madxence/">Madxence (LinkedIn)</a> ·
  <a href="https://github.com/yousseframiyahyaoui-png">@yousseframiyahyaoui-png</a>
</p>
