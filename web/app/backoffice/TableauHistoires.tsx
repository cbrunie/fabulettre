"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  dateCourte, LIBELLE_QUI, LIBELLE_UNIVERS_BO, ORDRE_STATUTS, STATUTS,
  type LigneHistoire, type Qui, type Statut,
} from "@/lib/backoffice";
import { useBackoffice } from "@/lib/useBackoffice";
import { EMOJI_UNIVERS } from "@/lib/catalogue";

export default function TableauHistoires({ lignes }: { lignes: LigneHistoire[] }) {
  const { etat, pret, changerStatut, reinitialiser } = useBackoffice();
  const [filtre, setFiltre] = useState<Statut | "tous">("tous");
  const [qui, setQui] = useState<Qui | null>(null);

  const vues = useMemo(() => lignes.map((l) => {
    const o = etat.histoires[l.id];
    return { ...l, statut: o?.statut ?? l.statut, relances: o?.relances ?? l.relances, journal: o?.journal ?? [] };
  }), [lignes, etat]);

  const parStatut = (s: Statut) => vues.filter((v) => v.statut === s).length;
  const parQui = (q: Qui) => vues.filter((v) => STATUTS[v.statut].qui === q).length;
  const affichees = vues.filter((v) => (filtre === "tous" || v.statut === filtre) && (!qui || STATUTS[v.statut].qui === qui));
  const modifie = Object.keys(etat.histoires).length > 0;

  return (
    <div className="bo-pile">
      <div className="bo-entete">
        <div>
          <h1 className="bo-h1">Toutes les histoires</h1>
          <p className="bo-sous">{vues.length} histoires · saison de 12 lettres · au 12 décembre 2026</p>
        </div>
        <div className="bo-qui-resume" role="group" aria-label="Filtrer par qui doit agir">
          {(["agents", "gestionnaire", "famille"] as Qui[]).map((q) => (
            <button key={q} type="button" className={`bo-qui-compteur bo-qui-compteur--${q}`} aria-pressed={qui === q}
              onClick={() => { setQui(qui === q ? null : q); setFiltre("tous"); }}>
              <span className="bo-qui-compteur__n">{parQui(q)}</span>
              <span className="bo-qui-compteur__l">attendent<br /><strong>{LIBELLE_QUI[q].toLowerCase()}</strong></span>
            </button>
          ))}
        </div>
      </div>

      <div className="bo-filtres" role="group" aria-label="Filtrer par statut">
        <button type="button" className="bo-filtre" aria-pressed={filtre === "tous" && !qui} onClick={() => { setFiltre("tous"); setQui(null); }}>
          Tous <span className="bo-filtre__n">{vues.length}</span>
        </button>
        {ORDRE_STATUTS.map((s) => (
          <button key={s} type="button" className={`bo-filtre bo-filtre--${s}`} aria-pressed={filtre === s} onClick={() => { setFiltre(s); setQui(null); }}>
            {STATUTS[s].libelle} <span className="bo-filtre__n">{parStatut(s)}</span>
          </button>
        ))}
      </div>

      <table className="bo-table">
        <caption className="sr-only">Histoires, statut et ce que chacune attend</caption>
        <thead>
          <tr>
            <th scope="col">Enfant</th>
            <th scope="col">Univers</th>
            <th scope="col">Chapitre</th>
            <th scope="col">Statut</th>
            <th scope="col">Ce qu&apos;elle attend, de qui</th>
            <th scope="col">Dernière lettre</th>
            <th scope="col"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {affichees.map((h) => {
            const s = STATUTS[h.statut];
            const derniereGen = h.generations[0];
            return (
              <tr key={h.id} className={`bo-ligne bo-ligne--${s.qui}`}>
                <th scope="row" data-label="Enfant">
                  <span className="bo-enfant">{h.prenom}</span>
                  {h.classe && <span className="bo-meta">{h.age} ans · {h.classe}</span>}
                  {h.nouvelle && <span className="bo-tag">nouvelle inscription</span>}
                </th>
                <td data-label="Univers"><span aria-hidden="true">{EMOJI_UNIVERS[h.univers] ?? "📖"} </span>{LIBELLE_UNIVERS_BO[h.univers] ?? h.univers}</td>
                <td data-label="Chapitre">
                  <span className="bo-chap"><strong>{h.chapitre}</strong>/{h.chapitres_total}</span>
                  <span className="bo-chap__piste" aria-hidden="true"><span style={{ width: `${(h.chapitre / h.chapitres_total) * 100}%` }} /></span>
                </td>
                <td data-label="Statut"><span className={`bo-statut bo-statut--${h.statut}`}>{s.libelle}</span></td>
                <td data-label="Attend">
                  <span className={`bo-qui bo-qui--${s.qui}`}>{LIBELLE_QUI[s.qui]}</span>
                  <span className="bo-attente">{s.attente(h)}</span>
                  {h.relances > 0 && <span className="bo-meta">{h.relances} relance{h.relances > 1 ? "s" : ""}</span>}
                  {pret && h.journal[0]?.commentaire && <span className="bo-meta bo-meta--com">« {h.journal[0].commentaire} »</span>}
                </td>
                <td data-label="Dernière lettre">{dateCourte(h.derniere_lettre)}{h.histoires_terminees > 0 && <span className="bo-meta">{h.histoires_terminees} saison{h.histoires_terminees > 1 ? "s" : ""} finie{h.histoires_terminees > 1 ? "s" : ""}</span>}</td>
                <td className="bo-actions">
                  {h.statut === "a_relire" && derniereGen && <Link className="btn btn--petit" href={`/backoffice/relecture/${derniereGen.id}`}>Relire</Link>}
                  {h.statut === "a_relire" && !derniereGen && <span className="bo-meta">contenu non exporté</span>}
                  {h.statut === "a_envoyer" && (
                    <button type="button" className="btn btn--petit btn--jaune" onClick={() => changerStatut(h.id, "attente_choix", "Lettre envoyée")}>Marquer envoyée</button>
                  )}
                  {h.statut === "a_relancer" && (
                    <button type="button" className="btn btn--petit btn--clair" onClick={() => changerStatut(h.id, "attente_choix", "Famille relancée", { relances: h.relances + 1 })}>Relancer</button>
                  )}
                  {h.generations.map((g) => (
                    <Link key={g.id} className="bo-lien" href={`/backoffice/generation/${g.id}`}>
                      Suivi{h.generations.length > 1 ? ` (${g.choix ? `choix : ${g.choix}` : g.id})` : ""}
                    </Link>
                  ))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {affichees.length === 0 && <p className="bo-vide">Aucune histoire avec ce statut.</p>}
      {pret && modifie && (
        <p className="bo-note">
          Les décisions du gestionnaire sont gardées dans ce navigateur.{" "}
          <button type="button" className="lien" onClick={reinitialiser}>Revenir à l&apos;état du brief</button>
        </p>
      )}
    </div>
  );
}
