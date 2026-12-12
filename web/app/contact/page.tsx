import type { Metadata } from "next";
import { Cadre } from "@/components/vitrine/Cadre";
import { EnTete } from "@/components/vitrine/EnTete";
import { FormulaireContact } from "@/components/vitrine/FormulaireContact";
import { CarteVivante } from "@/components/vitrine/Mouvement";

export const metadata: Metadata = {
  title: "Contact · Fabulettre",
  description: "Une question sur le feuilleton, un cadeau, une école ? Écrivez-nous.",
};

export default function Contact() {
  return (
    <Cadre>
      <EnTete
        titre="Nous écrire"
        lead="Une question sur le feuilleton, une saison à offrir, un projet avec une école ou une médiathèque : dites-nous tout."
        dessins={["enveloppe", "plume"]}
        image={{ src: "/lettres/fiches/03_fiche_moustache.webp", alt: "Moustache, le chat roux de Léo, dessiné sous quatre angles" }}
      />
      <section className="vt-section" aria-label="Formulaire de contact">
        <div className="vt-wrap ct-grille">
          <FormulaireContact />
          <aside className="ct-cote">
            <CarteVivante className="vt-cadre">
              <img src="/lettres/leo-ch4/ill-c9.webp" alt="Tom frappe à une petite porte ronde pendant que Léo tient une plume" width={1024} height={1024} loading="lazy" decoding="async" />
            </CarteVivante>
            <p className="vt-lead">
              Pour une lettre déjà reçue, notez le code imprimé en bas de sa dernière page (par exemple LEO-04) : il nous
              aide à la retrouver.
            </p>
          </aside>
        </div>
      </section>
    </Cadre>
  );
}
