"use client";
/**
 * Télécharge la lettre en PDF en un clic (lien `download` natif, fonctionne sans script).
 * Retour visible : le bouton confirme, une coche dessinée apparaît, et un message est lu aux lecteurs d'écran.
 * C'est un moment rare : il a droit à un petit ressort (coupé en mouvement réduit).
 * Licence MIT.
 */
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

export const PDF_LEO = { href: "/lettres/leo-ch4/lettre-leo-ch4.pdf", nom: "Fabulettre-Leo-lettre-4.pdf", poids: "1,9 Mo" };

export function BoutonTelecharger({
  href = PDF_LEO.href,
  nom = PDF_LEO.nom,
  poids = PDF_LEO.poids,
  variante = "",
}: {
  href?: string;
  nom?: string;
  poids?: string;
  variante?: "" | "btn--clair" | "btn--jaune";
}) {
  const [fait, setFait] = useState(false);
  const reduit = useReducedMotion();

  useEffect(() => {
    if (!fait) return;
    const t = setTimeout(() => setFait(false), 4000);
    return () => clearTimeout(t);
  }, [fait]);

  return (
    <span className="vt-telecharger">
      <a href={href} download={nom} className={`btn ${variante} vt-telecharger__btn`} onClick={() => setFait(true)} data-fait={fait || undefined}>
        <span className="vt-telecharger__ico" aria-hidden="true">
          <AnimatePresence initial={false} mode="wait">
            {fait ? (
              <motion.svg
                key="ok"
                viewBox="0 0 24 24"
                initial={reduit ? false : { scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 520, damping: 22 }}
              >
                <circle cx="12" cy="12" r="10" fill="#FCDB01" stroke="currentColor" strokeWidth="2.4" />
                <path d="M7 12.5 L10.5 16 L17 9" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </motion.svg>
            ) : (
              <motion.svg key="dl" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" exit={{ opacity: 0 }}>
                <path d="M12 3 V15 M7 10 L12 15 L17 10" />
                <path d="M4 17 V20 H20 V17" />
              </motion.svg>
            )}
          </AnimatePresence>
        </span>
        {fait ? "Lettre téléchargée" : "Télécharger la lettre (PDF)"}
      </a>
      <span className="vt-telecharger__info" role="status">
        {fait ? "Le PDF est dans vos téléchargements. Bonne lecture !" : `PDF, 4 pages A4, ${poids}`}
      </span>
    </span>
  );
}

export default BoutonTelecharger;
