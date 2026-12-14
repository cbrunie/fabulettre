# Fabulettre — la lettre dont l’enfant est le héros

🏆 **Projet gagnant du hackathon Hypersphere « AI Agents for Good »**<br>
[Défi G2M Solutions](docs/BRIEF.md) · Toulouse, le 12 décembre 2026

Pour donner le goût de la lecture aux 6 à 12 ans, nous avons imaginé un feuilleton en douze lettres. Chaque semaine, l’enfant trouve **une BD à son nom dans sa boîte aux lettres**. Le parent lit le récit, l’enfant lit les bulles de son héros et choisit la suite. Des agents IA écrivent et illustrent le prochain chapitre en fonction de son choix et de son niveau de lecture.

**[Découvrir la démo](https://fabulettre.vercel.app/)** · [Créer un héros](https://fabulettre.vercel.app/inscription?demo) · [Suivre les agents](https://fabulettre.vercel.app/backoffice/generation/leo-ch4) · [Lancer en local](#lancer-en-local)

## Quelle lettre Léo recevra-t-il ?

Léo a 6 ans. Dans sa BD, il est chevalier et sa maîtresse est la reine Dupuis. La couronne a disparu ! À la fin du chapitre 3, son chat Moustache l’a guidé jusqu’à une trappe sous la tour du château. **Choisissez ce que fait Léo pour lire le chapitre 4.**

| [Descendre par la trappe](https://fabulettre.vercel.app/exemples/leo-ch4) | [Prévenir d’abord la Reine](https://fabulettre.vercel.app/exemples/leo-ch4-opt2) |
| :---: | :---: |
| [![Léo examine une perle d’or à la lueur d’une lanterne.](web/public/lettres/leo-ch4/ill-c7.webp)](https://fabulettre.vercel.app/exemples/leo-ch4) | [![La reine Dupuis et Léo examinent une plume noire et blanche.](web/public/lettres/leo-ch4-opt2/ill-c7.webp)](https://fabulettre.vercel.app/exemples/leo-ch4-opt2) |
| [Le tunnel aux perles d’or · PDF](web/public/lettres/leo-ch4/lettre-leo-ch4.pdf) | [Le sourcil de la Reine · PDF](web/public/lettres/leo-ch4-opt2/lettre-leo-ch4-option2.pdf) |

Sur la dernière des quatre pages, l’enfant résout une énigme, coche une des deux pistes ou invente la sienne. Il peut aussi indiquer si la lettre était trop facile ou trop difficile.

## De la création du héros à la relecture

« Plutôt dragons ou fusées ? » Les réponses de l’enfant guident le choix de l’univers, du compagnon et du style de la BD. Le parent précise le niveau de lecture et les sujets à éviter. Dans le [formulaire de démo](https://fabulettre.vercel.app/inscription?demo), sélectionnez **Voir la carte de Timéo** pour explorer une fiche déjà remplie.

<p align="center">
  <a href="https://fabulettre.vercel.app/inscription?demo"><img src="docs/captures/choix-univers.png" width="25%" alt="Sur mobile, Timéo choisit les dragons plutôt que les fusées."></a>
  <a href="https://fabulettre.vercel.app/backoffice/generation/leo-ch4"><img src="docs/captures/suivi-leo.png" width="71%" alt="Suivi du chapitre 4 de Léo dans le backoffice. Le score simulé passe de 66 à 79 puis à 88 sur 100."></a>
</p>

Léo, lui, a coché « trop dur » sur sa dernière lettre. Dans le [suivi du chapitre 4](https://fabulettre.vercel.app/backoffice/generation/leo-ch4), le Relecteur repère « mystérieusement » dans une bulle destinée à un élève de CP et demande des répliques de deux à quatre mots. Au dernier passage, seul le texte change et les sept dessins sont réutilisés.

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
