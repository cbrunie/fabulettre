"use client";
/**
 * <Illu id="univers-ninja" taille={120} libelle="Ninja" />
 * Vignette BD lue dans /img/form/manifest.json (format { "<id>": { fichier, alt, ratio } }).
 * Le manifeste est chargé une seule fois par onglet (cache de module). La boîte garde sa taille
 * pendant le chargement (pas de saut de mise en page). Sans manifeste ou sans image : un dessin SVG
 * de dessins.tsx (trait encre, aplats DA), ou le `repli` fourni. Jamais d'emoji.
 * Licence MIT.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { DessinSvg, dessinPour, fondDe, FOND_HEX } from "./dessins";
import "./form-kit.css";

/**
 * `fichier` : nom dans /img/form/, ou chemin absolu (« /lettres/fiches/00_fiche_leo.webp ») pour une image déjà publiée.
 * `recadre` : [x, y, largeur, hauteur] en fractions de l'image source, pour montrer une seule pose d'une planche.
 */
export type EntreeManifeste = { fichier: string; alt?: string; ratio?: string; recadre?: [number, number, number, number] };
export type Manifeste = Record<string, EntreeManifeste>;

const DOSSIER = "/img/form/";
let manifestePromesse: Promise<Manifeste | null> | null = null;
/** undefined tant que le manifeste n'est pas lu ; ensuite le manifeste ou null. */
let manifesteLu: Manifeste | null | undefined;

/** Charge le manifeste une fois (cache de module). Renvoie null s'il manque ou s'il est illisible. */
export function chargerManifeste(): Promise<Manifeste | null> {
  if (!manifestePromesse) {
    manifestePromesse = fetch(`${DOSSIER}manifest.json`, { cache: "force-cache" })
      .then((r) => (r.ok ? (r.json() as Promise<Manifeste>) : null))
      .catch(() => null)
      .then((m) => (manifesteLu = m && typeof m === "object" ? m : null));
  }
  return manifestePromesse;
}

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

type Etat = "attente" | "image" | "repli";

export type IlluProps = {
  /** Clé du manifeste, ex. "univers-ninja". */
  id: string;
  /** Largeur en px. La hauteur suit le ratio du manifeste (carré par défaut). */
  taille?: number;
  /** Libellé lisible : sert d'alt de secours et d'initiale du repli. */
  libelle?: string;
  /** Ratio à réserver avant lecture du manifeste (ex. "4:3"). Par défaut "1:1". */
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
  // Manifeste déjà lu (remontage côté client) : on affiche tout de suite, sans image vide.
  const [entree, setEntree] = useState<EntreeManifeste | null>(() => manifesteLu?.[id] ?? null);
  const [etat, setEtat] = useState<Etat>(() =>
    manifesteLu === undefined ? "attente" : manifesteLu?.[id]?.fichier ? "image" : "repli",
  );
  const [chargeeSrc, setChargeeSrc] = useState<string | null>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let vivant = true;
    chargerManifeste().then((m) => {
      if (!vivant) return;
      const e = m?.[id];
      if (e?.fichier) {
        setEntree(e);
        setEtat("image");
      } else {
        setEntree(null);
        setEtat("repli");
      }
    });
    return () => {
      vivant = false;
    };
  }, [id]);

  // Image déjà en cache avant l'hydratation : onLoad ne viendra pas.
  useEffect(() => {
    const el = img.current;
    if (etat === "image" && el?.complete && el.naturalWidth > 0) setChargeeSrc(el.getAttribute("src"));
  }, [etat, entree]);

  const h = rapport(entree?.ratio ?? ratio);
  const style = { "--fk-l": `${taille}px`, "--fk-h": `${Math.round(taille * h)}px` } as CSSProperties;
  const src = entree ? (entree.fichier.startsWith("/") ? entree.fichier : `${DOSSIER}${entree.fichier}`) : "";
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
          ref={img}
          className="fk-illu__img"
          style={styleImg}
          key={src}
          src={src}
          alt={alt}
          width={taille}
          height={Math.round(taille * h)}
          loading={prioritaire ? "eager" : "lazy"}
          decoding="async"
          data-chargee={chargeeSrc === src ? "" : undefined}
          onLoad={() => setChargeeSrc(src)}
          onError={() => setEtat("repli")}
        />
      )}
      {etat === "repli" && (repli ?? <ReplIllu id={id} libelle={libelle} />)}
    </span>
  );
}

export default Illu;
