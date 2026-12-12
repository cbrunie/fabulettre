import type { Metadata } from "next";
import Link from "next/link";
import { Cadre } from "@/components/vitrine/Cadre";
import { Coeur, Dessin, Enveloppe, Etoile, Lune, Plume } from "@/components/vitrine/Dessins";
import { EnveloppeLeo } from "@/components/vitrine/EnveloppeLeo";
import { Apparition, CarteVivante, Compteur, Parallaxe } from "@/components/vitrine/Mouvement";
import { VitrineImage } from "@/components/vitrine/VitrineImage";
import { BoutonTelecharger } from "@/components/vitrine/BoutonTelecharger";
import { CTA, ETAPES, UNIVERS } from "@/components/vitrine/donnees";
import "./accueil.css";

export const metadata: Metadata = {
  title: "Fabulettre : le feuilleton par la poste dont votre enfant est le héros",
  description:
    "Une lettre illustrée chaque semaine pendant 3 mois. Votre enfant de 6 à 12 ans est le héros, il choisit la suite, et chaque lettre suit son niveau de lecture.",
};

function Fleche() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10 H16 M11 5 L16 10 L11 15" />
    </svg>
  );
}

/** Repli du visuel d'accueil : deux vraies cases de la lettre de Léo, une enveloppe et des étoiles dessinées. */
function CollageLeo() {
  return (
    <span className="acc-collage" aria-hidden="true">
      <span className="acc-collage__case acc-collage__case--1">
        <img src="/lettres/leo-ch4/ill-c2.webp" alt="" width={1344} height={756} />
      </span>
      <span className="acc-collage__case acc-collage__case--2">
        <img src="/lettres/leo-ch4/ill-c8.webp" alt="" width={1024} height={1024} />
      </span>
      <span className="acc-collage__bulle">C&apos;est sûr, Tom ?</span>
      <Enveloppe className="acc-collage__env" />
    </span>
  );
}

