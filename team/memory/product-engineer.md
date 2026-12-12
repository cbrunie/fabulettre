# Carnet de product-engineer

Apprentissages, prompts qui marchent, pièges rencontrés. Ajouter en bas, une ligne datée par entrée.


- 2026-12-12 : stack web = Next.js 16 + TS dans `web/`, 3 dépendances d'exécution. TypeScript 7 (natif) est sorti : rester en `typescript@5` pour Next. `npm test` = `node --test tests/*.test.ts` (Node 22.18+ exécute le TS ; imports avec extension `.ts`, d'où `allowImportingTsExtensions`). La fonction pure reçoit `gouts.json` en paramètre, pas d'import JSON dans les fichiers testés.
- 2026-12-12 : piège de build Next/Turbopack : un `fs.readFile(path.join(process.cwd(), ..., variable))` dans une route trace tout le projet. Lire `../out` avec `/*turbopackIgnore: true*/` et laisser le client se rabattre sur `/generations/<id>/etat.json`.
- 2026-12-12 : captures Playwright (`web/scripts/captures.mjs`) : passer le proxy HTTPS à `chromium.launch` pour charger Google Fonts ; en capture pleine page, rendre statiques les éléments `position: sticky` sinon ils apparaissent au milieu de l'image ; tuer le `next-server` enfant (pas seulement `npm`) avant de relancer, sinon l'ancien build reste servi sans CSS.
- 2026-12-12 : UX formulaire : boutons longs en Archivo 125 % passent sur deux lignes à 390 px (passer à 100 % et 16 px sous 480 px) ; espace insécable avant « ! ? : » (helper `fr`) ; éviter les accords genrés (« lit sans aide » au lieu de « lit seul ») ; les touches 1-9 choisissent une carte.
- 2026-12-12 : le mock du pipeline donne le même titre et les mêmes bulles aux deux choix de leo-ch4 (« On y va ! » après « Prévenir la Reine ») : signalé au CTO, ce n'est pas un bug du backoffice.
- 2026-12-12 : budget temps du formulaire : 17 écrans ≈ 291 s ; toute nouvelle question doit en remplacer une.
- 2026-12-12 : v2 du formulaire (issue #22). `gh issue create` passe par GraphQL, bloqué ici : créer l'issue avec `gh api repos/<owner>/<repo>/issues -f title=... -f "labels[]=..."`.
- 2026-12-12 : couleurs « qui répond » : parent bleu #1E4FD8 + texte blanc (6,6:1), enfant orange + texte encre (6,6:1, jamais blanc), ensemble crème. Sur fond coloré, `button { color: inherit }` rend le texte des puces blanc sur blanc : fixer `color: var(--encre)` sur tout composant à fond blanc. Sélection lisible partout = puce encre + coche jaune, carte jaune + coche.
- 2026-12-12 : un choix déduit (intensité depuis q6) ne doit jamais écraser un choix explicite du parent : drapeau `intensite_choisie` + fonction pure `intensiteApresQ6` testée.
- 2026-12-12 : « Modifier » depuis la carte : un état `depuisCarte` (et sa ref pour le minuteur d'avance auto) ramène à la carte après la correction ; bouton « Garder ce choix » sur les écrans qui avancent seuls.
- 2026-12-12 : un faux visuel (aplat + damier) en attendant les images ressemble à une image cassée : mieux vaut ne rien afficher et garder l'id dans l'appel. Le badge de touche clavier doit aller en bas à droite, sinon il chevauche le libellé.
- 2026-12-12 : Playwright est installé en global (`NODE_PATH=/opt/node22/lib/node_modules node scripts/captures.mjs --v2 http://localhost:3100`). Accepter les `confirm()` avec `page.on("dialog", d => d.accept())`.
