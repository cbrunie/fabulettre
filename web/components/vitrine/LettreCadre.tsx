"use client";
/**
 * Affiche une lettre A4 (page HTML de /public/lettres) à la largeur de l'écran, avec un bouton pour l'imprimer.
 * La lettre garde sa mise en page A4 (794 px de large) ; on la met à l'échelle de son cadre.
 * Licence MIT.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { BoutonTelecharger } from "./BoutonTelecharger";

const LARGEUR_A4 = 794; // 210 mm à 96 ppp
const HAUTEUR_A4 = 1123;

export function LettreCadre({ src, titre, pages = 4, pdf }: { src: string; titre: string; pages?: number; pdf?: { href: string; nom: string; poids: string } }) {
  const boite = useRef<HTMLDivElement>(null);
  const cadre = useRef<HTMLIFrameElement>(null);
  const [echelle, setEchelle] = useState(1);
  const [hauteur, setHauteur] = useState(HAUTEUR_A4 * pages);

  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const mesurer = () => setEchelle(Math.min(1, el.clientWidth / LARGEUR_A4));
    mesurer();
    const ro = new ResizeObserver(mesurer);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const charge = useCallback(() => {
    const doc = cadre.current?.contentDocument;
    if (doc?.body) setHauteur(Math.max(doc.documentElement.scrollHeight, doc.body.scrollHeight));
  }, []);

  const imprimer = () => {
    const w = cadre.current?.contentWindow;
    if (w) {
      w.focus();
      w.print();
    } else {
      window.open(src, "_blank");
    }
  };

  return (
    <div className="lc">
      <div className="lc__actions">
        {pdf && <BoutonTelecharger href={pdf.href} nom={pdf.nom} poids={pdf.poids} />}
        <button type="button" className={`btn${pdf ? " btn--clair" : ""}`} onClick={imprimer}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">
            <path d="M6 9V3h12v6" />
            <rect x="3" y="9" width="18" height="8" rx="2" />
            <path d="M6 14h12v7H6z" fill="#fff" />
          </svg>
          Imprimer la lettre
        </button>
        <a className="btn btn--clair" href={src} target="_blank" rel="noopener">Ouvrir en grand</a>
      </div>
      <div ref={boite} className="lc__boite" style={{ height: hauteur * echelle }}>
        <iframe
          ref={cadre}
          src={src}
          title={titre}
          onLoad={charge}
          style={{ width: LARGEUR_A4, height: hauteur, transform: `scale(${echelle})` }}
        />
      </div>
    </div>
  );
}

export default LettreCadre;
