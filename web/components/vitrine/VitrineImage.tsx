"use client";
/**
 * Illustration de la vitrine, fluide (elle prend la largeur de son parent).
 * Cherche chaque identifiant dans /img/form/manifest.json, dans l'ordre, puis une source directe,
 * et sinon affiche le repli : un dessin SVG maison sur un aplat de la DA. Jamais d'emoji.
 * Pendant la lecture du manifeste, la boîte garde son ratio et reste unie (pas d'image cassée).
 * Licence MIT.
 */
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Dessin, type NomDessin } from "./Dessins";

type Entree = { fichier: string; alt?: string; ratio?: string };
type Manifeste = Record<string, Entree>;

const DOSSIER = "/img/form/";
let promesse: Promise<Manifeste | null> | null = null;
let lu: Manifeste | null | undefined;

function manifeste(): Promise<Manifeste | null> {
  if (!promesse) {
    promesse = fetch(`${DOSSIER}manifest.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Manifeste>) : null))
      .catch(() => null)
      .then((m) => (lu = m && typeof m === "object" ? m : null));
  }
  return promesse;
}

type Candidat = { src: string; alt?: string };

function candidats(m: Manifeste | null | undefined, ids: string[], src?: string): Candidat[] {
  const liste: Candidat[] = [];
  for (const id of ids) {
    const e = m?.[id];
    if (e?.fichier) liste.push({ src: `${DOSSIER}${e.fichier}`, alt: e.alt });
  }
  if (src) liste.push({ src });
  return liste;
}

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
  const cle = ids.join("|");
  const [liste, setListe] = useState<Candidat[] | null>(() => (lu === undefined ? null : candidats(lu, ids, src)));
  const [rang, setRang] = useState(0);

  useEffect(() => {
    let vivant = true;
    manifeste().then((m) => {
      if (vivant) {
        setListe(candidats(m, cle ? cle.split("|") : [], src));
        setRang(0);
      }
    });
    return () => {
      vivant = false;
    };
  }, [cle, src]);

  const [l, h] = ratio.split(":").map(Number);
  const style = { aspectRatio: `${l || 4} / ${h || 3}`, "--vt-fond": fond } as CSSProperties;
  const courant = liste?.[rang];

  return (
    <span className={`vt-image${className ? ` ${className}` : ""}`} style={style} data-etat={liste === null ? "attente" : courant ? "image" : "repli"}>
      {courant ? (
        <img
          key={courant.src}
          src={courant.src}
          alt={alt || courant.alt || ""}
          loading={prioritaire ? "eager" : "lazy"}
          decoding="async"
          onError={() => setRang((r) => r + 1)}
        />
      ) : liste !== null ? (
        repli ?? (
          <span className="vt-image__repli" role={alt ? "img" : undefined} aria-label={alt || undefined}>
            <Dessin nom={dessin} className="vt-image__dessin" />
          </span>
        )
      ) : null}
    </span>
  );
}

export default VitrineImage;
