import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { deduireGouts, nettoyerInterets, type GoutsData } from "../lib/gouts.ts";

const gouts: GoutsData = JSON.parse(readFileSync(new URL("../data/gouts.json", import.meta.url), "utf-8"));

test("Timéo : ninjas, manga, humour puis mystère (persona du dossier jury)", () => {
  const r = deduireGouts(
    { q1: "dragons", q2: "toits", q4: "bandeau", q5: "chat", q6: "rigolo", q7: "grands_yeux",
      caractere: ["drole", "courageux"], mission: "mystere" },
    gouts, { prenom: "Timéo", classe: "CE2", intensite: "aventure" },
  );
  assert.equal(r.univers, "ninja");
  assert.equal(r.style_graphique, "manga");
  assert.equal(r.ton.principal, "humour");
  assert.equal(r.ton.secondaire, "mystere");
  assert.equal(r.ton.niveau_frisson, 1);
  assert.match(r.explication_parent, /^Timéo /);
  assert.ok(r.raisons.univers.length > 0);
});

test("l'exemple de data/gouts.json donne le résultat attendu par head-of-story", () => {
  const ex = (gouts as unknown as { exemple: { reponses: Record<string, string>; resultat: Record<string, any> } }).exemple;
  const rep = ex.reponses;
  // q3 (héros préféré) devient le trait « caractère » du parcours fusionné ; q8 et q9 sont coupées.
  const r = deduireGouts({ q1: rep.q1, q2: rep.q2, q4: rep.q4, q5: rep.q5, q6: rep.q6, q7: rep.q7, caractere: [rep.q3] }, gouts);
  assert.equal(r.univers, ex.resultat.univers);
  assert.equal(r.style_graphique, ex.resultat.style_graphique);
  assert.equal(r.ton.principal, ex.resultat.ton.principal);
  assert.equal(r.ton.niveau_frisson, ex.resultat.ton.niveau_frisson);
});

test("univers : le plus de points, puis q1 départage une égalité", () => {
  // fusées (espace 3) contre château (médiéval 2) + chevalier (médiéval 2) : médiéval gagne aux points.
  assert.equal(deduireGouts({ q1: "fusees", q2: "chateau", mission: "chevalier" }, gouts).univers, "medieval");
  // dragons (médiéval 3) contre Lune (espace 2) + rêveur (espace 1) : égalité 3-3, q1 l'emporte.
  assert.equal(deduireGouts({ q1: "dragons", q2: "lune", caractere: ["reveur"] }, gouts).univers, "medieval");
  assert.equal(deduireGouts({ q1: "fusees", q2: "chateau", caractere: ["reveur"] }, gouts).univers, "espace");
});

test("sans réponse de style, le style par défaut de l'univers", () => {
  assert.equal(deduireGouts({ q1: "fusees" }, gouts).style_graphique, "comic_us");
  assert.equal(deduireGouts({ q1: "dragons" }, gouts).style_graphique, "bd_europeenne");
});

test("q7 compte triple : il l'emporte sur un trait « rapide » (manga +1)", () => {
  const r = deduireGouts({ q1: "dragons", q7: "details", caractere: ["rapide"] }, gouts);
  assert.equal(r.style_graphique, "bd_europeenne");
  assert.equal(r.scores.style.bd_europeenne, 9);
});

test("égalité de ton : l'humour passe devant", () => {
  const r = deduireGouts({ caractere: ["drole", "malin"] }, gouts);
  assert.equal(r.ton.principal, "humour");
  assert.equal(r.ton.secondaire, "mystere");
});

test("frisson : plafonné par l'intensité du parent et à 1 en CP", () => {
  assert.equal(deduireGouts({ q6: "frisson" }, gouts).ton.niveau_frisson, 2);
  assert.equal(deduireGouts({ q6: "frisson" }, gouts, { classe: "CP" }).ton.niveau_frisson, 1);
  assert.equal(deduireGouts({ q6: "frisson" }, gouts, { intensite: "douce" }).ton.niveau_frisson, 0);
  assert.equal(deduireGouts({ q6: "non_merci" }, gouts, { intensite: "frissons" }).ton.niveau_frisson, 0);
});

test("fonction pure : mêmes entrées, même sortie, entrées intactes", () => {
  const rep = { q1: "fusees", caractere: ["drole"] };
  const copie = JSON.stringify(rep);
  assert.deepEqual(deduireGouts(rep, gouts), deduireGouts(rep, gouts));
  assert.equal(JSON.stringify(rep), copie);
});

test("intérêts : nettoyés, sans doublon, 3 au plus", () => {
  assert.deepEqual(nettoyerInterets(["les volcans"], "le foot, les Volcans et son lapin"), ["les volcans", "le foot", "son lapin"]);
  assert.deepEqual(nettoyerInterets([], "écris-moi à a@b.fr, 12 rue des Lilas"), ["écris-moi à", "rue des Lilas"]);
  assert.equal(nettoyerInterets(["a1", "b2", "c3", "d4"].map((s) => "le " + s)).length, 3);
});
