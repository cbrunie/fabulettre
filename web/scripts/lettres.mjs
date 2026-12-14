// Mesurer les lettres après chargement des polices. Avec --pdf, remplacer uniquement les PDF existants.
import assert from "node:assert/strict";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const lettres = join(import.meta.dirname, "../public/lettres");
const erreurs = [];
const pdfs = new Map();

// Cette fonction s'exécute dans le navigateur, pour l'écran puis pour l'impression.
function verifierPlacement() {
  const erreurs = [];
  const rect = (el) => el.getBoundingClientRect();
  const nom = (el) => el.dataset.id || el.classList[0];
  const dans = (zone, element, contexte) => {
    const z = rect(zone), e = rect(element);
    if (!e.width || !e.height || e.left < z.left - 1 || e.right > z.right + 1 ||
        e.top < z.top - 1 || e.bottom > z.bottom + 1) {
      erreurs.push(contexte + " – " + nom(element) + " hors de " + nom(zone));
    }
  };
  const separer = (elements, contexte) => {
    for (const [i, a] of elements.entries()) {
      const r = rect(a);
      for (const b of elements.slice(i + 1)) {
        const s = rect(b);
        if (Math.min(r.right, s.right) - Math.max(r.left, s.left) > 1 &&
            Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 1) {
          erreurs.push(contexte + " – chevauchement de " + nom(a) + " et " + nom(b));
        }
      }
    }
  };
  for (const [i, page] of document.querySelectorAll(".page").entries()) {
    const n = "page " + (i + 1);
    if (page.scrollHeight > page.clientHeight + 1 || page.scrollWidth > page.clientWidth + 1) erreurs.push(n + " trop grande");
    const cases = [...page.querySelectorAll(".case")];
    separer([...cases, ...page.querySelectorAll(".legende, .pied, .jeu-bas, .retour, .option")], n);
    for (const c of cases) {
      const id = n + " " + c.dataset.id;
      dans(c.closest(".grille"), c, id);
      const blocs = [...c.querySelectorAll(".cartouche, .bulle, .case-image")];
      separer(blocs, id);
      for (const el of [...blocs, ...c.querySelectorAll(".repere, .onomatopee, img")]) dans(c, el, id);
      for (const repere of c.querySelectorAll(".repere")) {
        separer([repere, ...blocs.filter((el) => !el.contains(repere))], id);
      }
    }
    const enigme = page.querySelector(".enigme");
    if (enigme) {
      const blocs = [...enigme.querySelectorAll("p, .reponse-enigme")];
      for (const el of blocs) dans(enigme, el, n);
      separer([...blocs, enigme.querySelector(".badge-enigme")], n);
    }
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) erreurs.push("défilement horizontal");
  return erreurs;
}

const navigateur = await chromium.launch({ channel: "chrome" });
try {
  const page = await navigateur.newPage({ locale: "fr-FR" });
  for (const entree of await readdir(lettres, { withFileTypes: true })) {
    if (!entree.isDirectory()) continue;
    const id = entree.name;
    const dossier = join(lettres, id);
    const fichiers = await readdir(dossier);
    if (!fichiers.includes("index.html")) continue;
    await page.goto(pathToFileURL(join(dossier, "index.html")).href);
    await page.evaluate(() => Promise.all(Array.from(document.images, (img) => img.decode())));
    const chapitre = JSON.parse(await readFile(join(dossier, "chapter.json"), "utf8"));
    const cases = chapitre.planches.flatMap((p) => p.cases);
    assert.equal(await page.locator(".case").count(), cases.length, id);
    assert.equal(await page.locator(".bulle").count(), cases.flatMap((c) => c.bulles ?? []).length, id);
    const feuilles = await page.locator(".page").count();
    assert.equal(feuilles, 4, id);
    for (const [media, largeur] of [["screen", 280], ["screen", 340], ["screen", 600], ["screen", 794], ["print", 794]]) {
      await page.setViewportSize({ width: largeur, height: 1123 });
      await page.emulateMedia({ media });
      await page.evaluate(async () => { await document.fonts.ready; });
      const problemes = await page.evaluate(verifierPlacement);
      for (const pb of problemes) erreurs.push([id, media, largeur, pb].join(" "));
    }
    const fichier = fichiers.find((f) => f.endsWith(".pdf"));
    const exporter = fichier && process.argv.includes("--pdf");
    if (exporter) {
      // Chrome décompresse le WebP dans le PDF. Le JPEG lui permet de garder les dessins compressés.
      for (const img of await page.locator("img").all()) {
        const source = await img.getAttribute("src");
        const jpeg = await sharp(join(dossier, source))
          .resize({ width: 1100, withoutEnlargement: true })
          .jpeg({ quality: 87, mozjpeg: true }).toBuffer();
        await img.evaluate(async (el, data) => {
          el.src = "data:image/jpeg;base64," + data;
          await el.decode();
        }, jpeg.toString("base64"));
      }
    }
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    assert.equal(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length, feuilles, id);
    if (exporter) pdfs.set(join(dossier, fichier), pdf);
    console.log(id, cases.length, "cases,", feuilles, "pages A4");
  }
} finally {
  await navigateur.close();
}
assert.deepEqual(erreurs, [], "Erreurs de placement\n" + erreurs.join("\n"));
for (const [fichier, pdf] of pdfs) await writeFile(fichier, pdf);
