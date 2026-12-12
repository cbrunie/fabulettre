/** En-tête orange des pages intérieures : titre qui entre au chargement, décors en parallaxe. Licence MIT. */
import type { ReactNode } from "react";
import { Dessin, type NomDessin } from "./Dessins";
import { Parallaxe } from "./Mouvement";

export function EnTete({
  titre,
  lead,
  dessins = ["etoile", "enveloppe"],
  children,
  image,
}: {
  image?: { src: string; alt: string };
  titre: string;
  lead?: ReactNode;
  dessins?: [NomDessin, NomDessin];
  children?: ReactNode;
}) {
  return (
    <>
      <section className={`vt-entete${image ? " vt-entete--image" : ""}`}>
        <Parallaxe className="vt-deco vt-entete__deco1" amplitude={28}>
          <Dessin nom={dessins[0]} />
        </Parallaxe>
        <Parallaxe className="vt-deco vt-entete__deco2" amplitude={46}>
          <Dessin nom={dessins[1]} />
        </Parallaxe>
        <div className="vt-wrap vt-entre">
          <h1 className="titre titre--contour">{titre}</h1>
          {lead && <p className="vt-lead">{lead}</p>}
          {children}
          {image && (
            <span className="vt-cadre vt-entete__img vt-pose">
              <img src={image.src} alt={image.alt} width={1344} height={756} decoding="async" />
            </span>
          )}
        </div>
      </section>
      <div className="damier" aria-hidden="true" />
    </>
  );
}

export default EnTete;
