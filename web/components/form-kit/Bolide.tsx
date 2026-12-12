"use client";
/**
 * <Bolide etape={3} /> : la mascotte sert de barre de progression du formulaire.
 * Une caisse à savon roule sur une piste en damier et gagne une pièce à chaque étape (1 à 6),
 * selon la feuille de référence brand/bolide.md : bois brut, puis volant et phares, peinture orange,
 * turbo, aileron, cape. Toujours la petite roue turquoise, l'étoile, le fanion et le siège vide.
 * Image : <Illu id="bolide-N">, avec en repli le dessin SVG ci-dessous.
 * Mouvements (ressort motion) en transform et opacity ; rien ne bouge sous prefers-reduced-motion. Licence MIT.
 */
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Illu } from "./Illu";
import "./form-kit.css";

export const ETAPES_BOLIDE = 6;

/** Index de question (0 à total-1) vers une étape du bolide (1 à 6), réparties régulièrement. */
export function etapeDepuisProgression(i: number, total: number): number {
  if (!Number.isFinite(i) || !Number.isFinite(total) || total <= 1) return i > 0 ? ETAPES_BOLIDE : 1;
  const f = Math.min(1, Math.max(0, i / (total - 1)));
  return 1 + Math.round(f * (ETAPES_BOLIDE - 1));
}

const NOMS = ["la caisse en bois", "le volant et les phares", "la peinture orange", "le turbo", "l'aileron", "la cape de héros"];

export type BolideProps = {
  /** Étape de 1 à 6. */
  etape: number;
  /** Avancement fin sur la piste, de 0 à 1 (par défaut : déduit de l'étape). */
  avancement?: number;
  /** Nom accessible de la barre. */
  libelle?: string;
  /** Texte lu par les lecteurs d'écran (par défaut : « Étape n sur 6 »). */
  texte?: string;
  /** Largeur du bolide en px (la piste prend toute la largeur disponible). */
  taille?: number;
  className?: string;
};

const RESSORT = { type: "spring", stiffness: 260, damping: 22, mass: 0.8 } as const;

export function Bolide({ etape, avancement, libelle = "Progression", texte, taille = 96, className }: BolideProps) {
  const e = Math.min(ETAPES_BOLIDE, Math.max(1, Math.round(etape)));
  const reduit = useReducedMotion();
  const premiere = useRef(e);
  const [saut, setSaut] = useState(0);
  useEffect(() => {
    if (e !== premiere.current) {
      premiere.current = e;
      setSaut((n) => n + 1);
    }
  }, [e]);

  const p = Math.min(1, Math.max(0, avancement ?? (e - 1) / (ETAPES_BOLIDE - 1)));
  const style = { "--fk-bolide": `${taille}px` } as CSSProperties;
  const anim = reduit ? { duration: 0 } : RESSORT;

  return (
    <div
      className={`fk-bolide${className ? ` ${className}` : ""}`}
      style={style}
      role="progressbar"
      aria-label={libelle}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(p * 100)}
      aria-valuetext={texte ?? `Étape ${e} sur ${ETAPES_BOLIDE} : ${NOMS[e - 1]}`}
    >
      <div className="fk-bolide__rail" aria-hidden="true">
        <motion.div className="fk-bolide__glisseur" initial={false} animate={{ x: `${p * 100}%` }} transition={anim}>
          <div className="fk-bolide__voiture">
            <motion.span
              key={saut}
              className="fk-bolide__saut"
              initial={false}
              animate={saut && !reduit ? { y: [0, -10, 0], rotate: [0, -4, 0] } : undefined}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              <Illu id={`bolide-${e}`} taille={taille} ratio="3:2" decoratif repli={<BolideSvg etape={e} animer={saut > 0 && !reduit} />} />
            </motion.span>
            <AnimatePresence>
              {saut > 0 && !reduit && (
                <motion.span key={saut} className="fk-bolide__eclats" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 0.45, duration: 0.2 }}>
                  {[[-14, -12, "#04070A"], [0, -18, "#FCDB01"], [14, -10, "#18C8D0"]].map(([dx, dy, c], k) => (
                    <motion.i
                      key={k}
                      className="fk-eclat"
                      style={{ background: c as string, left: `${30 + k * 20}%` }}
                      initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                      animate={{ x: dx as number, y: dy as number, scale: 1, opacity: [0, 1, 0] }}
                      transition={{ duration: 0.5, delay: k * 0.04, ease: "easeOut" }}
                    />
                  ))}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
      <div className="fk-bolide__piste" aria-hidden="true">
        <div className="fk-bolide__damier" />
        <div className="fk-bolide__zone">
          <motion.div className="fk-bolide__cache" initial={false} animate={{ x: `${p * 100}%` }} transition={anim} />
        </div>
      </div>
    </div>
  );
}

