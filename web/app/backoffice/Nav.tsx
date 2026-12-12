"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LIENS = [
  { href: "/backoffice", libelle: "Histoires" },
  { href: "/backoffice/couts", libelle: "Coûts" },
  { href: "/inscription", libelle: "Inscription" },
];

export default function Nav() {
  const p = usePathname();
  return (
    <nav className="bo-nav" aria-label="Backoffice">
      {LIENS.map((l) => {
        const actif = l.href === "/backoffice" ? p === "/backoffice" || p.startsWith("/backoffice/generation") || p.startsWith("/backoffice/relecture") : p.startsWith(l.href);
        return <Link key={l.href} href={l.href} className="bo-nav__lien" aria-current={actif ? "page" : undefined}>{l.libelle}</Link>;
      })}
    </nav>
  );
}
