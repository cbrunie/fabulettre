"use client";
/**
 * <PhotoReference label="Ajouter une photo (facultatif)" onChange={(dataUrl) => ...} />
 * Photo de référence pour dessiner le héros. Tout reste dans le navigateur : la photo est
 * redimensionnée (512 px au plus) dans un canvas et rendue en dataURL JPEG. Aucun envoi réseau.
 * Licence MIT.
 */
import { useId, useRef, useState } from "react";
import "./form-kit.css";

export const PHOTO_COTE_MAX = 512;

/** Redimensionne une image (512 px au plus sur le grand côté) et la rend en dataURL JPEG. Local. */
export async function redimensionnerImage(fichier: Blob, coteMax = PHOTO_COTE_MAX, qualite = 0.85): Promise<string> {
  let source: CanvasImageSource;
  let l: number;
  let h: number;
  let liberer = () => {};
  if (typeof createImageBitmap === "function") {
    // Respecte l'orientation EXIF des photos de téléphone.
    const bmp = await createImageBitmap(fichier, { imageOrientation: "from-image" });
    source = bmp;
    l = bmp.width;
    h = bmp.height;
    liberer = () => bmp.close();
  } else {
    const url = URL.createObjectURL(fichier);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      source = img;
      l = img.naturalWidth;
      h = img.naturalHeight;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  try {
    const k = Math.min(1, coteMax / Math.max(l, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(l * k));
    canvas.height = Math.max(1, Math.round(h * k));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas indisponible");
    ctx.fillStyle = "#fff"; // fond blanc pour les PNG transparents
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", qualite);
  } finally {
    liberer();
  }
}

export type PhotoReferenceProps = {
  /** Texte du bouton d'ajout. */
  label?: string;
  /** dataURL JPEG (512 px au plus) ou null quand la photo est retirée. */
  onChange: (dataUrl: string | null) => void;
  /** Photo déjà choisie (pour revenir sur l'écran). */
  valeur?: string | null;
  /** Couleur de la partie : parent (bleu) par défaut. */
  role?: "parent" | "enfant";
  className?: string;
};

export function PhotoReference({
  label = "Ajouter une photo (facultatif)",
  onChange,
  valeur,
  role = "parent",
  className,
}: PhotoReferenceProps) {
  const id = useId();
  const [interne, setInterne] = useState<string | null>(valeur ?? null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [travail, setTravail] = useState(false);
  const galerie = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const apercu = valeur !== undefined ? valeur : interne;

  async function choisir(input: HTMLInputElement) {
    const f = input.files?.[0];
    input.value = ""; // permet de reprendre la même photo après « Retirer »
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setErreur("Ce fichier n'est pas une image.");
      return;
    }
    setErreur(null);
    setTravail(true);
    try {
      const url = await redimensionnerImage(f);
      setInterne(url);
      onChange(url);
    } catch {
      setErreur("Impossible de lire cette image. Essayez une photo JPEG ou PNG.");
    } finally {
      setTravail(false);
    }
  }

  function retirer() {
    setInterne(null);
    setErreur(null);
    onChange(null);
    galerie.current?.focus();
  }

  return (
    <div className={`fk-photo fk-role--${role}${className ? ` ${className}` : ""}`} aria-busy={travail || undefined}>
      <div className="fk-photo__ligne">
        <div className="fk-photo__rond" data-vide={apercu ? undefined : ""}>
          {apercu ? (
            <img src={apercu} alt="Aperçu de la photo de référence" className="fk-photo__img" />
          ) : (
            <svg viewBox="0 0 64 64" aria-hidden="true" className="fk-photo__silhouette">
              <circle cx="32" cy="25" r="11" />
              <path d="M12 56 Q14 40 32 40 Q50 40 52 56Z" />
            </svg>
          )}
        </div>
        <div className="fk-photo__actions">
          <input
            ref={galerie}
            id={`${id}-galerie`}
            className="fk-photo__input"
            type="file"
            accept="image/*"
            onChange={(e) => choisir(e.currentTarget)}
          />
          <label htmlFor={`${id}-galerie`} className="fk-photo__bouton">
            {travail ? "Préparation…" : apercu ? "Changer de photo" : label}
          </label>
          {/* Sur téléphone : ouvre directement l'appareil photo. */}
          <input
            ref={camera}
            id={`${id}-camera`}
            className="fk-photo__input"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => choisir(e.currentTarget)}
          />
          <label htmlFor={`${id}-camera`} className="fk-photo__lien fk-photo__lien--camera">
            Prendre une photo
          </label>
          {apercu && (
            <button type="button" className="fk-photo__lien" onClick={retirer}>
              Retirer
            </button>
          )}
        </div>
      </div>
      <p className="fk-photo__mention">
        La photo sert seulement à dessiner le héros. Elle reste sur cet appareil et n&apos;est jamais publiée.
      </p>
      {erreur && (
        <p className="fk-photo__erreur" role="alert">
          {erreur}
        </p>
      )}
    </div>
  );
}

export default PhotoReference;
