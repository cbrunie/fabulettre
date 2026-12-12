import type { Metadata } from "next";
import Link from "next/link";
import { Cadre } from "@/components/vitrine/Cadre";
import { EnTete } from "@/components/vitrine/EnTete";
import { Etoile } from "@/components/vitrine/Dessins";
import { Apparition, CarteVivante } from "@/components/vitrine/Mouvement";
import { VitrineImage } from "@/components/vitrine/VitrineImage";
import { CTA, ETAPES } from "@/components/vitrine/donnees";

export const metadata: Metadata = {
  title: "Comment ça marche · Fabulettre",
  description: "De la fiche du héros à la boîte aux lettres : comment se déroule une saison de 12 lettres Fabulettre.",
};

const NIVEAUX = [
  { n: "1", lit: "Déchiffre syllabe par syllabe", lettre: "Une lettre courte, en très grandes lettres. Il lit des répliques de 2 à 5 mots." },
  { n: "2", lit: "Lit des phrases courtes, se fatigue vite", lettre: "Des phrases courtes en grandes lettres. Il lit à peu près un tiers de l'histoire." },
  { n: "3", lit: "Lit un paragraphe, fuit les textes longs", lettre: "Une lettre plus longue. Il lit plus de la moitié de l'histoire." },
  { n: "4", lit: "Lit couramment, s'ennuie si c'est long", lettre: "Un vrai chapitre, avec du rythme. Il lit presque tout, vous gardez le récit." },
];