export default function Accueil() {
  return (
    <Cadre className="acc">
      {/* 1. Promesse */}
      <section className="acc-hero" aria-labelledby="acc-titre">
        <Parallaxe className="vt-deco acc-hero__deco1" amplitude={30}>
          <Etoile />
        </Parallaxe>
        <Parallaxe className="vt-deco acc-hero__deco2" amplitude={50}>
          <Lune />
        </Parallaxe>
        <div className="vt-wrap acc-hero__grille">
          <div className="acc-hero__texte vt-entre">
            <p className="acc-hero__pastille">Pour les 6 à 12 ans</p>
            <h1 id="acc-titre" className="titre titre--contour acc-hero__titre">
              Le feuilleton par la poste dont votre enfant est le héros
            </h1>
            <p className="vt-lead acc-hero__lead">
              Une lettre illustrée chaque semaine pendant 3 mois. Votre enfant choisit la suite, et la lettre
              d&apos;après la raconte, à son niveau de lecture.
            </p>
            <div className="vt-actions">
              <Link href={CTA.href} className="btn btn--jaune acc-hero__cta">{CTA.libelle}</Link>
              <Link href="/exemples/leo-ch4" className="vt-lien">
                Lire la lettre de Léo <Fleche />
              </Link>
            </div>
            <p className="acc-hero__prix">Saison de 12 lettres : 59 € par la poste, 29 € à imprimer.</p>
          </div>
          <div className="acc-hero__visuel vt-pose">
            <VitrineImage
              ids={["vitrine-hero"]}
              alt="Un enfant ouvre une enveloppe et découvre une bande dessinée dont il est le héros"
              ratio="1:1"
              repli={<CollageLeo />}
              prioritaire
              className="acc-hero__img"
            />
          </div>
        </div>
      </section>
      <div className="damier" aria-hidden="true" />

      {/* 2. Le moment : l'enveloppe de Léo s'ouvre */}
      <EnveloppeLeo />

      {/* 3. Comment ça marche */}
      <section className="vt-section" aria-labelledby="acc-etapes">
        <div className="vt-wrap">
          <div className="vt-tete">
            <h2 id="acc-etapes" className="titre vt-h2">Comment ça marche, en 4 étapes</h2>
            <p className="vt-lead">De la fiche du héros à la boîte aux lettres, puis de son choix à la lettre suivante.</p>
          </div>
          <ol className="vt-etapes">
            {ETAPES.map((e, i) => (
              <Apparition as="li" key={e.n} delai={i * 0.08}>
                <CarteVivante className="vt-carte vt-etape">
                  <VitrineImage ids={[`vitrine-etape-${e.n}`]} src={e.src} alt={e.alt ?? ""} ratio="4:3" dessin={e.dessin} fond={i % 2 ? "var(--creme)" : "var(--jaune)"} />
                  <div className="vt-etape__haut">
                    <span className="vt-num" aria-hidden="true">
                      <Etoile fond={i % 2 ? "#18C8D0" : "#FCDB01"} branches={8} />
                      <span>{e.n}</span>
                    </span>
                    <h3 className="vt-h3">{e.titre}</h3>
                  </div>
                  <p>{e.texte}</p>
                </CarteVivante>
              </Apparition>
            ))}
          </ol>
          <p className="acc-suite">
            <Link href="/comment-ca-marche" className="vt-lien">Voir chaque étape en détail <Fleche /></Link>
          </p>
        </div>
      </section>

      {/* 4. La saison, en chiffres */}
      <section className="vt-section vt-section--jaune acc-saison" aria-labelledby="acc-saison">
        <Parallaxe className="vt-deco acc-saison__deco1" amplitude={44}>
          <Enveloppe />
        </Parallaxe>
        <Parallaxe className="vt-deco acc-saison__deco2" amplitude={28}>
          <Plume />
        </Parallaxe>
        <div className="vt-wrap acc-saison__grille">
          <Apparition className="acc-saison__img">
            <VitrineImage
              ids={["vitrine-enfant-lit"]}
              src="/lettres/leo-ch4/ill-c6.webp"
              alt="Léo, plié de rire, sa lanterne à la main, pendant que son chat gratte la terre du tunnel"
              ratio="4:3"
              dessin="lune"
              fond="var(--creme)"
            />
          </Apparition>
          <div className="acc-saison__texte">
            <h2 id="acc-saison" className="titre vt-h2">Une saison de 12 lettres</h2>
            <p className="vt-lead">
              Une lettre par semaine, chaque fois un chapitre complet qui finit sur un suspense. Assez long pour
              devenir un rendez-vous, assez court pour ne jamais lasser.
            </p>
            <ul className="acc-chiffres">
              <li><Compteur valeur={12} className="acc-chiffres__n" /><span>lettres illustrées</span></li>
              <li><Compteur valeur={3} className="acc-chiffres__n" /><span>mois de feuilleton</span></li>
              <li><Compteur valeur={2} className="acc-chiffres__n" /><span>choix à chaque fin de lettre</span></li>
              <li><Compteur valeur={4} className="acc-chiffres__n" /><span>niveaux de lecture, du déchiffrage à la lecture fluide</span></li>
            </ul>
          </div>
        </div>
      </section>

      {/* 5. Les univers */}
      <section className="vt-section vt-section--blanc" aria-labelledby="acc-univers">
        <div className="vt-wrap">
          <div className="vt-tete">
            <h2 id="acc-univers" className="titre vt-h2">Six univers au choix</h2>
            <p className="vt-lead">
              Votre enfant ne choisit pas dans une liste : il répond à des questions-jeux, et ses réponses dessinent
              son univers, le style des images et le ton de l&apos;histoire.
            </p>
          </div>
          <ul className="vt-univers">
            {UNIVERS.map((u, i) => (
              <Apparition as="li" key={u.id} delai={(i % 3) * 0.07}>
                <CarteVivante className="vt-carte vt-univers__carte">
                  <VitrineImage ids={[`vitrine-univers-${u.id}`, `univers-${u.id}`]} src={u.src} alt="" ratio="4:3" dessin={u.dessin} fond={u.fond} />
                  <div className="vt-univers__texte">
                    <h3 className="vt-h3">{u.nom}</h3>
                    <p>{u.phrase}</p>
                  </div>
                </CarteVivante>
              </Apparition>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Le héros lui ressemble */}
      <section className="vt-section acc-ressemble" aria-labelledby="acc-ressemble">
        <div className="vt-wrap acc-ressemble__grille">
          <div className="acc-ressemble__texte">
            <h2 id="acc-ressemble" className="titre vt-h2">Un héros qui lui ressemble</h2>
            <p className="vt-lead">
              Avant la première lettre, on dessine la fiche de son héros. Lunettes rondes rouges, boucles brunes, dent en
              moins : Léo garde son allure dans chaque case, de la première lettre à la douzième.
            </p>
            <p>Ses proches entrent aussi dans l&apos;histoire. Chez Léo, sa maîtresse est devenue reine et son chat mène l&apos;enquête.</p>
            <Link href="/exemples" className="btn btn--clair">Voir les exemples</Link>
          </div>
          <div className="acc-ressemble__images">
            <Apparition className="acc-ressemble__fiche">
              <CarteVivante className="vt-cadre">
                <img src="/lettres/fiches/00_fiche_leo.webp" alt="La fiche de Léo : le même garçon dessiné de face, de trois quarts et de profil" width={1000} height={1000} loading="lazy" decoding="async" />
              </CarteVivante>
            </Apparition>
            <Apparition className="acc-ressemble__case" delai={0.1}>
              <CarteVivante className="vt-cadre">
                <img src="/lettres/leo-ch4/ill-c7.webp" alt="Dans la lettre, Léo tient une perle d'or à la lumière de sa lanterne" width={1344} height={756} loading="lazy" decoding="async" />
              </CarteVivante>
            </Apparition>
          </div>
        </div>
      </section>

      {/* 7. Pour les parents, avec un avis imaginé */}
      <section className="vt-section vt-section--encre acc-parents" aria-labelledby="acc-parents">
        <div className="vt-wrap acc-parents__grille">
          <div>
            <h2 id="acc-parents" className="titre vt-h2">Ce que les parents y trouvent</h2>
            <ul className="acc-promesses">
              <li>
                <Dessin nom="lune" className="acc-promesses__ico" />
                <span><strong>Un moment à deux, le soir.</strong> Vous lisez le récit, il lit son héros : vous n&apos;êtes plus celui qui dit « va lire ».</span>
              </li>
              <li>
                <Dessin nom="enveloppe" className="acc-promesses__ico" />
                <span><strong>Aucun écran pour l&apos;enfant.</strong> Tout se passe sur papier, de l&apos;enveloppe au message codé.</span>
              </li>
              <li>
                <Dessin nom="livre" className="acc-promesses__ico" />
                <span><strong>Une lecture à sa mesure.</strong> S&apos;il coche « trop dur », la lettre suivante raccourcit ses phrases et grossit ses répliques.</span>
              </li>
              <li>
                <Dessin nom="plume" className="acc-promesses__ico" />
                <span><strong>Relue avant chaque envoi.</strong> Une personne de l&apos;équipe lit chaque lettre avant qu&apos;elle parte.</span>
              </li>
            </ul>
          </div>
          <Apparition as="figure" className="acc-avis">
            <VitrineImage ids={["vitrine-parent-confiance"]} src="/lettres/leo-ch4/ill-c5.webp" alt="" ratio="4:3" dessin="coeur" fond="var(--creme)" />
            <blockquote>
              <p>
                « Le mardi, il guette le facteur. Il lit les répliques de son chevalier à voix haute, et c&apos;est lui
                qui me réclame l&apos;histoire. »
              </p>
            </blockquote>
            <figcaption>
              <strong>Claire, maman de Léo</strong>
              <span>Avis imaginé pour illustrer : Claire et Léo sont des personnages inventés.</span>
            </figcaption>
          </Apparition>
        </div>
      </section>

      {/* 8. Appel final */}
      <section className="vt-section vt-section--orange acc-fin" aria-labelledby="acc-fin">
        <Parallaxe className="vt-deco acc-fin__deco" amplitude={36}>
          <Coeur />
        </Parallaxe>
        <div className="vt-wrap acc-fin__grille">
          <Apparition className="acc-fin__img">
            <VitrineImage ids={["vitrine-famille", "vitrine-boite-aux-lettres"]} src="/lettres/leo-ch4/ill-c1.webp" alt="Léo, Tom et le chat Moustache devant la trappe ouverte" ratio="4:3" dessin="boite" fond="var(--jaune)" />
          </Apparition>
          <div className="acc-fin__texte">
            <h2 className="titre titre--contour vt-h2 acc-fin__titre" id="acc-fin">Sa première lettre pour 1 €</h2>
            <p className="vt-lead">
              Cinq minutes ensemble pour créer son héros. La première lettre arrive, et vous décidez ensuite de
              continuer la saison.
            </p>
            <Link href={CTA.href} className="btn btn--jaune acc-fin__cta">{CTA.libelle}</Link>
          </div>
        </div>
      </section>
    </Cadre>
  );
}
