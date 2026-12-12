import Link from "next/link";
import "./accueil.css";

export default function Accueil() {
  return (
    <main className="acc">
      <div className="damier" aria-hidden="true" />
      <div className="acc__corps">
        <p className="acc__marque">Fabulettre</p>
        <h1 className="titre titre--contour acc__titre">La lettre dont votre enfant est le héros</h1>
        <p className="acc__texte">Un feuilleton illustré, une lettre par semaine pendant trois mois, écrit et dessiné à partir de ses choix.</p>
        <div className="acc__cartes">
          <Link href="/inscription" className="acc__carte acc__carte--orange">
            <span className="etoile" aria-hidden="true">5′</span>
            <span className="acc__carte-titre">Créer le héros</span>
            <span>Pour les parents : 5 minutes avec votre enfant, sans compte.</span>
          </Link>
          <Link href="/backoffice" className="acc__carte">
            <span className="etoile" aria-hidden="true">10</span>
            <span className="acc__carte-titre">Backoffice</span>
            <span>Pour le gestionnaire : histoires, générations, relecture et coûts.</span>
          </Link>
        </div>
      </div>
      <div className="damier" aria-hidden="true" />
    </main>
  );
}
