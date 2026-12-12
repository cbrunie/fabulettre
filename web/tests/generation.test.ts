import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { construireDeroule, remarqueHumaine, type DonneesGen } from "../components/generation-live/scenario.ts";

const timeo: DonneesGen = JSON.parse(
  readFileSync(new URL("../public/generations/timeo-ch1/iterations.json", import.meta.url), "utf-8"),
);

test("le déroulé de timeo-ch1 dure de 20 à 25 s et la jauge monte 68, 79, 87", () => {
  const d = construireDeroule(timeo, 6);
  assert.ok(d.duree >= 20000 && d.duree <= 25000, `durée ${d.duree} ms`);
  assert.deepEqual(d.final.scores, [68, 79, 87]);
  assert.equal(d.final.fini, true);
  assert.equal(d.final.cases, 6);
  assert.deepEqual(Object.values(d.final.etapes), ["fait", "fait", "fait", "fait"]);
});

test("les instants sont dans l'ordre et le deuxième tour ne redessine que la case citée", () => {
  const d = construireDeroule(timeo, 6);
  for (let k = 1; k < d.instants.length; k++) assert.ok(d.instants[k].t >= d.instants[k - 1].t);
  const retouches = d.instants.map((i) => i.etat.retouche).filter((r) => r !== null);
  assert.deepEqual([...new Set(retouches)], [0]);
  assert.deepEqual(d.final.versions, [1, 0, 0, 0, 0, 0]);
  // Le troisième tour ne rouvre pas « On imagine l'aventure ».
  const tour3 = d.instants.filter((i) => i.etat.tour === 3);
  assert.ok(tour3.every((i) => i.etat.etapes.imaginer === "fait"));
});

test("aucun mot technique dans ce que voit le parent", () => {
  const d = construireDeroule(timeo, 6);
  const textes = d.instants.flatMap((i) => [i.etat.annonce, i.etat.remarque ?? ""]).join(" ");
  for (const mot of ["agent", "IA", "mock", "pipeline", "modèle", "itération", "prompt", "—"]) {
    assert.ok(!new RegExp(`\\b${mot}\\b`, "i").test(textes), `« ${mot} » apparaît : ${textes}`);
  }
  assert.match(remarqueHumaine({ critere: "style_graphique", agent_cible: "dessinateur", probleme: "Case c1 : ombres trop dures." }), /^La case 1/);
});
