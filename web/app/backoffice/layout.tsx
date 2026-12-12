import type { Metadata } from "next";
import Link from "next/link";
import Nav from "./Nav";
import "./backoffice.css";

export const metadata: Metadata = { title: "Backoffice · Fabulettre", robots: { index: false } };

export default function BackofficeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bo">
      <a className="bo-saut" href="#contenu">Aller au contenu</a>
      <header className="bo-tete">
        <div className="bo-tete__ligne">
          <Link href="/backoffice" className="bo-marque">
            <span className="titre titre--contour">Fabulettre</span>
            <span className="bo-marque__sous">Backoffice</span>
          </Link>
          <Nav />
        </div>
      </header>
      <div className="damier" aria-hidden="true" />
      <main id="contenu" className="bo-page">{children}</main>
    </div>
  );
}
