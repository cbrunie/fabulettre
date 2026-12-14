"use client";
/**
 * Affiche une lettre A4 (page HTML de /public/lettres) à la largeur de l'écran, avec un bouton pour l'imprimer.
 * La lettre adapte ses cases à la largeur du cadre et retrouve son format A4 pour l'impression.
 * Licence MIT.
 */
import { useEffect, useRef, useState } from "react";
import { BoutonTelecharger } from "./BoutonTelecharger";

const HAUTEUR_A4 = 1123;

export function LettreCadre({ src, titre, pages = 4, pdf }: { src: string; titre: string; pages?: number; pdf?: { href: string; nom: string; poids: string } }) {
  const cadre = useRef<HTMLIFrameElement>(null);
  const [hauteur, setHauteur] = useState(HAUTEUR_A4 * pages);

  useEffect(() => {
    const el = cadre.current;
    if (!el) return;
    // Le corps change de hauteur au chargement des polices et à chaque changement de largeur.
    // Mesurer le document entier empêcherait le cadre de rétrécir au retour sur grand écran.
    const observer = new ResizeObserver(([entree]) => {
      if (entree.contentRect.height) setHauteur(Math.ceil(entree.contentRect.height));
    });
    const suivreLettre = () => {
      observer.disconnect();
      const corps = el.contentDocument?.body;
      if (corps) observer.observe(corps);
    };
    el.addEventListener("load", suivreLettre);
    suivreLettre();
    return () => {
      observer.disconnect();
      el.removeEventListener("load", suivreLettre);
    };
  }, [src]);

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
      <div className="lc__boite">
        <iframe
          ref={cadre}
          src={src}
          title={titre}
          height={hauteur}
        />
      </div>
    </div>
  );
}

export default LettreCadre;
