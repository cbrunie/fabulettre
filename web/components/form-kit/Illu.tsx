"use client";
/**
 * <Illu id="univers-ninja" taille={120} libelle="Ninja" />
 * La vignette réserve sa place dès le HTML initial. En cas d'erreur, dessin SVG ou repli fourni.
 * Licence MIT.
 */
import { useState, type CSSProperties, type ReactNode } from "react";
import { illustration } from "@/lib/illustrations";
import { DessinSvg, dessinPour, fondDe, FOND_HEX } from "./dessins";
import "./form-kit.css";

/** "4:3" -> 0.75 (hauteur / largeur). Par défaut carré. */
export function rapport(ratio?: string): number {
  const m = /^\s*(\d+(?:\.\d+)?)\s*[:/x]\s*(\d+(?:\.\d+)?)\s*$/.exec(ratio ?? "");
  if (!m) return 1;
  const l = Number(m[1]);
  const h = Number(m[2]);
  return l > 0 && h > 0 ? h / l : 1;
}

/** Repli par défaut : un dessin SVG à la DA (dessins.tsx) sur un fond de la palette. Sans dessin connu : étoile et initiale. */
export function ReplIllu({ id, libelle }: { id: string; libelle?: string }) {
  const nom = dessinPour(id);
  if (nom) {
    return (
      <span className="fk-illu__repli" style={{ background: FOND_HEX[fondDe(nom)] }} aria-hidden="true">
        <DessinSvg nom={nom} className="fk-illu__dessin" />
      </span>
    );
  }
  const initiale = libelle?.trim().charAt(0).toLocaleUpperCase("fr-FR");
  return (
    <span className="fk-illu__repli" style={{ background: FOND_HEX.jaune }} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="fk-illu__forme">
        <path d="M50 14 L59 38 L85 38 L64 54 L72 80 L50 64 L28 80 L36 54 L15 38 L41 38Z" />
      </svg>
      {initiale && <span className="fk-illu__initiale">{initiale}</span>}
    </span>
  );
}

export type IlluProps = {
  /** Clé du manifeste, ex. "univers-ninja". */
  id: string;
  /** Largeur en px. La hauteur suit le ratio du manifeste (carré par défaut). */
  taille?: number;
  /** Libellé lisible : sert d'alt de secours et d'initiale du repli. */
  libelle?: string;
  /** Ratio de repli (ex. "4:3"). Par défaut "1:1". */
  ratio?: string;
  /** Repli personnalisé (ex. le bolide SVG) à la place du repli par défaut. */
  repli?: ReactNode;
  /** Image purement décorative (le texte voisin dit déjà tout) : alt vide. */
  decoratif?: boolean;
  /** Chargement immédiat (image au-dessus de la ligne de flottaison). */
  prioritaire?: boolean;
  className?: string;
};

export function Illu({ id, taille = 120, libelle, ratio, repli, decoratif, prioritaire, className }: IlluProps) {
  const entree = illustration(id);
  const [erreur, setErreur] = useState<string | null>(null);
  const etat = entree && entree.src !== erreur ? "image" : "repli";
  const h = rapport(entree?.ratio ?? ratio);
  const style = { "--fk-l": `${taille}px`, "--fk-h": `${Math.round(taille * h)}px` } as CSSProperties;
  const r = entree?.recadre;
  const styleImg: CSSProperties | undefined = r
    ? { position: "absolute", left: 0, top: 0, width: `${100 / r[2]}%`, height: `${100 / r[3]}%`, maxWidth: "none", objectFit: "fill",
        transform: `translate(${-r[0] * 100}%, ${-r[1] * 100}%)` }
    : undefined;
  const alt = decoratif ? "" : entree?.alt || libelle || "";

  return (
    <span
      className={`fk-illu${r ? " fk-illu--recadre" : ""}${className ? ` ${className}` : ""}`}
      style={style}
      data-etat={etat}
      role={etat === "repli" && !decoratif && libelle ? "img" : undefined}
      aria-label={etat === "repli" && !decoratif && libelle ? libelle : undefined}
    >
      {etat === "image" && entree && (
        <img
          className="fk-illu__img"
          style={styleImg}
          key={entree.src}
          src={entree.src}
          alt={alt}
          width={taille}
          height={Math.round(taille * h)}
          loading={prioritaire ? "eager" : "lazy"}
          decoding="async"
          onError={() => setErreur(entree.src)}
        />
      )}
      {etat === "repli" && (repli ?? <ReplIllu id={id} libelle={libelle} />)}
    </span>
  );
}

export default Illu;
