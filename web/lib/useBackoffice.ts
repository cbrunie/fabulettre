"use client";
/** État du gestionnaire, gardé dans le navigateur (localStorage) : décisions de relecture et statuts. */
import { useCallback, useEffect, useState } from "react";
import type { Statut } from "./backoffice";

const CLE = "fabulettre.backoffice.v1";

export interface Evenement { date: string; action: string; commentaire?: string; generation?: string }
export interface EtatHistoire { statut?: Statut; relances?: number; journal: Evenement[] }
export interface Decision { decision: "validee" | "renvoyee"; commentaire?: string; date: string }
export interface EtatBackoffice { histoires: Record<string, EtatHistoire>; decisions: Record<string, Decision> }

const VIDE: EtatBackoffice = { histoires: {}, decisions: {} };

function lire(): EtatBackoffice {
  try {
    const brut = localStorage.getItem(CLE);
    return brut ? { ...VIDE, ...(JSON.parse(brut) as EtatBackoffice) } : VIDE;
  } catch { return VIDE; }
}

export function useBackoffice() {
  const [etat, setEtat] = useState<EtatBackoffice>(VIDE);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    setEtat(lire());
    setPret(true);
    const sync = (e: StorageEvent) => { if (e.key === CLE) setEtat(lire()); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const ecrire = useCallback((f: (e: EtatBackoffice) => EtatBackoffice) => {
    setEtat((avant) => {
      const apres = f(avant);
      try { localStorage.setItem(CLE, JSON.stringify(apres)); } catch { /* stockage indisponible */ }
      return apres;
    });
  }, []);

  const changerStatut = useCallback((histoire: string, statut: Statut, action: string, extra: Partial<Evenement> & { relances?: number } = {}) => {
    const { relances, ...ev } = extra;
    ecrire((e) => {
      const h = e.histoires[histoire] ?? { journal: [] };
      return {
        ...e,
        histoires: {
          ...e.histoires,
          [histoire]: { ...h, statut, ...(relances != null ? { relances } : {}), journal: [{ date: new Date().toISOString(), action, ...ev }, ...h.journal] },
        },
      };
    });
  }, [ecrire]);

  const decider = useCallback((generation: string, histoire: string, d: Omit<Decision, "date">) => {
    ecrire((e) => ({ ...e, decisions: { ...e.decisions, [generation]: { ...d, date: new Date().toISOString() } } }));
    changerStatut(histoire, d.decision === "validee" ? "a_envoyer" : "a_generer",
      d.decision === "validee" ? "Chapitre validé" : "Renvoyé en génération", { commentaire: d.commentaire, generation });
  }, [ecrire, changerStatut]);

  const reinitialiser = useCallback(() => ecrire(() => VIDE), [ecrire]);

  return { etat, pret, changerStatut, decider, reinitialiser };
}
