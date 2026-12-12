import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { aDesReponses, construireFiche, EXEMPLE_TIMEO, ETAT_VIDE, intensiteApresQ6, niveauContrat, slug } from "../lib/fiche.ts";
import type { GoutsData } from "../lib/gouts.ts";

const gouts: GoutsData = JSON.parse(readFileSync(new URL("../data/gouts.json", import.meta.url), "utf-8"));
const CHAMPS_HERO = ["id", "prenom", "age", "classe", "niveau", "niveau_description", "apparence",
  "signes_distinctifs", "caractere", "proches", "univers", "style_graphique", "co_lecteurs"];

test("Timéo produit un Hero et une ChapterRequest conformes à docs/CONTRATS.md", () => {
  const f = construireFiche(EXEMPLE_TIMEO, gouts);
  assert.equal(f.situation_id, "timeo-ch1");
  for (const c of CHAMPS_HERO) assert.ok(c in f.hero, `champ Hero manquant : ${c}`);
  const h = f.hero as any;
  assert.equal(h.niveau, "CE2");
  assert.equal(h.univers, "ninja");
  assert.equal(h.style_graphique, "manga");
  assert.ok(h.proches.some((p: any) => p.nom === "Pistache"));
  assert.ok(h.signes_distinctifs.length >= 1 && h.signes_distinctifs.length <= 3);
  const r = f.requete as any;
  assert.equal(r.chapitre_numero, 1);
  assert.equal(r.memoire, null);
  assert.deepEqual(r.options_proposees, []);
  assert.equal(r.choix, null);
  assert.equal(r.avis, null);
  assert.deepEqual(r.reglages, { score_min: 80, iterations_max: 3 });
});

test("les corrections du parent l'emportent sur la déduction", () => {
  const f = construireFiche({ ...EXEMPLE_TIMEO, corrections: { univers: "espace", style_graphique: "comic_us" } }, gouts);
  assert.equal((f.hero as any).univers, "espace");
  assert.equal((f.hero as any).style_graphique, "comic_us");
});

test("niveau : en cas de doute, le plus bas, et alerte au gestionnaire", () => {
  assert.deepEqual(niveauContrat("CE2", "N2"), { niveau: "CE2", alerte: false });
  assert.deepEqual(niveauContrat("CM1", "N1"), { niveau: "CE1", alerte: true });
  assert.deepEqual(niveauContrat("CP", "N4"), { niveau: "CP", alerte: true });
});

test("état vide : une fiche valide quand même (valeurs par défaut)", () => {
  const f = construireFiche(ETAT_VIDE, gouts);
  assert.equal((f.hero as any).niveau, "CE2");
  assert.ok(["medieval", "espace", "ninja", "aventure", "vie_quotidienne"].includes((f.hero as any).univers));
});

test("slug sans accents ni espaces", () => {
  assert.equal(slug("Timéo"), "timeo");
  assert.equal(slug("  Zoé-Lou "), "zoe-lou");
  assert.equal(slug("!!"), "heros");
});

test("q6 préremplit l'intensité tant que le parent ne l'a pas choisie, et ne l'écrase plus ensuite", () => {
  assert.equal(intensiteApresQ6({ intensite: "aventure", intensite_choisie: false }, "non_merci"), "douce");
  assert.equal(intensiteApresQ6({ intensite: "aventure", intensite_choisie: false }, "frisson"), "frissons");
  assert.equal(intensiteApresQ6({ intensite: "douce", intensite_choisie: true }, "rigolo"), "douce");
  assert.equal(intensiteApresQ6({ intensite: "douce", intensite_choisie: true }, "frisson"), "douce");
});

test("aDesReponses : vide au départ, vrai dès le prénom", () => {
  assert.equal(aDesReponses(ETAT_VIDE), false);
  assert.equal(aDesReponses({ ...ETAT_VIDE, prenom: "Zélie" }), true);
  assert.equal(aDesReponses(EXEMPLE_TIMEO), true);
});
