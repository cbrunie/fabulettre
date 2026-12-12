"use client";
/**
 * <Illu id="univers-ninja" taille={120} libelle="Ninja" />
 * Vignette BD lue dans /img/form/manifest.json (format { "<id>": { fichier, alt, ratio } }).
 * Le manifeste est chargé une seule fois par onglet (cache de module). La boîte garde sa taille
 * pendant le chargement (pas de saut de mise en page). Sans manifeste ou sans image : repli sobre
 * (aplat DA, contour encre, forme simple, initiale du libellé), ou le `repli` fourni. Jamais d'emoji.
 * Licence MIT.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./form-kit.css";

export type EntreeManifeste = { fichier: string; alt?: string; ratio?: string };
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

const FONDS = ["var(--jaune, #FCDB01)", "var(--turquoise, #18C8D0)", "var(--creme, #FDF9B4)", "#FFB27A"];
const FORMES = ["rond", "etoile", "carre", "goutte"] as const;

function hachage(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Repli par défaut : aplat de la palette, forme simple au trait encre, initiale du libellé. */
export function ReplIllu({ id, libelle }: { id: string; libelle?: string }) {
  const h = hachage(id);
  const fond = FONDS[h % FONDS.length];
  const forme = FORMES[(h >>> 3) % FORMES.length];
  const initiale = libelle?.trim().charAt(0).toLocaleUpperCase("fr-FR");
  return (
    <span className="fk-illu__repli" style={{ background: fond }} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="fk-illu__forme">
        {forme === "rond" && <circle cx="50" cy="50" r="30" />}
        {forme === "carre" && <rect x="22" y="22" width="56" height="56" rx="14" />}
        {forme === "goutte" && <path d="M50 16 Q76 46 76 60 A26 26 0 0 1 24 60 Q24 46 50 16Z" />}
        {forme === "etoile" && (
          <path d="M50 14 L59 38 L85 38 L64 54 L72 80 L50 64 L28 80 L36 54 L15 38 L41 38Z" />
        )}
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
  const src = entree ? `${DOSSIER}${entree.fichier}` : "";
  const alt = decoratif ? "" : entree?.alt || libelle || "";

  return (
    <span
      className={`fk-illu${className ? ` ${className}` : ""}`}
      style={style}
      data-etat={etat}
      role={etat === "repli" && !decoratif && libelle ? "img" : undefined}
      aria-label={etat === "repli" && !decoratif && libelle ? libelle : undefined}
    >
      {etat === "image" && entree && (
        <img
          ref={img}
          className="fk-illu__img"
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
