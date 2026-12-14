"use client";
/**
 * Illustration de la vitrine, fluide (elle prend la largeur de son parent).
 * Cherche chaque identifiant dans /img/form/manifest.json, dans l'ordre, puis une source directe,
 * et sinon affiche le repli : un dessin SVG maison sur un aplat de la DA. Jamais d'emoji.
 * Licence MIT.
 */
import { useState, type CSSProperties, type ReactNode } from "react";
import { illustration } from "@/lib/illustrations";
import { Dessin, type NomDessin } from "./Dessins";

export type VitrineImageProps = {
  /** Identifiants du manifeste, essayés dans l'ordre. */
  ids?: string[];
  /** Image directe (ex. une case de la lettre de Léo), essayée après le manifeste. */
  src?: string;
  /** Texte alternatif ; vide si l'image est décorative. */
  alt: string;
  /** Ratio largeur:hauteur réservé, ex. "4:3". */
  ratio?: string;
  /** Dessin de repli. */
  dessin?: NomDessin;
  /** Repli entièrement personnalisé (prioritaire sur `dessin`). */
  repli?: ReactNode;
  /** Aplat du repli. */
  fond?: string;
  prioritaire?: boolean;
  className?: string;
};

export function VitrineImage({
  ids = [],
  src,
  alt,
  ratio = "4:3",
  dessin = "etoile",
  repli,
  fond = "var(--jaune)",
  prioritaire,
  className,
}: VitrineImageProps) {
  const [erreurs, setErreurs] = useState<string[]>([]);
  const entree = ids.map(illustration).find((e) => e && !erreurs.includes(e.src));
  const courant = entree?.src ?? (src && !erreurs.includes(src) ? src : null);

  const [l, h] = ratio.split(":").map(Number);
  const style = { aspectRatio: `${l || 4} / ${h || 3}`, "--vt-fond": fond } as CSSProperties;

  return (
    <span className={`vt-image${className ? ` ${className}` : ""}`} style={style} data-etat={courant ? "image" : "repli"}>
      {courant ? (
        <img
          key={courant}
          src={courant}
          alt={alt && (entree?.alt || alt)}
          loading={prioritaire ? "eager" : "lazy"}
          fetchPriority={prioritaire ? "high" : "auto"}
          decoding="async"
          onError={() => setErreurs((liste) => [...liste, courant])}
        />
      ) : (
        repli ?? (
          <span className="vt-image__repli" role={alt ? "img" : undefined} aria-label={alt || undefined}>
            <Dessin nom={dessin} className="vt-image__dessin" />
          </span>
        )
      )}
    </span>
  );
}

export default VitrineImage;
