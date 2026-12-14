import type { Metadata } from "next";
import Link from "next/link";
import { Cadre } from "@/components/vitrine/Cadre";
import { EnTete } from "@/components/vitrine/EnTete";
import { Apparition, CarteLien, CarteVivante } from "@/components/vitrine/Mouvement";
import { VitrineImage } from "@/components/vitrine/VitrineImage";
import { CTA, FICHES, HEROS } from "@/components/vitrine/donnees";
import { BoutonTelecharger } from "@/components/vitrine/BoutonTelecharger";
import { Avatar } from "@/components/Pictos";

export const metadata: Metadata = {
  title: "Exemples de lettres · Fabulettre",
  description: "Six lettres illustrées à lire et à imprimer avec Léo, Nina, Inès, Sacha et Timéo.",
};

const DESSIN_UNIVERS: Record<string, "couronne" | "fusee" | "ninja" | "boussole"> = {
  Médiéval: "couronne",
  Espace: "fusee",
  Ninja: "ninja",
  Aventure: "boussole",
};

export default function Exemples() {
  const [leo, ...autres] = HEROS;
  return (
    <Cadre>
      <EnTete
        titre="Des lettres, des héros"
        lead="Deux chemins pour Léo et quatre autres aventures à lire à deux voix. Tous les enfants présentés ici sont des personnages inventés."
        dessins={["plume", "enveloppe"]}
        image={{ src: "/lettres/fiches/02_fiche_tom.webp", alt: "Tom, le copain de Léo, dessiné sous quatre angles" }}
      />

      <section className="vt-section" aria-labelledby="ex-leo">
        <div className="vt-wrap ex-leo">
          <Apparition className="ex-leo__visuel">
            <CarteLien href="/exemples/leo-ch4" className="ex-leo__lien" aria-label="Lire la lettre de Léo, chapitre 4">
              <span className="ex-leo__planche">
                {[1, 4, 7, 9].map((c) => (
                  <img key={c} src={`/lettres/leo-ch4/ill-c${c}.webp`} alt="" loading="lazy" decoding="async" width={1024} height={1024} />
                ))}
              </span>
            </CarteLien>
          </Apparition>
          <div className="ex-leo__texte">
            <span className="vt-badge vt-badge--vraie">Lettre illustrée</span>
            <h2 id="ex-leo" className="titre vt-h2">Léo, chapitre 4 : Le tunnel aux perles d&apos;or</h2>
            <p className="ex-leo__meta">{leo.age} · {leo.univers} · {leo.style}</p>
            <p className="vt-lead">
              {leo.resume} Au chapitre 3, Léo a choisi de descendre par la trappe et il a trouvé la lettre trop dure :
              celle-ci a des phrases plus courtes et des répliques plus grandes.
            </p>
            <div className="vt-actions">
              <Link href="/exemples/leo-ch4" className="btn">Lire la lettre de Léo</Link>
              <BoutonTelecharger variante="btn--clair" />
            </div>
          </div>
        </div>
      </section>

      <section className="vt-section vt-section--jaune" aria-labelledby="ex-troupe">
        <div className="vt-wrap">
          <div className="vt-tete">
            <h2 id="ex-troupe" className="titre vt-h2">La troupe de Léo</h2>
            <p className="vt-lead">
              Avant la première lettre, chaque personnage a sa fiche, dessinée sous plusieurs angles. C&apos;est elle qui garde
              Léo reconnaissable d&apos;une case à l&apos;autre.
            </p>
          </div>
          <ul className="ex-fiches">
            {FICHES.map((f, i) => (
              <Apparition as="li" key={f.src} delai={i * 0.07}>
                <CarteVivante className="vt-carte ex-fiche">
                  <img src={f.src} alt={f.alt} width={1000} height={1000} loading="lazy" decoding="async" />
                  <p><strong>{f.nom}</strong>, {f.role}</p>
                </CarteVivante>
              </Apparition>
            ))}
          </ul>
        </div>
      </section>

      <section className="vt-section vt-section--blanc" aria-labelledby="ex-autres">
        <div className="vt-wrap">
          <div className="vt-tete">
            <h2 id="ex-autres" className="titre vt-h2">Quatre autres aventures</h2>
            <p className="vt-lead">Choisissez un héros pour lire sa lettre ou l’imprimer.</p>
          </div>
          <ul className="vt-heros">
            {autres.map((h, i) => (
              <Apparition as="li" key={h.id} delai={i * 0.07}>
                <CarteLien href={`/exemples/${h.lettre}`} className="vt-carte vt-heros__carte" aria-label={`Lire la lettre de ${h.prenom}`}>
                  <VitrineImage
                    ids={[`heros-${h.id}`]}
                    alt={`${h.prenom}, ${h.age}`}
                    ratio="3:4"
                    dessin={DESSIN_UNIVERS[h.univers] ?? "etoile"}
                    fond={i % 2 ? "var(--turquoise)" : "var(--creme)"}
                    repli={
                      h.avatar ? (
                        <span className="vt-image__repli vt-image__repli--avatar" style={{ background: i % 2 ? "var(--turquoise)" : "var(--creme)" }}>
                          <Avatar {...h.avatar} className="vt-image__avatar" />
                        </span>
                      ) : undefined
                    }
                  />
                  <div className="vt-heros__corps">
                    <h3 className="vt-h3">{h.prenom}</h3>
                    <p className="vt-heros__meta">{h.age} · {h.univers}</p>
                    <p>{h.resume}</p>
                    <span className="vt-badge vt-badge--vraie">Lire la lettre →</span>
                  </div>
                </CarteLien>
              </Apparition>
            ))}
          </ul>
        </div>
      </section>

      <section className="vt-section vt-section--orange" aria-labelledby="ex-fin">
        <div className="vt-wrap ccm-fin">
          <h2 id="ex-fin" className="titre titre--contour vt-h2">Et votre enfant, quel héros sera-t-il ?</h2>
          <Link href={CTA.href} className="btn btn--jaune">{CTA.libelle}</Link>
        </div>
      </section>
    </Cadre>
  );
}
