# Carnet de product-engineer

Apprentissages, prompts qui marchent, pièges rencontrés. Ajouter en bas, une ligne datée par entrée.


- 2026-12-12 : stack web = Next.js 16 + TS dans `web/`, 3 dépendances d'exécution. TypeScript 7 (natif) est sorti : rester en `typescript@5` pour Next. `npm test` = `node --test tests/*.test.ts` (Node 22.18+ exécute le TS ; imports avec extension `.ts`, d'où `allowImportingTsExtensions`). La fonction pure reçoit `gouts.json` en paramètre, pas d'import JSON dans les fichiers testés.
- 2026-12-12 : piège de build Next/Turbopack : un `fs.readFile(path.join(process.cwd(), ..., variable))` dans une route trace tout le projet. Lire `../out` avec `/*turbopackIgnore: true*/` et laisser le client se rabattre sur `/generations/<id>/etat.json`.
- 2026-12-12 : captures Playwright (`web/scripts/captures.mjs`) : passer le proxy HTTPS à `chromium.launch` pour charger Google Fonts ; en capture pleine page, rendre statiques les éléments `position: sticky` sinon ils apparaissent au milieu de l'image ; tuer le `next-server` enfant (pas seulement `npm`) avant de relancer, sinon l'ancien build reste servi sans CSS.
- 2026-12-12 : UX formulaire : boutons longs en Archivo 125 % passent sur deux lignes à 390 px (passer à 100 % et 16 px sous 480 px) ; espace insécable avant « ! ? : » (helper `fr`) ; éviter les accords genrés (« lit sans aide » au lieu de « lit seul ») ; les touches 1-9 choisissent une carte.
- 2026-12-12 : le mock du pipeline donne le même titre et les mêmes bulles aux deux choix de leo-ch4 (« On y va ! » après « Prévenir la Reine ») : signalé au CTO, ce n'est pas un bug du backoffice.
- 2026-12-12 : budget temps du formulaire : 17 écrans ≈ 291 s ; toute nouvelle question doit en remplacer une.
