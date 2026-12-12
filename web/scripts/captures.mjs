// Parcours complet du formulaire et du backoffice avec Playwright (Chromium), en mobile (390 px) et en desktop (1440 px).
// Usage : npm start (port 3000), puis : node scripts/captures.mjs [http://localhost:3000]
// Écrit les captures dans docs/captures/ et affiche le temps de chaque étape.
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const BASE = process.argv.slice(2).find((a) => a.startsWith("http")) ?? "http://localhost:3000";
const DOSSIER = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "docs", "captures");
mkdirSync(DOSSIER, { recursive: true });

const PROXY = process.env.HTTPS_PROXY || process.env.https_proxy;
const navigateur = await chromium.launch({ proxy: PROXY ? { server: PROXY, bypass: "localhost,127.0.0.1" } : undefined });

async function capture(page, nom, pleine = false) {
  await page.waitForTimeout(350); // fin des transitions (< 300 ms)
  // En pleine page, les éléments collants se répéteraient au milieu de l'image : on les rend statiques.
  const style = pleine ? await page.addStyleTag({ content: ".ins-tete,.ins-barre{position:static!important}" }) : null;
  await page.screenshot({ path: path.join(DOSSIER, `${nom}.png`), fullPage: pleine });
  if (style) await style.evaluate((n) => n.remove());
  console.log("  capture", nom);
}

