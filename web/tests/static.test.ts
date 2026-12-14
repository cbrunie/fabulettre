import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Manifeste } from "../lib/illustrations.ts";
import { AGES, CARACTERES, CHEVEUX_FORMES, INTENSITES, MISSIONS, NIVEAUX, PASSIONS, SIGNES, TYPES_PROCHES } from "../lib/catalogue.ts";
import { STYLES, TONS, UNIVERS } from "../lib/gouts.ts";

const publicDir = join(import.meta.dirname, "../public");
const manifeste: Manifeste = JSON.parse(readFileSync(join(publicDir, "img/form/manifest.json"), "utf8"));
// Comparaison sensible à la casse, y compris sur macOS.
const fichiers = new Set(readdirSync(publicDir, { recursive: true, encoding: "utf8" }).map((f) => f.replaceAll("\\", "/")));

function verifierWebp(nom: string) {
  assert.ok(fichiers.has(nom), `Fichier absent de public/ ou casse différente : ${nom}`);
  const image = readFileSync(join(publicDir, nom));
  assert.equal(image.toString("ascii", 0, 4), "RIFF", nom);
  assert.equal(image.toString("ascii", 8, 12), "WEBP", nom);
}

test("toutes les illustrations du manifeste sont livrées en WebP, y compris les poses de Léo", () => {
  for (const [id, { fichier, recadre }] of Object.entries(manifeste)) {
    verifierWebp(fichier.startsWith("/") ? fichier.slice(1) : `img/form/${fichier}`);
    if (recadre) {
      assert.equal(recadre.length, 4, id);
      assert.ok(recadre.every((n) => n >= 0 && n <= 1) && recadre[2] > 0 && recadre[3] > 0, id);
    }
  }
});

test("les choix du formulaire ont une entrée dans le manifeste", () => {
  const groupes = {
    cheveux: CHEVEUX_FORMES, signe: SIGNES, niveau: NIVEAUX, intensite: INTENSITES, mission: MISSIONS,
    proche: TYPES_PROCHES, caractere: CARACTERES, passion: PASSIONS,
    age: AGES, style: STYLES, ton: TONS, univers: UNIVERS,
  };
  for (const [groupe, choix] of Object.entries(groupes)) {
    for (const option of choix) {
      const id = `${groupe}-${typeof option === "object" ? option.id : option}`;
      assert.ok(manifeste[id], id);
    }
  }
  for (const id of ["accueil-hero", "relais-hero", "fin-hero", "vitrine-hero", "perso-leo-montre", "scene-leo-2"]) {
    assert.ok(manifeste[id], id);
  }
});

test("chaque lettre utilise les cases et les polices livrées avec le site", () => {
  const css = readFileSync(join(publicDir, "fonts/fonts.css"), "utf8");
  for (const [, police] of css.matchAll(/url\(([^)]+)\)/g)) assert.ok(fichiers.has(`fonts/${police}`), police);
  for (const id of ["leo-ch4", "leo-ch4-opt2", "nina-ch1", "ines-ch7", "sacha-ch2", "timeo-ch1"]) {
    const dossier = `lettres/${id}`;
    const html = readFileSync(join(publicDir, dossier, "index.html"), "utf8");
    const chapitre = JSON.parse(readFileSync(join(publicDir, dossier, "chapter.json"), "utf8"));
    const cases = chapitre.planches.flatMap((p: { cases: { illustration_id: string }[] }) => p.cases.map((c) => `${c.illustration_id}.webp`));
    assert.ok(cases.length > 0, id);
    assert.deepEqual([...html.matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]), cases, id);
    for (const image of cases) verifierWebp(`${dossier}/${image}`);
    assert.ok(html.includes("../../fonts/fonts.css"), id);
    assert.doesNotMatch(html, /fonts\.googleapis\.com|file:\/\/|\/Users\//);
  }
});
