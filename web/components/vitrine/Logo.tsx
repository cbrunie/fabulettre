/** Logo texte de la vitrine : enveloppe dessinée + nom. Licence MIT. */
import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="vt-logo" aria-label="Fabulettre, accueil">
      <svg viewBox="0 0 40 30" aria-hidden="true" className="vt-logo__env">
        <rect x="2" y="3" width="36" height="24" rx="4" fill="#fff" stroke="#04070A" strokeWidth="3" />
        <path d="M3 5 L20 18 L37 5" fill="#FCDB01" stroke="#04070A" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <span>Fabulettre</span>
    </Link>
  );
}