export default function CommentCaMarche() {
  return (
    <Cadre>
      <EnTete
        titre="Comment fonctionne le feuilleton"
        lead="Une saison, c'est 12 lettres en 3 mois. Votre enfant en est le héros, et c'est lui qui choisit la suite."
        dessins={["boite", "etoile"]}
        image={{ src: "/lettres/leo-ch4/ill-c9.webp", alt: "Léo tient une plume noire et blanche devant une petite porte ronde, Tom va frapper" }}
      />

      {/* Les 4 étapes, en détail */}
      <section className="vt-section" aria-labelledby="ccm-etapes">
        <div className="vt-wrap">
          <h2 id="ccm-etapes" className="sr-only">Les 4 étapes</h2>
          <ol className="ccm-etapes">
            {ETAPES.map((e, i) => (
              <li key={e.n} className={`ccm-etape${i % 2 ? " ccm-etape--inverse" : ""}`}>
                <Apparition className="ccm-etape__img">
                  <VitrineImage ids={[`vitrine-etape-${e.n}`]} src={e.src} alt={e.alt ?? ""} ratio="4:3" dessin={e.dessin} fond={i % 2 ? "var(--turquoise)" : "var(--jaune)"} />
                </Apparition>
                <div className="ccm-etape__texte">
                  <span className="vt-num ccm-etape__num" aria-hidden="true">
                    <Etoile fond={i % 2 ? "#18C8D0" : "#FCDB01"} branches={8} />
                    <span>{e.n}</span>
                  </span>
                  <h3 className="titre ccm-etape__titre">
                    <span className="sr-only">Étape {e.n} : </span>
                    {e.titre}
                  </h3>
                  <p className="vt-lead">{e.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Ce qu'il y a dans une lettre */}
      <section className="vt-section vt-section--jaune" aria-labelledby="ccm-lettre">
        <div className="vt-wrap">
          <div className="vt-tete">
            <h2 id="ccm-lettre" className="titre vt-h2">Ce qu&apos;il y a dans chaque lettre</h2>
            <p className="vt-lead">Trois ou quatre pages en bande dessinée, imprimables sur une imprimante de maison. Exemples tirés de la lettre de Léo.</p>
          </div>
          <ul className="ccm-pieces">
            <Apparition as="li">
              <CarteVivante className="vt-carte ccm-piece">
                <h3 className="vt-h3">Une accroche en gros</h3>
                <p className="ccm-accroche">Sous la trappe, quelqu&apos;un ronfle…</p>
                <p>La première page se lit en dix secondes et donne envie de tourner la suivante.</p>
              </CarteVivante>
            </Apparition>
            <Apparition as="li" delai={0.08}>
              <CarteVivante className="vt-carte ccm-piece">
                <h3 className="vt-h3">Une lecture à deux voix</h3>
                <p className="ccm-recit">Léo, lui, ne bouge pas. Un bon chevalier pose des questions avant de sauter dans un trou noir.</p>
                <p className="ccm-replique">C&apos;est sûr, Tom ?</p>
                <p>Le récit pour vous, les répliques du héros pour lui, dans une police faite pour les jeunes lecteurs.</p>
              </CarteVivante>
            </Apparition>
            <Apparition as="li" delai={0.16}>
              <CarteVivante className="vt-carte ccm-piece">
                <h3 className="vt-h3">Deux choix pour la suite</h3>
                <ul className="ccm-choix">
                  <li><span className="ccm-case" aria-hidden="true" /> Se cacher derrière les tonneaux</li>
                  <li><span className="ccm-case" aria-hidden="true" /> Répondre : « Je suis le chevalier Léo ! »</li>
                </ul>
                <p>Il coche, ou invente sa propre suite. Puis il dit si c&apos;était trop facile, parfait ou trop dur.</p>
              </CarteVivante>
            </Apparition>
            <Apparition as="li" delai={0.24}>
              <CarteVivante className="vt-carte ccm-piece">
                <h3 className="vt-h3">Un message à décoder</h3>
                <p className="ccm-code" aria-label="Code : triangle égale P, étoile égale I, rond égale E. Message : triangle, étoile, rond.">
                  <span>▲ = P &nbsp; ★ = I &nbsp; ● = E</span>
                  <strong>▲ ★ ●</strong>
                </p>
                <p>Une énigme sur papier, liée à l&apos;histoire, pour patienter jusqu&apos;à la lettre suivante.</p>
              </CarteVivante>
            </Apparition>
          </ul>
        </div>
      </section>

      {/* Le niveau */}
      <section className="vt-section vt-section--blanc" aria-labelledby="ccm-niveau">
        <div className="vt-wrap">
          <div className="vt-tete">
            <h2 id="ccm-niveau" className="titre vt-h2">Un niveau qui suit votre enfant</h2>
            <p className="vt-lead">
              À l&apos;inscription, vous dites comment il lit aujourd&apos;hui. Ensuite, son avis à chaque lettre ajuste la
              suivante : longueur, taille des lettres, part de l&apos;histoire qu&apos;il lit lui-même.
            </p>
          </div>
          <ol className="ccm-niveaux">
            {NIVEAUX.map((n, i) => (
              <Apparition as="li" key={n.n} delai={i * 0.06}>
                <div className="ccm-niveau">
                  <span className="ccm-niveau__barre" style={{ ["--n" as string]: n.n }} aria-hidden="true" />
                  <p className="ccm-niveau__lit">{n.lit}</p>
                  <p>{n.lettre}</p>
                </div>
              </Apparition>
            ))}
          </ol>
        </div>
      </section>

      {/* Questions */}
      <section className="vt-section" aria-labelledby="ccm-questions">
        <div className="vt-wrap">
          <div className="vt-tete">
            <h2 id="ccm-questions" className="titre vt-h2">Vos questions</h2>
          </div>
          <dl className="vt-questions">
            <div>
              <dt>Mon enfant a-t-il besoin d&apos;un écran ?</dt>
              <dd>Non. Il reçoit une lettre en papier et répond sur papier. Seul le parent passe par le site, pour créer le héros et transmettre ses choix.</dd>
            </div>
            <div>
              <dt>Combien de temps prend l&apos;inscription ?</dt>
              <dd>Environ cinq minutes, avec votre enfant à côté de vous : il répond aux questions-jeux, vous remplissez la fiche.</dd>
            </div>
            <div>
              <dt>Comment son choix nous parvient-il ?</dt>
              <dd>Il coche sa réponse en bas de la lettre. Vous nous la transmettez avec le code imprimé sur la lettre, et la suivante en tient compte.</dd>
            </div>
            <div>
              <dt>Faut-il envoyer une photo de mon enfant ?</dt>
              <dd>Non. Une description suffit : cheveux, lunettes, signe distinctif. La photo reste facultative.</dd>
            </div>
            <div>
              <dt>Ses frères et sœurs peuvent-ils lire aussi ?</dt>
              <dd>Oui. L&apos;histoire peut faire parler plusieurs enfants, chacun avec ses répliques à son niveau.</dd>
            </div>
            <div>
              <dt>Qui vérifie le contenu ?</dt>
              <dd>Chaque lettre est relue par une personne de l&apos;équipe avant l&apos;envoi, pour l&apos;histoire, les images et le niveau.</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="vt-section vt-section--orange" aria-labelledby="ccm-fin">
        <div className="vt-wrap ccm-fin">
          <h2 id="ccm-fin" className="titre titre--contour vt-h2">Sa première lettre pour 1 €</h2>
          <div className="vt-actions">
            <Link href={CTA.href} className="btn btn--jaune">{CTA.libelle}</Link>
            <Link href="/tarifs" className="vt-lien">Voir les tarifs</Link>
          </div>
        </div>
      </section>
    </Cadre>
  );
}
