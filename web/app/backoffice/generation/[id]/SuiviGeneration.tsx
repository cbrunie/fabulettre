"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { duree, euros, LIBELLE_AGENT, LIBELLE_CRITERE } from "@/lib/backoffice";
import type { DetailGeneration, Iteration } from "@/lib/donnees";

interface EtatLive {
  statut?: string; agent?: string | null; iteration?: number; iterations_max?: number; scores?: number[];
  cout_eur?: number; cout_texte_eur?: number; cout_images_eur?: number; source?: string;
}

const CHAINE = ["scenariste", "redacteur", "adaptateur", "dessinateur", "relecteur", "archiviste"];
const LIBELLE_STATUT_GEN: Record<string, string> = {
  pret_a_relire: "Prête à relire", a_arbitrer: "À arbitrer par le gestionnaire", en_cours: "En cours",
};

export default function SuiviGeneration({ d }: { d: DetailGeneration }) {
  const { index, chapitre, appels, reglages } = d;
  const [live, setLive] = useState<EtatLive>((d.etat ?? {}) as EtatLive);

  // Rafraîchit l'état toutes les 2 s : en local, l'API lit out/<id>/etat.json pendant que le pipeline tourne.
  useEffect(() => {
    // L'export inclut déjà l'état de la génération dans la page.
    if (process.env.NEXT_PUBLIC_EXPORT_STATIQUE === "1") return;
    let actif = true;
    const tirer = async () => {
      for (const url of [`/api/etat/${index.id}`, `/generations/${index.id}/etat.json`]) {
        try {
          const r = await fetch(url, { cache: "no-store" });
          if (r.ok) { const e = (await r.json()) as EtatLive; if (actif) setLive(e); return; }
        } catch { /* source suivante */ }
      }
    };
    tirer();
    const t = window.setInterval(tirer, 2000);
    return () => { actif = false; window.clearInterval(t); };
  }, [index.id]);

  const iterations: Iteration[] = chapitre.generation?.iterations ?? [];
  const scores = live.scores?.length ? live.scores : iterations.map((it) => it.score);
  const enCours = live.statut === "en_cours" || (!!live.agent && live.statut !== "pret_a_relire" && live.statut !== "a_arbitrer");
  const agentActif = live.agent ?? null;
  const retenue = chapitre.generation?.iteration_retenue;

  // Découpe les appels d'IA par itération, dans l'ordre, grâce au nombre d'appels de chaque itération.
  const appelsParIt: typeof appels[] = [];
  let k = 0;
  for (const it of iterations) { appelsParIt.push(appels.slice(k, k + it.appels_ia)); k += it.appels_ia; }
  const appelsFinaux = appels.slice(k);

  return (
    <div className="bo-pile">
      <p className="bo-fil"><Link href="/backoffice">Histoires</Link> / Suivi de génération</p>
      <div className="bo-entete">
        <div>
          <h1 className="bo-h1">{index.prenom}, chapitre {index.chapitre}</h1>
          <p className="bo-sous">« {chapitre.titre} »{index.choix ? ` · choix de l'enfant : ${index.choix}` : ""}{index.avis ? ` · avis : ${index.avis.replace("_", " ")}` : ""}</p>
        </div>
        <div className="bo-entete__actions">
          <span className={`bo-statut bo-statut--${enCours ? "a_generer" : "a_relire"}`}>{enCours ? "En cours" : LIBELLE_STATUT_GEN[live.statut ?? index.statut] ?? index.statut}</span>
          {!enCours && <Link href={`/backoffice/relecture/${index.id}`} className="btn btn--petit">Relire le chapitre</Link>}
        </div>
      </div>

      <section className="bo-grille-3" aria-label="Où en est la génération">
        <div className="bo-tuile">
          <p className="bo-tuile__l">Agent actif</p>
          <p className="bo-tuile__v">{agentActif ? LIBELLE_AGENT[agentActif] ?? agentActif : "Aucun"}</p>
          <p className="bo-meta">{agentActif ? "travaille en ce moment" : "la boucle est terminée, le chapitre attend le gestionnaire"}</p>
        </div>
        <div className="bo-tuile">
          <p className="bo-tuile__l">Itération</p>
          <p className="bo-tuile__v">{live.iteration ?? iterations.length} / {live.iterations_max ?? reglages.iterations_max}</p>
          <p className="bo-meta">score minimum {reglages.score_min}, itération retenue {retenue ?? "–"}</p>
        </div>
        <div className="bo-tuile bo-tuile--jaune">
          <p className="bo-tuile__l">Coût cumulé</p>
          <p className="bo-tuile__v">{euros(live.cout_eur ?? index.cout_eur)}</p>
          <p className="bo-meta">texte {euros(live.cout_texte_eur ?? index.cout_texte_eur)} · images {euros(live.cout_images_eur ?? index.cout_images_eur)}</p>
          <p className="bo-meta">{index.images_reutilisees} images reprises du cache, {euros(index.economie_cache_eur)} évités</p>
        </div>
      </section>

      <ol className="bo-chaine" aria-label="Chaîne d'agents">
        {CHAINE.map((a) => (
          <li key={a} className={`bo-chaine__agent${agentActif === a ? " bo-chaine__agent--actif" : ""}${!enCours ? " bo-chaine__agent--fait" : ""}`}>
            {LIBELLE_AGENT[a]}
          </li>
        ))}
      </ol>

      <section className="bo-carte" aria-labelledby="courbe-titre">
        <div className="bo-carte__tete">
          <h2 id="courbe-titre" className="bo-h2">Score par itération</h2>
          <p className="bo-meta">{scores.join(" → ")} · {duree(index.duree_s)} · {index.appels_ia} appels d&apos;IA</p>
        </div>
        <Courbe scores={scores} min={reglages.score_min} max={reglages.iterations_max} retenue={retenue} />
      </section>

      <section aria-labelledby="iterations-titre" className="bo-pile">
        <h2 id="iterations-titre" className="bo-h2">Itérations et remarques du Relecteur</h2>
        {iterations.map((it, j) => {
          const parAgent = groupe(it.remarques);
          const delta = j > 0 ? it.score - iterations[j - 1].score : null;
          return (
            <article key={it.n} className={`bo-iteration${it.n === retenue ? " bo-iteration--retenue" : ""}`}>
              <header className="bo-iteration__tete">
                <span className={`bo-score ${it.score >= reglages.score_min ? "bo-score--ok" : ""}`}>{it.score}</span>
                <div>
                  <h3 className="bo-h3">Itération {it.n}{it.n === retenue ? " · retenue" : ""}</h3>
                  <p className="bo-meta">
                    {delta != null && <strong>{delta >= 0 ? "+" : ""}{delta} pts · </strong>}
                    {euros(it.cout_eur)} (texte {euros(it.cout_texte_eur ?? 0)}, images {euros(it.cout_images_eur ?? 0)}) · {it.appels_ia} appels · {duree(it.duree_s)}
                    {it.images_reutilisees ? ` · ${it.images_reutilisees} images du cache` : ""}
                  </p>
                </div>
              </header>
              <div className="bo-criteres">
                {Object.entries(it.criteres).map(([c, v]) => {
                  const [lib, max] = LIBELLE_CRITERE[c] ?? [c, 10];
                  return (
                    <div key={c} className="bo-critere">
                      <span>{lib}</span>
                      <span className="bo-critere__barre"><span style={{ width: `${(v / max) * 100}%` }} className={v / max < .6 ? "bas" : ""} /></span>
                      <span className="bo-critere__v">{v}/{max}</span>
                    </div>
                  );
                })}
              </div>
              {Object.keys(parAgent).length > 0 ? (
                <div className="bo-remarques">
                  {Object.entries(parAgent).map(([agent, rs]) => (
                    <div key={agent} className="bo-remarques__groupe">
                      <p className="bo-remarques__agent">Pour le {LIBELLE_AGENT[agent] ?? agent}</p>
                      <ul>
                        {rs.map((r, m) => (
                          <li key={m}><strong>{r.probleme}</strong>{r.correction && <> → {r.correction}</>}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {it.agents_relances.length > 0 && <p className="bo-meta">Relancés : {it.agents_relances.map((a) => LIBELLE_AGENT[a] ?? a).join(", ")}</p>}
                </div>
              ) : (
                <p className="bo-meta">Aucune remarque : le score minimum est atteint.</p>
              )}
              {appelsParIt[j]?.length > 0 && (
                <details className="bo-appels">
                  <summary>{appelsParIt[j].length} appels d&apos;IA</summary>
                  <ul>
                    {appelsParIt[j].map((a, m) => (
                      <li key={m}><span>{LIBELLE_AGENT[a.agent] ?? a.agent}</span><span>{a.type}{a.images ? ` · ${a.images} image${a.images > 1 ? "s" : ""}` : ""}</span><span>{euros(a.cout_eur ?? 0, 3)}</span></li>
                    ))}
                  </ul>
                </details>
              )}
            </article>
          );
        })}
        {appelsFinaux.length > 0 && (
          <p className="bo-meta">Après la boucle : {appelsFinaux.map((a) => `${LIBELLE_AGENT[a.agent] ?? a.agent} (${euros(a.cout_eur ?? 0, 3)})`).join(", ")}.</p>
        )}
      </section>
      {index.mock && <p className="bo-note">Génération en mode mock : textes et images de démonstration, coûts simulés avec les tarifs configurés.</p>}
    </div>
  );
}

function groupe(rs: Iteration["remarques"]) {
  const g: Record<string, Iteration["remarques"]> = {};
  for (const r of rs) (g[r.agent_cible] ??= []).push(r);
  return g;
}

function Courbe({ scores, min, max, retenue }: { scores: number[]; min: number; max: number; retenue?: number }) {
  const n = Math.max(max, scores.length, 2);
  const L = 1000, H = 260, g = 48, d = 40, h = 28, b = 36;
  const x = (i: number) => g + 24 + (i * (L - g - d - 48)) / (n - 1);
  const y = (s: number) => h + ((100 - s) * (H - h - b)) / 100;
  const pts = scores.map((s, i) => `${x(i)},${y(s)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${L} ${H}`} className="bo-courbe" role="img" aria-label={`Scores : ${scores.join(", ")} ; minimum ${min}`}>
      {[0, 50, 100].map((s) => (
        <g key={s}>
          <line x1={g} x2={L - d} y1={y(s)} y2={y(s)} stroke="#ECEAE4" strokeWidth="2" />
          <text x={g - 10} y={y(s) + 5} textAnchor="end" fontSize="15" fill="#6d6a63">{s}</text>
        </g>
      ))}
      <rect x={g} y={y(100)} width={L - g - d} height={y(min) - y(100)} fill="#18C8D0" opacity=".16" />
      <line x1={g} x2={L - d} y1={y(min)} y2={y(min)} stroke="#04070A" strokeWidth="2.5" strokeDasharray="8 6" />
      <text x={g + 8} y={y(min) - 8} fontSize="14" fontWeight="600">score minimum {min}</text>
      {Array.from({ length: n }, (_, i) => (
        <text key={i} x={x(i)} y={H - 6} textAnchor="middle" fontSize="15" fill="#4a4843">itération {i + 1}</text>
      ))}
      <polyline points={pts} fill="none" stroke="#FF5F00" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      {scores.map((s, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(s)} r={i + 1 === retenue ? 24 : 21} fill={s >= min ? "#FCDB01" : "#fff"} stroke="#04070A" strokeWidth="4" />
          <text x={x(i)} y={y(s) + 7} textAnchor="middle" fontSize="19" fontWeight="800">{s}</text>
        </g>
      ))}
    </svg>
  );
}