async function formulaire(format, viewport) {
  const ctx = await navigateur.newContext({ viewport, deviceScaleFactor: 1, locale: "fr-FR", hasTouch: format === "mobile", isMobile: format === "mobile" });
  const page = await ctx.newPage();
  const erreurs = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  const p = (n) => `${format}-form-${n}`;
  const t0 = Date.now();

  await page.goto(`${BASE}/inscription`, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  await capture(page, p("00-accueil"));
  await page.getByRole("button", { name: "Créer le héros" }).click();

  await page.getByLabel("Prénom du héros").fill("Zélie");
  await page.getByRole("radio", { name: "Elle" }).click();
  await capture(page, p("01-prenom"));
  await page.getByRole("button", { name: "Continuer" }).click();

  await capture(page, p("02-age"));
  await page.getByRole("radio", { name: "7 ans" }).click();
  await page.waitForSelector('[data-etape="niveau"]');
  await capture(page, p("03-niveau"));
  await page.getByRole("radio", { name: /phrases courtes/ }).click();

  await page.waitForSelector('[data-etape="cheveux"]');
  await page.getByRole("radio", { name: "bouclés" }).click();
  await page.getByRole("radio", { name: "roux" }).click();
  await page.getByRole("radio", { name: "claire", exact: true }).click();
  await capture(page, p("04-cheveux"));
  await page.getByRole("button", { name: "Continuer" }).click();

  await page.waitForSelector('[data-etape="signes"]');
  await page.getByRole("button", { name: /lunettes rondes/ }).click();
  await capture(page, p("05-signes"));
  await page.getByRole("button", { name: /taches de rousseur/ }).click(); // 2e choix : avance seule

  await page.waitForSelector('[data-etape="relais"]');
  await capture(page, p("06-relais"));
  await page.getByRole("button", { name: "On y va" }).click();

  const enfant = [
    ["q1", /fusées/i, "07-dragons-fusees"],
    ["q2", /Lune/, "08-cachette"],
  ];
  for (const [id, choix, nom] of enfant) {
    await page.waitForSelector(`[data-etape="${id}"]`);
    await capture(page, p(nom));
    await page.getByRole("radio", { name: choix }).click();
  }
  await page.waitForSelector('[data-etape="caractere"]');
  await page.getByRole("button", { name: /Drôle/ }).click();
  await capture(page, p("09-caractere"));
  await page.getByRole("button", { name: /Curieux/ }).click();

  for (const [id, choix, nom] of [
    ["q4", /casque/i, "10-sac"],
    ["q5", /chien-robot/i, "11-compagnon"],
    ["q6", /Rigolo/, "12-monstre"],
    ["q7", /couleurs qui claquent/, "13-dessin"],
    ["mission", /Explorer/, "14-reve"],
  ]) {
    await page.waitForSelector(`[data-etape="${id}"]`);
    await capture(page, p(nom));
    await page.getByRole("radio", { name: choix }).click();
  }
  await page.waitForSelector('[data-etape="passions"]');
  await page.getByRole("button", { name: /volcans/ }).click();
  await page.getByLabel(/Autre chose/).fill("les crocodiles");
  await capture(page, p("15-passions"));
  await page.getByRole("button", { name: "Continuer" }).click();

  await page.waitForSelector('[data-etape="proches"]');
  await page.getByRole("button", { name: /Papi/ }).click();
  await page.getByRole("button", { name: /Son frère/ }).click();
  await page.getByLabel(/Nom ou surnom \(Son frère\)/).fill("Hector");
  await page.getByText("lit aussi ses répliques").click();
  await capture(page, p("16-proches"), true);
  await page.getByRole("button", { name: "Continuer" }).click();

  await page.waitForSelector('[data-etape="eviter"]');
  await page.getByRole("button", { name: "Le noir" }).click();
  await capture(page, p("17-eviter"));
  await page.getByRole("button", { name: "Voir sa carte de héros" }).click();

  await page.waitForSelector('[data-etape="fin"]');
  await capture(page, p("18-carte-heros"), true);
  await page.getByRole("button", { name: "Changer" }).first().click();
  await capture(page, p("19-changer-univers"));
  await page.getByRole("button", { name: "Fermer" }).click();
  await page.getByLabel(/Je suis le parent/).check();
  await page.getByRole("button", { name: "Terminer la fiche du héros" }).click();
  await page.getByText("Pour la démo").click();
  await capture(page, p("20-fiche-prete"), true);

  const duree = ((Date.now() - t0) / 1000).toFixed(1);
  const json = await page.locator(".ins-json pre").textContent();
  const fiche = JSON.parse(json);
  console.log(`  ${format} : parcours automatisé en ${duree} s ; héros ${fiche.hero.id}, univers ${fiche.hero.univers}, style ${fiche.hero.style_graphique}, co_lecteurs ${JSON.stringify(fiche.hero.co_lecteurs)}`);

  // Reprise : on recharge la page, l'accueil propose de reprendre.
  await page.reload({ waitUntil: "networkidle" });
  await capture(page, p("21-reprise"));
  if (erreurs.length) console.log("  ERREURS console :", erreurs);
  await ctx.close();
  return fiche;
}

async function timeo(viewport) {
  const ctx = await navigateur.newContext({ viewport, locale: "fr-FR" });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/inscription`, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Remplir avec Timéo (exemple)" }).click();
  await page.waitForSelector('[data-etape="fin"]');
  await capture(page, "desktop-form-22-timeo", true);
  await ctx.close();
}

async function backoffice(format, viewport) {
  const ctx = await navigateur.newContext({ viewport, locale: "fr-FR", isMobile: format === "mobile", hasTouch: format === "mobile" });
  const page = await ctx.newPage();
  const erreurs = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  const p = (n) => `${format}-bo-${n}`;
  await page.goto(`${BASE}/backoffice`, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  await capture(page, p("01-histoires"), true);
  await page.getByRole("button", { name: /Lettre à relire/ }).click();
  await capture(page, p("02-filtre-a-relire"));
  await page.goto(`${BASE}/backoffice/generation/leo-ch4`, { waitUntil: "networkidle" });
  await capture(page, p("03-generation"), true);
  await page.goto(`${BASE}/backoffice/relecture/leo-ch4`, { waitUntil: "networkidle" });
  await capture(page, p("04-relecture"), format === "desktop");
  await page.getByLabel(/Aucun sujet à éviter/).check();
  await page.getByRole("button", { name: "Valider" }).click();
  await capture(page, p("05-validee"));
  await page.goto(`${BASE}/backoffice/relecture/nina-ch1`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Renvoyer en génération" }).click();
  await page.getByLabel("Ce que les agents doivent corriger").fill("Malo doit garder son doudou lapin dans la case c4.");
  await capture(page, p("06-renvoi-commentaire"));
  await page.getByRole("button", { name: "Renvoyer", exact: true }).click();
  await page.goto(`${BASE}/backoffice`, { waitUntil: "networkidle" });
  await capture(page, p("07-statuts-changes"), true);
  await page.goto(`${BASE}/backoffice/couts`, { waitUntil: "networkidle" });
  await capture(page, p("08-couts"), true);
  if (erreurs.length) console.log("  ERREURS console :", erreurs);
  await ctx.close();
}

/** Captures mobiles des écrans corrigés en v2 (retours du panel et du jury). */
async function v2() {
  const ctx = await navigateur.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: "fr-FR", hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.accept());
  const c = (n, pleine = true) => capture(page, `mobile-v2-${n}`, pleine);
  await page.goto(`${BASE}/inscription`, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  // Rechargement dès l'écran 1 : le prénom est repris.
  await page.getByRole("button", { name: "Créer le héros" }).click();
  await page.getByLabel("Prénom du héros").fill("Zélie");
  await page.reload({ waitUntil: "networkidle" });
  await c("01-accueil-reprise-donnees");
  await page.getByRole("button", { name: /Reprendre avec Zélie/ }).click();
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.waitForSelector('[data-etape="age"]');
  await page.getByRole("radio", { name: "7 ans" }).click();
  await page.waitForSelector('[data-etape="niveau"]');
  await c("02-niveau-parent-bleu", false);
  await page.goto(`${BASE}/inscription`, { waitUntil: "networkidle" });
  // Démo Timéo, puis écran « éviter » et carte.
  await page.getByRole("button", { name: /Remplir avec Timéo/ }).click();
  await page.waitForSelector('[data-etape="fin"]');
  await page.getByRole("button", { name: "Modifier les sujets à éviter et l'intensité" }).click();
  await page.waitForSelector('[data-etape="eviter"]');
  await page.getByRole("button", { name: "Le noir" }).click();
  await page.getByRole("radio", { name: /Douce/ }).click();
  await c("03-eviter-selection");
  await page.getByRole("button", { name: "Revenir à la carte" }).click();
  await page.waitForSelector('[data-etape="fin"]');
  // q6 modifiée depuis la carte : l'intensité « Douce » choisie par le parent reste.
  await page.getByRole("button", { name: "Changer" }).nth(2).click();
  await page.getByRole("button", { name: /Revoir la question/ }).click();
  await page.waitForSelector('[data-etape="q6"]');
  await c("04-enfant-garder-ce-choix", false);
  await page.getByRole("radio", { name: /frisson/i }).first().click();
  await page.waitForSelector('[data-etape="fin"]');
  await c("05-carte-heros");
  await page.getByLabel(/Je suis le parent/).check();
  await page.getByRole("button", { name: "Terminer la fiche du héros" }).click();
  await c("06-fin-parent", false);
  await page.getByText("Pour la démo").click();
  await c("07-fin-pour-la-demo");
  await page.goto(`${BASE}/backoffice/relecture/timeo-ch1`, { waitUntil: "networkidle" });
  await page.locator(".bo-panneau").scrollIntoViewIfNeeded();
  await page.locator(".bo-panneau").screenshot({ path: path.join(DOSSIER, "mobile-v2-08-relecture-famille.png") });
  console.log("  capture mobile-v2-08-relecture-famille");
  await page.goto(`${BASE}/backoffice/couts`, { waitUntil: "networkidle" });
  await c("09-couts-mock", false);
  await ctx.close();
}

if (process.argv.includes("--v2")) { await v2(); await navigateur.close(); process.exit(0); }

console.log("Formulaire, mobile 390 px");
await formulaire("mobile", { width: 390, height: 844 });
console.log("Formulaire, desktop 1440 px");
await formulaire("desktop", { width: 1440, height: 900 });
await timeo({ width: 1440, height: 900 });
console.log("Backoffice, desktop puis mobile");
await backoffice("desktop", { width: 1440, height: 900 });
await backoffice("mobile", { width: 390, height: 844 });
await navigateur.close();