const ENCRE = "#04070A";
const ORANGE = "#FF5F00";
const JAUNE = "#FCDB01";
const CREME = "#FDF9B4";
const TURQUOISE = "#18C8D0";
const GRIS = "#B5B2AA";
const BOIS = "#E9C58A";

/** Une pièce qui « pop » en arrivant (seulement quand le bolide change d'étape sous les yeux). */
function Piece({ animer, children, delai = 0 }: { animer: boolean; children: ReactNode; delai?: number }) {
  return (
    <motion.g
      initial={animer ? { scale: 0, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 16, delay: delai }}
      style={{ transformBox: "fill-box", transformOrigin: "center" }}
    >
      {children}
    </motion.g>
  );
}

function Etoile({ x, y, r, fill = JAUNE }: { x: number; y: number; r: number; fill?: string }) {
  const p: string[] = [];
  for (let k = 0; k < 10; k++) {
    const a = (Math.PI / 5) * k - Math.PI / 2;
    const rr = k % 2 ? r * 0.45 : r;
    p.push(`${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`);
  }
  return <path d={`M${p.join(" L")}Z`} fill={fill} stroke={ENCRE} strokeWidth={2.5} strokeLinejoin="round" />;
}

/**
 * La caisse à savon de brand/bolide.md, vue de trois-quarts, nez vers la gauche.
 * Seules les pièces de l'étape atteinte apparaissent ; `animer` les fait « pop » à l'arrivée.
 */
