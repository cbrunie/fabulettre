import type { Metadata } from "next";
import Link from "next/link";
import { Cadre } from "@/components/vitrine/Cadre";
import { EnTete } from "@/components/vitrine/EnTete";
import { Etoile } from "@/components/vitrine/Dessins";
import { Apparition, CarteVivante } from "@/components/vitrine/Mouvement";
import { CTA, OFFRES } from "@/components/vitrine/donnees";

export const metadata: Metadata = {
  title: "Tarifs · Fabulettre",
  description: "Saison de 12 lettres : 59 € par la poste, 29 € à imprimer à la maison. La première lettre à 1 € pour essayer.",
};

function Coche() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="tf-coche">
      <circle cx="12" cy="12" r="10" fill="#FCDB01" stroke="#04070A" strokeWidth="2.4" />
      <path d="M7 12.5 L10.5 16 L17 9" fill="none" stroke="#04070A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Tarifs() {
  return (
    <Cadre>
      <EnTete
        titre="Une saison, trois formules"
        lead="12 lettres sur 3 mois, une par semaine. La première lettre papier coûte 1 € : vous voyez la réaction de votre enfant avant de continuer."
        dessins={["etoile", "boite"]}
        image={{ src: "/lettres/leo-ch4/ill-c8.webp", alt: "Léo ramasse une route de perles d'or dans le tunnel, Tom croque son pain" }}
      />

      <section className="vt-section" aria-labelledby="tf-offres">
        <div className="vt-wrap">
          <h2 id="tf-offres" className="sr-only">Les formules</h2>
          <ul className="tf-offres">
            {OFFRES.map((o, i) => (
              <Apparition as="li" key={o.id} delai={i * 0.08}>
                <CarteVivante className={`vt-carte tf-offre${o.principal ? " tf-offre--principale" : ""}`}>
                  <span className="tf-offre__img">
                    <img src={o.image.src} alt={o.image.alt} width={1344} height={756} loading="lazy" decoding="async" />
                  </span>
                  <h3 className="vt-h3">{o.nom}</h3>
                  <p className="tf-prix">
                    <span className="tf-prix__badge" aria-hidden="true">
                      <Etoile fond={o.principal ? "#FCDB01" : "#18C8D0"} branches={10} />
                    </span>
                    <span className="tf-prix__n">{o.prix} €</span>
                    <span className="tf-prix__unite">la saison de 12 lettres</span>
                  </p>
                  <p>{o.detail}</p>
                  <ul className="tf-plus">
                    {o.plus.map((p) => (
                      <li key={p}><Coche />{p}</li>
                    ))}
                  </ul>
                  <Link href={CTA.href} className={`btn${o.principal ? "" : " btn--clair"} tf-offre__cta`}>
                    {o.id === "cadeau" ? "Offrir une saison" : "Créer le héros"}
                  </Link>
                </CarteVivante>
              </Apparition>
            ))}
          </ul>
          <p className="tf-note">Prix TTC, envoi en France compris pour la saison papier. Soit 4,90 € la lettre papier.</p>
        </div>
      </section>

      <section className="vt-section vt-section--jaune" aria-labelledby="tf-compris">
        <div className="vt-wrap tf-compris">
          <div className="vt-tete">
            <h2 id="tf-compris" className="titre vt-h2">Compris dans chaque saison</h2>
            <Apparition className="tf-compris__img">
              <CarteVivante className="vt-cadre">
                <img src="/lettres/leo-ch4/ill-c7.webp" alt="Léo, émerveillé, tient une perle d'or à la lumière de sa lanterne" width={1344} height={756} loading="lazy" decoding="async" />
              </CarteVivante>
            </Apparition>
          </div>
          <ul className="tf-liste">
            <li><Coche /><span><strong>Un héros dessiné à son image</strong>, avec sa fiche de personnage.</span></li>
            <li><Coche /><span><strong>Ses proches dans l&apos;histoire</strong> : frère, sœur, copain, grands-parents, animal.</span></li>
            <li><Coche /><span><strong>Une histoire qui suit ses choix</strong>, une lettre après l&apos;autre.</span></li>
            <li><Coche /><span><strong>Un niveau qui s&apos;ajuste</strong> à son avis : trop facile, parfait ou trop dur.</span></li>
            <li><Coche /><span><strong>Un message à décoder</strong> dans chaque lettre.</span></li>
            <li><Coche /><span><strong>Une relecture</strong> par une personne de l&apos;équipe avant chaque envoi.</span></li>
          </ul>
        </div>
      </section>

      <section className="vt-section vt-section--blanc" aria-labelledby="tf-questions">
        <div className="vt-wrap">
          <div className="vt-tete">
            <h2 id="tf-questions" className="titre vt-h2">Questions sur les prix</h2>
          </div>
          <dl className="vt-questions">
            <div>
              <dt>Comment marche la lettre à 1 € ?</dt>
              <dd>Vous créez le héros, la première lettre papier arrive pour 1 €. Si votre enfant accroche, la saison continue au prix de la formule papier.</dd>
            </div>
            <div>
              <dt>Quelle différence entre papier et à imprimer ?</dt>
              <dd>La même lettre. En papier, elle arrive par la poste dans une enveloppe à son nom. À imprimer, vous la recevez par e-mail et l&apos;imprimez chez vous.</dd>
            </div>
            <div>
              <dt>Je veux l&apos;offrir à mon petit-fils.</dt>
              <dd>Le coffret cadeau contient une saison papier. Les parents créent ensuite le héros avec l&apos;enfant, et vous pouvez devenir un personnage.</dd>
            </div>
            <div>
              <dt>Une école ou une médiathèque peut-elle s&apos;abonner ?</dt>
              <dd>Oui, écrivez-nous depuis la page contact : nous préparons des saisons pour des groupes de lecture.</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="vt-section vt-section--orange" aria-labelledby="tf-fin">
        <div className="vt-wrap ccm-fin">
          <h2 id="tf-fin" className="titre titre--contour vt-h2">Sa première lettre pour 1 €</h2>
          <div className="vt-actions">
            <Link href={CTA.href} className="btn btn--jaune">{CTA.libelle}</Link>
            <Link href="/contact" className="vt-lien">Nous écrire</Link>
          </div>
        </div>
      </section>
    </Cadre>
  );
}
