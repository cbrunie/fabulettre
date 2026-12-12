"use client";
/** Menu de la vitrine : liens, page courante soulignée, bouton principal ; panneau dépliant sur mobile. Licence MIT. */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { LIENS } from "./donnees";
import { Logo } from "./Logo";

export function Menu() {
  const chemin = usePathname();
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => setOuvert(false), [chemin]);
  useEffect(() => {
    if (!ouvert) return;
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [ouvert]);

  const actif = (href: string) => chemin === href || chemin.startsWith(`${href}/`);

  return (
    <header className="vt-menu">
      <div className="vt-wrap vt-menu__barre">
        <Logo />
        <nav aria-label="Menu principal" className="vt-menu__liens">
          {LIENS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={actif(l.href) ? "page" : undefined}>
              {l.libelle}
            </Link>
          ))}
        </nav>
        <Link href="/inscription" className="btn btn--petit vt-menu__cta">Créer le héros</Link>
        <button
          type="button"
          className="vt-menu__bouton"
          aria-expanded={ouvert}
          aria-controls="vt-menu-panneau"
          onClick={() => setOuvert((o) => !o)}
        >
          <span className="sr-only">{ouvert ? "Fermer le menu" : "Ouvrir le menu"}</span>
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            {ouvert ? <path d="M5 5 L19 19 M19 5 L5 19" /> : <path d="M4 7 H20 M4 12 H20 M4 17 H20" />}
          </svg>
        </button>
      </div>
      <AnimatePresence>
        {ouvert && (
          <motion.nav
            id="vt-menu-panneau"
            aria-label="Menu"
            className="vt-menu__panneau"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.2 } }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
          >
            {LIENS.map((l) => (
              <Link key={l.href} href={l.href} aria-current={actif(l.href) ? "page" : undefined}>
                {l.libelle}
              </Link>
            ))}
            <Link href="/inscription" className="btn">Créer le héros de mon enfant</Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Menu;
