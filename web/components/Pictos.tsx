/** Pictos SVG maison (trait noir épais, aplats de la palette Fabulettre). Licence MIT, créés par l'équipe. */
import { CHEVEUX_COULEURS, PEAUX } from "@/lib/catalogue";

const ENCRE = "#04070A";

/** Vignettes des trois styles de dessin (question « Le dessin que tu préfères »). */
export function VignetteStyle({ style, className }: { style: string; className?: string }) {
  if (style === "manga" || style === "grands_yeux") {
    return (
      <svg viewBox="0 0 160 100" className={className} aria-hidden="true">
        <rect x="2" y="2" width="156" height="96" rx="12" fill="#fff" stroke={ENCRE} strokeWidth="4" />
        {[12, 22, 32, 42, 52, 62, 72, 82].map((y) => (
          <line key={y} x1="10" y1={y + 4} x2={50 - (y % 20)} y2={y + 4} stroke={ENCRE} strokeWidth="2" />
        ))}
        <path d="M58 30 Q80 6 108 22 L116 14 L114 30 Q126 46 118 66 Q104 90 82 88 Q58 86 56 62 Q50 44 58 30Z" fill="#FDF9B4" stroke={ENCRE} strokeWidth="4" />
        <path d="M58 34 L66 20 L72 32 L80 14 L88 30 L98 12 L104 30 L114 22 L112 40 Q90 30 58 40Z" fill={ENCRE} />
        <ellipse cx="74" cy="56" rx="9" ry="12" fill={ENCRE} />
        <ellipse cx="102" cy="56" rx="9" ry="12" fill={ENCRE} />
        <circle cx="77" cy="51" r="3.5" fill="#fff" />
        <circle cx="105" cy="51" r="3.5" fill="#fff" />
        <path d="M82 74 Q89 80 96 74" fill="none" stroke={ENCRE} strokeWidth="3" strokeLinecap="round" />
        <path d="M128 74 l10 -6 M130 84 l12 -2" stroke="#18C8D0" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
  if (style === "comic_us" || style === "boum") {
    return (
      <svg viewBox="0 0 160 100" className={className} aria-hidden="true">
        <defs>
          <pattern id="trame" width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="1.8" fill="#18C8D0" />
          </pattern>
        </defs>
        <rect x="2" y="2" width="156" height="96" rx="12" fill="#fff" stroke={ENCRE} strokeWidth="4" />
        <rect x="6" y="6" width="148" height="88" rx="9" fill="url(#trame)" />
        <path d="M80 8 L92 30 L118 18 L110 42 L148 46 L116 60 L134 86 L102 74 L90 96 L78 74 L48 90 L58 64 L14 62 L50 46 L28 22 L62 32 Z" fill="#FCDB01" stroke={ENCRE} strokeWidth="4" strokeLinejoin="round" />
        <path d="M80 26 L88 42 L106 38 L96 52 L114 60 L92 62 L88 80 L78 64 L60 72 L66 56 L48 48 L68 44 Z" fill="#FF5F00" stroke={ENCRE} strokeWidth="3" strokeLinejoin="round" />
      </svg>
    );
  }
  // BD européenne : grand décor plein de détails.
  return (
    <svg viewBox="0 0 160 100" className={className} aria-hidden="true">
      <rect x="2" y="2" width="156" height="96" rx="12" fill="#FDF9B4" stroke={ENCRE} strokeWidth="4" />
      <circle cx="128" cy="24" r="10" fill="#FCDB01" stroke={ENCRE} strokeWidth="3" />
      <path d="M6 70 Q40 40 76 64 Q110 42 154 62 L154 92 Q154 96 150 96 L10 96 Q6 96 6 92Z" fill="#9BD86B" stroke={ENCRE} strokeWidth="3" />
      <rect x="30" y="44" width="30" height="24" fill="#fff" stroke={ENCRE} strokeWidth="3" />
      <path d="M26 46 L45 30 L64 46Z" fill="#FF5F00" stroke={ENCRE} strokeWidth="3" strokeLinejoin="round" />
      <rect x="41" y="54" width="8" height="14" fill="#18C8D0" stroke={ENCRE} strokeWidth="2" />
      <path d="M96 66 L104 40 L112 66Z" fill="#3c9a4a" stroke={ENCRE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M112 68 L118 50 L124 68Z" fill="#3c9a4a" stroke={ENCRE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M70 84 q6 -6 12 0 q6 -6 12 0" fill="none" stroke={ENCRE} strokeWidth="2.5" />
      <circle cx="22" cy="84" r="3" fill="#FF5F00" stroke={ENCRE} strokeWidth="1.5" />
      <circle cx="134" cy="84" r="3" fill="#FCDB01" stroke={ENCRE} strokeWidth="1.5" />
      <path d="M80 20 q4 -4 8 0 q4 -4 8 0" fill="none" stroke={ENCRE} strokeWidth="2" />
    </svg>
  );
}

/** Portrait du héros dessiné à partir de la fiche (aucune photo). */
export function Avatar({
  forme, couleur, peau, signes, className,
}: { forme: string | null; couleur: string | null; peau: string | null; signes: string[]; className?: string }) {
  const c = CHEVEUX_COULEURS.find((x) => x.id === couleur)?.hex ?? "#5a3a22";
  const p = PEAUX.find((x) => x.id === peau)?.hex ?? "#eec19c";
  const a = (id: string) => signes.includes(id);
  const trait = { stroke: ENCRE, strokeWidth: 4, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 140 150" className={className} role="img" aria-label="Portrait du héros, dessiné d'après la fiche">
      {/* cheveux derrière la tête */}
      {(forme === "longs" || forme === "raides") && <path d="M30 60 Q30 22 70 22 Q110 22 110 60 L114 112 L26 112Z" fill={c} {...trait} />}
      {forme === "tresses" && (
        <>
          <path d="M28 66 q-6 14 2 26 q-8 12 2 24" fill="none" stroke={c} strokeWidth="14" strokeLinecap="round" />
          <path d="M112 66 q6 14 -2 26 q8 12 -2 24" fill="none" stroke={c} strokeWidth="14" strokeLinecap="round" />
        </>
      )}
      {/* corps */}
      <path d="M28 150 Q30 112 70 110 Q110 112 112 150Z" fill={a("capuche") ? "#3c9a4a" : "#18C8D0"} {...trait} />
      {a("capuche") && <path d="M44 114 Q70 134 96 114" fill="none" {...trait} />}
      {a("sac") && <path d="M40 120 L50 150 M100 120 L90 150" stroke="#C98A12" strokeWidth="7" />}
      {/* tête */}
      <circle cx="70" cy="68" r="38" fill={p} {...trait} />
      {/* cheveux devant */}
      {(forme === "courts" || forme === "raides" || forme === "longs" || forme === "tresses" || !forme) && (
        <path d="M32 62 Q34 28 70 28 Q106 28 108 62 Q92 46 70 50 Q50 44 32 62Z" fill={c} {...trait} />
      )}
      {(forme === "boucles" || forme === "frises") &&
        [[38, 46], [50, 34], [66, 28], [82, 30], [96, 38], [104, 52], [34, 60], [106, 64]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={forme === "frises" ? 13 : 11} fill={c} {...trait} />
        ))}
      {forme === "en_epis" && <path d="M32 62 L36 36 L48 44 L54 24 L66 38 L74 20 L82 38 L94 26 L96 44 L108 40 L108 62 Q90 48 70 50 Q50 46 32 62Z" fill={c} {...trait} />}
      {forme === "rases" && <path d="M34 56 Q38 32 70 30 Q102 32 106 56 Q88 44 70 44 Q52 44 34 56Z" fill={c} opacity=".75" {...trait} />}
      {/* chapeaux et bandeau */}
      {a("casquette") && <path d="M34 50 Q40 22 72 24 Q102 26 104 50Z M98 48 L128 52 L104 56Z" fill="#FF5F00" {...trait} />}
      {a("bonnet") && <path d="M32 54 Q34 18 70 18 Q106 18 108 54Z" fill="#FF5F00" {...trait} />}
      {a("bandeau") && <path d="M33 54 Q70 40 107 54 L107 62 Q70 48 33 62Z M106 56 l18 -6 l-4 14Z" fill="#3c9a4a" {...trait} />}
      {/* yeux */}
      <circle cx="56" cy="70" r="4.5" fill={ENCRE} />
      <circle cx="84" cy="70" r="4.5" fill={ENCRE} />
      {a("lunettes") && (
        <g fill="none" stroke="#E0262B" strokeWidth="4">
          <circle cx="56" cy="70" r="11" />
          <circle cx="84" cy="70" r="11" />
          <path d="M67 70 h6" />
        </g>
      )}
      {a("taches") && [[48, 84], [54, 88], [44, 89], [86, 84], [92, 88], [96, 83]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill="#a0522d" />)}
      {a("pansement") && <rect x="62" y="76" width="16" height="7" rx="2" fill="#FDF9B4" stroke={ENCRE} strokeWidth="2" transform="rotate(-15 70 79)" />}
      {/* bouche */}
      <path d="M56 90 Q70 102 84 90" fill={a("dent") || a("appareil") ? "#fff" : "none"} stroke={ENCRE} strokeWidth="4" strokeLinecap="round" />
      {a("dent") && <rect x="66" y="91" width="6" height="5" fill={ENCRE} />}
      {a("appareil") && <path d="M58 92 L82 92" stroke="#8a8a8a" strokeWidth="2" />}
    </svg>
  );
}

/** Drapeau damier d'arrivée. */
export function Drapeau({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <path d="M5 3 V26" stroke={ENCRE} strokeWidth="3" strokeLinecap="round" />
      <rect x="6" y="4" width="18" height="13" fill="#fff" stroke={ENCRE} strokeWidth="2" />
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((k) => ((r + k) % 2 === 0 ? <rect key={`${r}${k}`} x={6 + k * 4.5} y={4 + r * 4.33} width="4.5" height="4.33" fill={ENCRE} /> : null)))}
    </svg>
  );
}
