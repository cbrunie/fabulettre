"use client";
/**
 * <TelechargerLettre /> : vrai lien de téléchargement du PDF de la lettre, avec un retour visible
 * (coche qui se dessine et « Lettre téléchargée »). Le fichier est servi tel quel par /public. Licence MIT.
 */
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import "./form-kit.css";

export const LETTRE_PDF = "/lettres/leo-ch4/lettre-leo-ch4.pdf";
export const LETTRE_NOM = "Fabulettre-Leo-lettre-4.pdf";

export function TelechargerLettre({ className = "btn btn--large", href = LETTRE_PDF, nom = LETTRE_NOM }: { className?: string; href?: string; nom?: string }) {
  const [fait, setFait] = useState(false);
  return (
    <span className="fk-telecharger">
      <a className={className} href={href} download={nom} onClick={() => setFait(true)} type="application/pdf">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M12 3v12M6.5 10l5.5 5.5 5.5-5.5M4 20h16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {fait ? "Télécharger à nouveau" : "Télécharger la lettre"}
      </a>
      <span className="fk-telecharger__retour" role="status">
        <AnimatePresence>
          {fait && (
            <motion.span key="ok" className="fk-telecharger__ok" initial={{ opacity: 0, y: 6, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 22 }}>
              <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
                <circle cx="14" cy="14" r="12" fill="#FCDB01" stroke="#04070A" strokeWidth="3" />
                <motion.path d="M8 14.5l4 4 8-9" fill="none" stroke="#04070A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3, delay: 0.1 }} />
              </svg>
              Lettre téléchargée, prête à imprimer
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </span>
  );
}

export default TelechargerLettre;
