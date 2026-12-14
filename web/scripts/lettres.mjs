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
function verifierPlacement(lettrage) {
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
        if (a.contains(b) || b.contains(a)) continue;
        const s = rect(b);
        if (Math.min(r.right, s.right) - Math.max(r.left, s.left) > 1 &&
            Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 1) {
          erreurs.push(contexte + " – chevauchement de " + nom(a) + " et " + nom(b));
        }
      }
    }
  };
  // Les repères sont tracés sur le dessin entier. Reproduire le recadrage object-fit: cover
  // pour contrôler ce qui est réellement visible sur la feuille ou dans le lecteur.
  const verifierDessin = (image, zones, textes, contexte) => {
    const cadre = rect(image);
    const zoom = Math.max(cadre.width / image.naturalWidth, cadre.height / image.naturalHeight);
    const largeur = image.naturalWidth * zoom, hauteur = image.naturalHeight * zoom;
    const [fx, fy] = getComputedStyle(image).objectPosition.split(" ").map(parseFloat);
    const gauche = cadre.left + (cadre.width - largeur) * fx / 100;
    const haut = cadre.top + (cadre.height - hauteur) * fy / 100;
    for (const [px, py, rayon] of zones) {
      const x = gauche + px * largeur / 100, y = haut + py * hauteur / 100;
      const r = rayon * largeur / 100;
      const zone = contexte + " – zone protégée (" + px + ", " + py + ")";
      if (Math.min(x - cadre.left, cadre.right - x, y - cadre.top, cadre.bottom - y) < r - 1) {
        erreurs.push(zone + " coupée par le cadrage");
      }
      for (const t of textes) {
        const b = rect(t);
        const distance = Math.hypot(Math.max(b.left - x, x - b.right, 0), Math.max(b.top - y, y - b.bottom, 0));
        if (distance < r - 1) erreurs.push(zone + " masquée par " + nom(t));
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
      dans(page, c, id);
      // Mesurer le contenu dans les axes de la case, y compris pour la dernière case inclinée.
      const rotation = c.style.transform;
      c.style.transform = "none";
      const dessin = c.querySelector(".case-image");
      const textes = [...c.querySelectorAll(".bulle, .repere, .queue, .onomatopee")]
        .filter((el) => getComputedStyle(el).display !== "none");
      const blocs = [...c.querySelectorAll(".cartouche, .case-image")];
      for (const el of blocs) dans(c, el, id);
      separer(blocs, id);
      for (const el of textes) dans(dessin, el, id);
      separer(textes, id);
      for (const bulle of c.querySelectorAll(".bulle")) {
        dans(bulle, bulle.querySelector(".texte"), id);
      }
      const img = dessin.querySelector("img");
      dans(dessin, img, id);
      verifierDessin(img, lettrage[c.dataset.id].zones, textes, id);
      c.style.transform = rotation;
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
    const lettrage = JSON.parse(await readFile(join(import.meta.dirname, "../data/lettrage", id + ".json"), "utf8"));
    const cases = chapitre.planches.flatMap((p) => p.cases);
    assert.equal(await page.locator(".case").count(), cases.length, id);
    assert.equal(await page.locator(".bulle").count(), cases.flatMap((c) => c.bulles ?? []).length, id);
    const feuilles = await page.locator(".page").count();
    assert.equal(feuilles, 4, id);
    // Tester aussi les largeurs où le texte de Nina et de Sacha pouvait prendre une ligne de plus.
    const ecrans = [280, 340, 350, 600, 660, 793, 794].map((largeur) => ["screen", largeur]);
    for (const [media, largeur] of [...ecrans, ["print", 794]]) {
      await page.setViewportSize({ width: largeur, height: 1123 });
      await page.emulateMedia({ media });
      await page.evaluate(async () => { await document.fonts.ready; });
      const problemes = await page.evaluate(verifierPlacement, lettrage);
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
