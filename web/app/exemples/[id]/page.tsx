import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cadre } from "@/components/vitrine/Cadre";
import { LettreCadre } from "@/components/vitrine/LettreCadre";
import { Apparition, CarteVivante } from "@/components/vitrine/Mouvement";
import { CTA } from "@/components/vitrine/donnees";
import nina from "@/public/lettres/nina-ch1/chapter.json";
import ines from "@/public/lettres/ines-ch7/chapter.json";
import sacha from "@/public/lettres/sacha-ch2/chapter.json";
import timeo from "@/public/lettres/timeo-ch1/chapter.json";

/** Lettres publiées dans /public/lettres/<id>/ (page A4 + illustrations). */
const LETTRES: Record<string, { heros: string; titre: string; accroche: string; contexte: string; pages: number; pdf?: { href: string; nom: string; poids: string }; autre?: { href: string; libelle: string }; cases: { n: number; alt: string }[] }> = {
  "leo-ch4": {
    heros: "Léo",
    titre: "Le tunnel aux perles d'or",
    accroche: "Sous la trappe, quelqu'un ronfle…",
    contexte:
      "Léo, 6 ans, en CP. Chapitre 4 de sa saison médiévale. Il avait choisi de descendre par la trappe et trouvé la lettre précédente trop dure.",
    pages: 4,
    pdf: { href: "/lettres/leo-ch4/lettre-leo-ch4.pdf", nom: "Fabulettre-Leo-lettre-4.pdf", poids: "2 Mo" },
    autre: { href: "/exemples/leo-ch4-opt2", libelle: "Et s'il avait choisi de prévenir la Reine ? Lire l'autre lettre" },
    cases: [
      { n: 1, alt: "Tom ouvre la trappe ; Léo regarde le trou noir d'un air méfiant" },
      { n: 3, alt: "Tom tombé en bas de l'escalier, son bouclier sur la tête comme un chapeau" },
      { n: 5, alt: "Tom, rouge comme une tomate, les mains sur son ventre qui gargouille" },
      { n: 6, alt: "Léo plié de rire pendant que Moustache gratte la terre" },
      { n: 8, alt: "Léo accroupi ramasse une route de perles d'or dans le tunnel" },
      { n: 10, alt: "Léo et Tom figés devant la petite porte ronde dont la poignée tourne" },
    ],
  },
  "leo-ch4-opt2": {
    heros: "Léo",
    titre: "Le sourcil de la Reine",
    accroche: "Un sourcil levé… et tout se tait.",
    contexte:
      "Le même chapitre 4, si Léo avait choisi l'autre chemin : prévenir la Reine avant de descendre. Même héros, même semaine, une autre lettre.",
    pages: 4,
    pdf: { href: "/lettres/leo-ch4-opt2/lettre-leo-ch4-option2.pdf", nom: "Fabulettre-Leo-lettre-4-reine.pdf", poids: "2,1 Mo" },
    autre: { href: "/exemples/leo-ch4", libelle: "Et s'il était descendu par la trappe ? Lire l'autre lettre" },
    cases: [
      { n: 1, alt: "Léo retient Tom, les mains déjà sur l'anneau de la trappe ; Moustache dort dessus" },
      { n: 2, alt: "Tom et Léo foncent vers la grande salle, Moustache reste assis" },
      { n: 3, alt: "Tom glisse sur le sol ciré jusqu'au trône" },
      { n: 6, alt: "La trappe grande ouverte : Moustache a disparu" },
      { n: 7, alt: "La Reine ramasse une plume noire et blanche, Léo la regarde" },
      { n: 10, alt: "Au fond de l'escalier, deux grands yeux jaunes s'allument" },
    ],
  },
  "nina-ch1": {
    heros: "Nina", titre: nina.titre, accroche: nina.accroche, pages: 4,
    contexte: "Nina, 9 ans, CM1. Au chapitre 1, une malle oubliée au grenier entraîne Nina et son petit frère Malo dans la serre de Mamie Rose.",
    cases: [
      { n: 1, alt: "Nina monte à l’échelle dans le grenier pendant que Malo la retient" },
      { n: 6, alt: "Nina et Malo courent sous la pluie vers la serre" },
      { n: 9, alt: "Malo montre à Nina une trappe dans le sol de la serre" },
    ],
  },
  "ines-ch7": {
    heros: "Inès", titre: ines.titre, accroche: ines.accroche, pages: 4,
    contexte: "Inès, 7 ans, CE1. Au chapitre 7, Inès et Lina fouillent le vaisseau de Papi Jo. Que fait ce vieux robot dans le placard ?",
    cases: [
      { n: 1, alt: "Inès découvre un petit robot en cuivre dans un placard du vaisseau" },
      { n: 4, alt: "Inès rit devant Lina qui a une crêpe sur la tête" },
      { n: 6, alt: "Le robot projette une image bleue de Papi Jo devant Inès et Lina" },
    ],
  },
  "sacha-ch2": {
    heros: "Sacha", titre: sacha.titre, accroche: sacha.accroche, pages: 4,
    contexte: "Sacha, 7 ans, CE1. Au chapitre 2, Sacha et Zoé ouvrent un mystérieux rouleau dans le dojo. Le parchemin est tout blanc.",
    cases: [
      { n: 1, alt: "Zoé tend le rouleau à Sacha à la lueur d’une lanterne" },
      { n: 4, alt: "Sacha rattrape le parchemin qui s’envole sous les yeux de Biscuit" },
      { n: 10, alt: "Sacha et Zoé suivent Biscuit dans le jardin de pierres au clair de lune" },
    ],
  },
  "timeo-ch1": {
    heros: "Timéo", titre: timeo.titre, accroche: timeo.accroche, pages: 4,
    contexte: "Timéo, 8 ans, CE2. Au chapitre 1, un voleur s’en prend à la collection de cartes de Timéo. Avec son chat Pistache, il suit sa piste sur les toits.",
    cases: [
      { n: 1, alt: "Timéo et son chat Pistache observent le village depuis un toit" },
      { n: 3, alt: "Timéo et Pistache inspectent l’album de cartes sur le tatami" },
      { n: 9, alt: "Timéo et Pistache sautent ensemble au-dessus du fil à grelots" },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(LETTRES).map((id) => ({ id }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const l = LETTRES[id];
  return l ? { title: `${l.heros} : ${l.titre} · Fabulettre`, description: l.contexte } : {};
}

export default async function Lettre({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const l = LETTRES[id];
  if (!l) notFound();
  return (
    <Cadre>
      <section className="vt-entete ex-lettre__entete">
        <div className="vt-wrap vt-entre">
          <Link href="/exemples" className="vt-lien ex-retour">
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 10 H4 M9 5 L4 10 L9 15" />
            </svg>
            Tous les exemples
          </Link>
          <h1 className="titre titre--contour">{l.titre}</h1>
          <p className="vt-lead">{l.contexte}</p>
        </div>
      </section>
      <div className="damier" aria-hidden="true" />

      <section className="vt-section" aria-label="La lettre">
        <div className="vt-wrap">
          <LettreCadre src={`/lettres/${id}/index.html`} titre={`Lettre de ${l.heros} : ${l.titre}`} pages={l.pages} pdf={l.pdf} />
          <p className="ex-lettre__note">La lettre s’adapte à votre écran et s’imprime sur quatre pages A4, en couleur ou en noir et blanc.</p>
          {l.autre && (
            <p className="ex-lettre__note">
              <Link href={l.autre.href} className="vt-lien">{l.autre.libelle}</Link>
            </p>
          )}
        </div>
      </section>

      <section className="vt-section vt-section--jaune" aria-labelledby="ex-cases">
        <div className="vt-wrap">
          <div className="vt-tete">
            <h2 id="ex-cases" className="titre vt-h2">Les cases en grand</h2>
            <p className="vt-lead">{l.accroche}</p>
          </div>
          <ul className="ex-cases">
            {l.cases.map((c, i) => (
              <Apparition as="li" key={c.n} delai={(i % 3) * 0.07}>
                <CarteVivante className="vt-cadre ex-case">
                  <img src={`/lettres/${id}/ill-c${c.n}.webp`} alt={c.alt} loading="lazy" decoding="async" width={1344} height={756} />
                </CarteVivante>
              </Apparition>
            ))}
          </ul>
        </div>
      </section>

      <section className="vt-section vt-section--orange" aria-labelledby="ex-fin">
        <div className="vt-wrap ccm-fin">
          <h2 id="ex-fin" className="titre titre--contour vt-h2">La même chose, avec votre enfant en héros</h2>
          <Link href={CTA.href} className="btn btn--jaune">{CTA.libelle}</Link>
        </div>
      </section>
    </Cadre>
  );
}
