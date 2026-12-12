"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { euros, LIBELLE_AGENT, LIBELLE_CRITERE, LIBELLE_QUI, STATUTS, type Statut } from "@/lib/backoffice";
import type { DetailGeneration, HeroExporte, Remarque } from "@/lib/donnees";
import { INTENSITES } from "@/lib/catalogue";
import { LIBELLE_TON, type Ton } from "@/lib/gouts";
import { useBackoffice } from "@/lib/useBackoffice";

export default function Relecture({ d, histoireId, statutInitial, autres }: {
  d: DetailGeneration; histoireId: string; statutInitial: Statut; autres: { id: string; choix: string | null }[];
}) {
  const { index, chapitre, reglages } = d;
  const { etat, pret, decider } = useBackoffice();
  const [renvoi, setRenvoi] = useState(false);
  const [commentaire, setCommentaire] = useState("");
  const [verifie, setVerifie] = useState(false);
  const zone = useRef<HTMLTextAreaElement>(null);

  const decision = etat.decisions[index.id];
  const statut: Statut = etat.histoires[histoireId]?.statut ?? statutInitial;
  const ev = chapitre.evaluation;
  const iterations = chapitre.generation?.iterations ?? [];
  // Les remarques de la version retenue ; si elle n'en a pas, celles qui ont été corrigées en chemin.
  const remarquesFinales = ev?.remarques ?? [];
  const corrigees: (Remarque & { n: number })[] = iterations.flatMap((it) => it.remarques.map((r) => ({ ...r, n: it.n })));
  const sousLeMin = (ev?.score ?? 0) < reglages.score_min;

  return (
    <div className="bo-pile">
      <p className="bo-fil"><Link href="/backoffice">Histoires</Link> / Relecture</p>
      <div className="bo-entete">
        <div>
          <h1 className="bo-h1">Relire : {index.prenom}, chapitre {index.chapitre}</h1>
          <p className="bo-sous">{index.choix ? `Choix de l'enfant : ${index.choix}` : "Premier chapitre"} · {iterations.length} itération{iterations.length > 1 ? "s" : ""} · {euros(index.cout_eur)}</p>
        </div>
        <div className="bo-entete__actions">
          <Link className="bo-lien" href={`/backoffice/generation/${index.id}`}>Suivi de la génération</Link>
          {autres.map((a) => <Link key={a.id} className="bo-lien" href={`/backoffice/relecture/${a.id}`}>Autre choix{a.choix ? ` : ${a.choix}` : ""}</Link>)}
        </div>
      </div>

      <div className="bo-relecture">
        <article className="bo-lettre" aria-label="Aperçu du chapitre">
          <div className="damier" aria-hidden="true" />
          <header className="bo-lettre__tete">
            <p className="bo-lettre__num">Lettre {index.chapitre}</p>
            <h2 className="titre titre--contour bo-lettre__titre">{chapitre.titre}</h2>
            <p className="bo-lettre__accroche">{chapitre.accroche}</p>
          </header>
          {(chapitre.planches ?? []).map((p) => (
            <section key={p.page} className="bo-planche" aria-label={`Planche ${p.page}`}>
              <p className="bo-planche__num">Planche {p.page}{p.gabarit ? ` · ${p.gabarit}` : ""}</p>
              <div className="bo-cases">
                {p.cases.map((c) => (
                  <figure key={c.id} className="bo-case">
                    <div className="bo-case__image">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/generations/${index.id}/${c.illustration_id ?? `ill-${c.id}`}.png`} alt={c.scene ?? ""} width={768} height={576} loading="lazy" decoding="async" />
                      {c.onomatopee && <span className="bo-onomatopee">{c.onomatopee}</span>}
                      <span className="bo-case__id">{c.id}</span>
                    </div>
                    <figcaption className="bo-case__texte">
                      {c.cartouche && <p className="bo-cartouche">{c.cartouche}</p>}
                      {(c.bulles ?? []).map((b, k) => (
                        <p key={k} className={`bo-bulle ${b.voix === "enfant" ? "bo-bulle--enfant" : ""} bo-bulle--${b.type ?? "parole"}`}>
                          <span className="bo-bulle__qui">{b.personnage}{b.lecteur && b.lecteur !== b.personnage ? ` (lu par ${b.lecteur})` : ""}</span>
                          {b.texte}
                        </p>
                      ))}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          ))}
          {(chapitre.options_suite?.length ?? 0) > 0 && (
            <section className="bo-suite" aria-label="Choix de la suite">
              <p className="bo-planche__num">Et maintenant, que fait {index.prenom} ?</p>
              <ol>{chapitre.options_suite!.map((o) => <li key={o}>{o}</li>)}</ol>
            </section>
          )}
          {chapitre.enigme && (
            <section className="bo-enigme" aria-label="Message à décoder">
              <span className="etoile" aria-hidden="true">?</span>
              <div>
                <p><strong>{chapitre.enigme.consigne}</strong></p>
                <p className="bo-enigme__code">{chapitre.enigme.contenu}</p>
                <p className="bo-meta">Solution : {chapitre.enigme.solution}</p>
              </div>
            </section>
          )}
          <div className="damier" aria-hidden="true" />
        </article>

        <aside className="bo-panneau" aria-label="Score et décision">
          <DemandeFamille hero={d.hero} />
          <div className="bo-panneau__score">
            <span className="etoile-cadre bo-grande-etoile"><span className={`etoile ${sousLeMin ? "etoile--blanche" : ""}`}>{ev?.score ?? "–"}</span></span>
            <div>
              <p className="bo-h3">Score du Relecteur</p>
              <p className="bo-meta">minimum {reglages.score_min} · {sousLeMin ? "non atteint : à arbitrer" : "atteint"}</p>
            </div>
          </div>
          <div className="bo-criteres">
            {Object.entries(ev?.criteres ?? {}).map(([c, v]) => {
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
          <div className="bo-remarques">
            <p className="bo-remarques__agent">Remarques du Relecteur</p>
            {remarquesFinales.length ? (
              <ul>{remarquesFinales.map((r, k) => <li key={k}><strong>{LIBELLE_AGENT[r.agent_cible] ?? r.agent_cible} :</strong> {r.probleme}</li>)}</ul>
            ) : (
              <p className="bo-meta">Aucune sur la version retenue.</p>
            )}
            {corrigees.length > 0 && (
              <details className="bo-appels">
                <summary>{corrigees.length} remarques corrigées en chemin</summary>
                <ul className="bo-liste-simple">{corrigees.map((r, k) => <li key={k}>It. {r.n}, {LIBELLE_AGENT[r.agent_cible] ?? r.agent_cible} : {r.probleme}</li>)}</ul>
              </details>
            )}
          </div>

          <div className="bo-decision" aria-live="polite">
            {pret && decision ? (
              <>
                <p className="bo-h3">{decision.decision === "validee" ? "Chapitre validé" : "Renvoyé en génération"}</p>
                {decision.commentaire && <p className="bo-meta">« {decision.commentaire} »</p>}
                <p>Nouveau statut : <span className={`bo-statut bo-statut--${statut}`}>{STATUTS[statut].libelle}</span></p>
                <p className="bo-meta">Attend : {LIBELLE_QUI[STATUTS[statut].qui].toLowerCase()}, {STATUTS[statut].attente({ chapitre: index.chapitre }).toLowerCase()}.</p>
                <Link href="/backoffice" className="btn btn--petit btn--clair">Retour aux histoires</Link>
              </>
            ) : !renvoi ? (
              <>
                <label className="bo-verif">
                  <input type="checkbox" checked={verifie} onChange={(e) => setVerifie(e.target.checked)} />
                  <span>Aucun sujet à éviter présent dans la lettre (texte et images relus)</span>
                </label>
                <button type="button" className="btn btn--large" disabled={!verifie} aria-describedby={verifie ? undefined : "valider-aide"}
                  onClick={() => decider(index.id, histoireId, { decision: "validee" })}>Valider</button>
                {!verifie && <p id="valider-aide" className="bo-meta">Cochez la case ci-dessus pour pouvoir valider.</p>}
                <button type="button" className="btn btn--large btn--clair" onClick={() => { setRenvoi(true); window.setTimeout(() => zone.current?.focus(), 0); }}>Renvoyer en génération</button>
              </>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); if (commentaire.trim()) decider(index.id, histoireId, { decision: "renvoyee", commentaire: commentaire.trim() }); }}>
                <label htmlFor="commentaire" className="bo-h3">Ce que les agents doivent corriger</label>
                <textarea id="commentaire" ref={zone} className="bo-zone" rows={4} value={commentaire} maxLength={500}
                  placeholder="Ex. La case c3 fait trop peur pour un CP ; Tom doit garder son bouclier." onChange={(e) => setCommentaire(e.target.value)} />
                <div className="bo-decision__ligne">
                  <button className="btn btn--petit" disabled={!commentaire.trim()}>Renvoyer</button>
                  <button type="button" className="lien" onClick={() => setRenvoi(false)}>Annuler</button>
                </div>
              </form>
            )}
          </div>
          {index.mock && <p className="bo-note">Mode mock : textes et images de démonstration.</p>}
        </aside>
      </div>
    </div>
  );
}

const NR = "non renseigné";

/** Ce que la famille a demandé dans le formulaire (hero.preferences), sujets à éviter et intensité en tête. */
function DemandeFamille({ hero }: { hero: HeroExporte | null }) {
  const p = hero?.preferences ?? null;
  const intensite = p?.intensite ? INTENSITES.find((x) => x.id === p.intensite) : undefined;
  const ton = p?.ton?.principal ? LIBELLE_TON[p.ton.principal as Ton] ?? p.ton.principal : null;
  const ton2 = p?.ton?.secondaire ? LIBELLE_TON[p.ton.secondaire as Ton] ?? p.ton.secondaire : null;
  const aEviter = p?.a_eviter;
  return (
    <section className="bo-famille" aria-labelledby="famille-titre">
      <h2 id="famille-titre" className="bo-h3">Ce que la famille a demandé</h2>
      {!p && <p className="bo-meta">Héros sans fiche famille (histoire du brief) : chaque champ est non renseigné.</p>}
      <dl className="bo-famille__liste">
        <div className="bo-famille__ligne bo-famille__ligne--cle">
          <dt>Sujets à éviter</dt>
          <dd>{aEviter == null ? NR : aEviter.length ? (
            <span className="bo-famille__sujets">{aEviter.map((x) => <span key={x} className="pastille">{x}</span>)}</span>
          ) : "aucun coché"}</dd>
        </div>
        <div className="bo-famille__ligne bo-famille__ligne--cle">
          <dt>Intensité</dt>
          <dd>{intensite ? `${intensite.libelle} : ${intensite.aide?.toLowerCase()}` : p?.intensite ?? NR}</dd>
        </div>
        <div className="bo-famille__ligne">
          <dt>Niveau</dt>
          <dd>{hero?.niveau ?? NR}{hero?.niveau_description ? ` · ${hero.niveau_description}` : ""}
            {p?.alerte_niveau ? <strong className="bo-famille__alerte"> Alerte : la classe et la lecture ne collent pas, vérifier que le texte reste simple.</strong> : null}</dd>
        </div>
        <div className="bo-famille__ligne"><dt>Ton</dt><dd>{ton ? `${ton}${ton2 ? `, un peu de ${ton2.toLowerCase()}` : ""}` : NR}</dd></div>
        <div className="bo-famille__ligne"><dt>Grand rêve</dt><dd>{p?.mission ?? NR}</dd></div>
        <div className="bo-famille__ligne"><dt>Intérêts</dt><dd>{p?.interets?.length ? p.interets.join(", ") : NR}</dd></div>
        <div className="bo-famille__ligne"><dt>Compagnon</dt><dd>{p?.compagnon ? `${p.compagnon.nom ?? ""}${p.compagnon.espece ? ` (${p.compagnon.espece})` : ""}` : NR}</dd></div>
        <div className="bo-famille__ligne"><dt>Proches</dt><dd>{hero?.proches?.length ? hero.proches.map((x) => x.nom).join(", ") : NR}</dd></div>
      </dl>
    </section>
  );
}
