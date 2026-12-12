# Dossier jury : cible, personas et QCM d'entrée

| Fichier | Contenu |
|---|---|
| `dossier-jury.md` | Cible sourcée (8-9 ans), persona enfant (Timéo, 8 ans, CE2), 3 segments de parents, QCM d'entrée en 12 questions, réglages par niveau N1-N4, prix recommandé, objections du jury, sources |
| `fiche_heros.schema.json` | Schéma JSON de la fiche produite par le QCM (format riche, côté formulaire) |
| `exemple_fiche_timeo.json` | Exemple de fiche QCM, validé contre le schéma |
| `exemple_hero_contrat_timeo.json` | Le même héros au format **Hero** de `docs/CONTRATS.md`, utilisable par le pipeline |

Tous les personas et prénoms sont fictifs. Aucune donnée d'enfant réel.

## Du QCM au contrat Hero

La fiche QCM est plus riche que le contrat Hero v1. Le passage de l'une à l'autre est mécanique :

| Fiche QCM | Contrat Hero |
|---|---|
| `id_heros` | `id` (slug) |
| `prenom`, `age`, `classe` | idem ; `niveau` = `classe` |
| `niveau_lecture.description` | `niveau_description` |
| `apparence` + `objet_fetiche` | `apparence` (phrase) et `signes_distinctifs` |
| `caractere` (2 traits) | `caractere` (phrase) |
| `compagnon` + `proches` | `proches` |
| `univers.code`, `style_graphique.code` | `univers`, `style_graphique` (`bd_euro` → `bd_europeenne`) |
| `lecteurs` (enfants autres que le héros) | `co_lecteurs` |
| `a_eviter`, `intensite`, `mission`, `prompt_reference_visuel` | pas encore dans le contrat : à ajouter via `team/memory/decisions.md` si l'équipe les veut |