export function BolideSvg({ etape, animer = false }: { etape: number; animer?: boolean }) {
  const t = 3.5;
  const peint = etape >= 3;
  return (
    <svg viewBox="0 0 150 100" className="fk-bolide__svg" aria-hidden="true">
      <g strokeLinejoin="round" strokeLinecap="round" stroke={ENCRE}>
        <ellipse cx="76" cy="93" rx="58" ry="4" fill={ENCRE} opacity=".18" stroke="none" />

        {/* 6 : cape turquoise nouée au dossier */}
        {etape >= 6 && (
          <Piece animer={animer}>
            <path d="M110 30 Q126 22 144 30 Q136 36 146 42 Q128 44 112 40Z" fill={TURQUOISE} strokeWidth={t} />
          </Piece>
        )}
        {/* 5 : aileron arrière */}
        {etape >= 5 && (
          <Piece animer={animer} delai={0.05}>
            <path d="M128 46 L132 28" strokeWidth={t} />
            <path d="M120 22 H146 Q148 28 142 30 H122Z" fill={TURQUOISE} strokeWidth={t} />
          </Piece>
        )}
        {/* Fanion à damier sur antenne tordue (toutes les étapes) */}
        <path d="M122 44 L118 34 L124 26 L119 16 L123 6" fill="none" strokeWidth={2.5} />
        <path d="M123 6 L106 11 L123 17Z" fill="#fff" strokeWidth={2.5} />
        <path d="M117 8 L111.5 9.6 L117 11.3Z M117 11.3 L117 14.6 L111.5 12.9Z M123 9 L117 11.3 V8Z" fill={ENCRE} stroke="none" />

        {/* Siège vide : dossier et coussin crème à pois turquoise */}
        <path d="M100 44 V26 Q100 22 104 22 H110 Q114 22 114 26 V44" fill={peint ? ORANGE : BOIS} strokeWidth={t} />
        <path d="M84 44 Q84 36 92 36 H104 Q108 36 108 44Z" fill={CREME} strokeWidth={t} />
        <circle cx="92" cy="40" r="1.6" fill={TURQUOISE} stroke="none" />
        <circle cx="100" cy="39" r="1.6" fill={TURQUOISE} stroke="none" />

        {/* 4 : turbo (gourde turquoise) et petits nuages */}
        {etape >= 4 && (
          <Piece animer={animer} delai={0.05}>
            <path d="M128 52 H142 Q146 52 146 57 Q146 62 142 62 H128Z" fill={TURQUOISE} strokeWidth={t} />
            <circle cx="140" cy="72" r="4" fill={CREME} strokeWidth={2.5} />
            <circle cx="147" cy="68" r="3" fill={CREME} strokeWidth={2.5} />
          </Piece>
        )}

        {/* Caisse : bois brut à l'étape 1, moitié avant orange à l'étape 2, entièrement orange ensuite */}
        <path d="M14 74 Q12 62 26 58 L66 52 Q70 46 78 46 H124 Q130 46 130 54 V74 Q130 78 126 78 H18 Q14 78 14 74Z" fill={peint ? ORANGE : BOIS} strokeWidth={t} />
        {etape === 2 && <path d="M14 74 Q12 62 26 58 L66 52 Q70 46 72 46 V78 H18 Q14 78 14 74Z" fill={ORANGE} strokeWidth={t} />}
        {!peint && <path d={etape === 2 ? "M74 58 H128 M74 68 H128" : "M22 66 H128 M40 57 V77 M86 47 V77"} fill="none" strokeWidth={1.8} opacity=".55" />}
        {/* 3 : bande de course crème sur le dessus */}
        {etape >= 3 && <path d="M30 60 L66 55 Q70 50 78 50 H126" fill="none" stroke={CREME} strokeWidth={4} />}
        {/* 5 : bande à damier le long du bas de caisse */}
        {etape >= 5 && (
          <Piece animer={animer} delai={0.1}>
            <rect x="34" y="70" width="80" height="6" fill="#fff" strokeWidth={2} />
            {Array.from({ length: 10 }, (_, k) => <rect key={k} x={34 + k * 8} y={k % 2 ? 73 : 70} width="8" height="3" fill={ENCRE} stroke="none" />)}
          </Piece>
        )}
        {/* L'étoile jaune peinte sur le flanc (toujours) */}
        <Etoile x={84} y={63} r={etape === 1 ? 9 : 10} />

        {/* 1 : direction à la corde ; 2 : vrai volant */}
        {etape === 1 ? (
          <path d="M26 60 Q50 40 84 42" fill="none" stroke="#8A5A32" strokeWidth={2.5} strokeDasharray="1 4" />
        ) : (
          <Piece animer={animer && etape === 2}>
            <path d="M74 46 L80 34" strokeWidth={t} />
            <ellipse cx="80" cy="32" rx="7" ry="5" fill="none" strokeWidth={t} />
          </Piece>
        )}
        {/* 2 : phares en bocaux de confiture */}
        {etape >= 2 && (
          <Piece animer={animer && etape === 2} delai={0.06}>
            <rect x="16" y="54" width="9" height="10" rx="2" fill={JAUNE} strokeWidth={2.5} />
            <path d="M16 56 H25" strokeWidth={2} />
          </Piece>
        )}
        {/* 3 : klaxon à poire jaune */}
        {etape >= 3 && (
          <Piece animer={animer && etape === 3} delai={0.08}>
            <path d="M62 50 L68 44" strokeWidth={2.5} />
            <circle cx="69" cy="42" r="3.6" fill={JAUNE} strokeWidth={2.5} />
          </Piece>
        )}
        {/* 6 : médaille étoile sur le nez, traits de vitesse */}
        {etape >= 6 && (
          <Piece animer={animer} delai={0.1}>
            <circle cx="30" cy="66" r="6" fill={JAUNE} strokeWidth={2.5} />
            <Etoile x={30} y={66} r={3.6} fill="#fff" />
            <path d="M136 82 H148 M132 88 H144" strokeWidth={2.5} />
          </Piece>
        )}

        {/* Roues : grosses roues arrière (moyeux jaunes dès l'étape 4), petite roue de poussette turquoise à l'avant */}
        <circle cx="112" cy="80" r="13" fill={ENCRE} />
        <circle cx="112" cy="80" r="5" fill={etape >= 4 ? JAUNE : GRIS} strokeWidth={2} />
        <circle cx="58" cy="82" r="10" fill={ENCRE} />
        <circle cx="58" cy="82" r="3.5" fill={GRIS} strokeWidth={2} />
        <circle cx="32" cy="84" r="8" fill={TURQUOISE} strokeWidth={t} />
        <path d="M32 77 V91 M25 84 H39 M27 79 L37 89 M37 79 L27 89" stroke="#fff" strokeWidth={1.5} />
        <circle cx="32" cy="84" r="2" fill={ENCRE} stroke="none" />
      </g>
    </svg>
  );
}

export default Bolide;
