/**
 * Cadre commun des pages de la vitrine : menu, contenu, pied de page.
 * Sans script, les éléments qui entrent au défilement restent visibles (noscript).
 * Licence MIT.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { Menu } from "./Menu";
import { Logo } from "./Logo";
import { LIENS } from "./donnees";
import { MouvementConfig } from "./Mouvement";
import "./vitrine.css";

export function PiedDePage() {
  return (
    <footer className="vt-pied">
      <div className="damier" aria-hidden="true" />
      <div className="vt-wrap vt-pied__grille">
        <div className="vt-pied__marque">
          <Logo />
          <p>Un feuilleton illustré par la poste, dont votre enfant est le héros. Pour les 6 à 12 ans.</p>
        </div>
        <nav aria-label="Pied de page" className="vt-pied__liens">
          <Link href="/">Accueil</Link>
          {LIENS.map((l) => (
            <Link key={l.href} href={l.href}>{l.libelle}</Link>
          ))}
          <Link href="/inscription">Créer le héros</Link>
          <Link href="/backoffice">Espace gestionnaire</Link>
        </nav>
      </div>
      <div className="vt-wrap vt-pied__legal">
        <p>© 2026 Fabulettre. Site de démonstration : les enfants, les familles et les avis présentés sont inventés.</p>
      </div>
    </footer>
  );
}

export function Cadre({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <MouvementConfig>
      <noscript>
        <style>{`[data-apparition]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <a href="#contenu" className="vt-evitement">Aller au contenu</a>
      <Menu />
      <main id="contenu" className={`vt${className ? ` ${className}` : ""}`}>{children}</main>
      <PiedDePage />
    </MouvementConfig>
  );
}

export default Cadre;
