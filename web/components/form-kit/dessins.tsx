/**
 * Dessins de repli du formulaire : petites scènes SVG à la DA (trait encre épais, aplats de la palette).
 * Servent tant que l'illustration du manifeste n'existe pas ou ne charge pas. Jamais d'emoji.
 * Chaque dessin tient dans un carré 100 x 100. Créés par l'équipe, licence MIT.
 */
import type { ReactNode } from "react";

const E = "#04070A"; // encre
const O = "#FF5F00"; // orange
const J = "#FCDB01"; // jaune
const C = "#FDF9B4"; // crème
const T = "#18C8D0"; // turquoise
const B = "#FFFFFF";
const G = "#B5B2AA"; // gris piste
const BOIS = "#E9C58A";
const BRUN = "#8A5A32";
const NUIT = "#1E4FD8";

export type Fond = "creme" | "blanc" | "jaune" | "turquoise" | "nuit";
export const FOND_HEX: Record<Fond, string> = { creme: C, blanc: B, jaune: J, turquoise: "#9BE7EA", nuit: NUIT };

type Dessin = { fond: Fond; svg: ReactNode };

const etoile = (cx: number, cy: number, r: number, fill = J) => {
  const p: string[] = [];
  for (let k = 0; k < 10; k++) {
    const a = (Math.PI / 5) * k - Math.PI / 2;
    const rr = k % 2 ? r * 0.45 : r;
    p.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return <path d={`M${p.join(" L")}Z`} fill={fill} />;
};
const oeil = (x: number, y: number, r = 3.2) => (
  <g stroke="none">
    <circle cx={x} cy={y} r={r} fill={E} />
    <circle cx={x + r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill={B} />
  </g>
);

const D: Record<string, Dessin> = {
  dragon: {
    fond: "creme",
    svg: (
      <>
        <path d="M30 52 L14 34 L20 56 L8 58 L28 66Z" fill={T} />
        <path d="M30 78 Q12 82 10 70 Q16 74 26 70" fill="none" />
        <ellipse cx="44" cy="66" rx="22" ry="17" fill={O} />
        <path d="M36 72 Q44 78 54 72" fill="none" />
        <path d="M54 30 L50 16 L60 26 M70 28 L76 14 L76 30" fill={J} />
        <circle cx="64" cy="42" r="17" fill={O} />
        <path d="M70 48 Q86 46 86 54 Q84 62 68 58" fill={O} />
        <circle cx="80" cy="53" r="1.4" fill={E} stroke="none" />
        {oeil(62, 38, 4)}
        <path d="M86 50 Q92 44 90 38 M88 56 Q96 54 96 48" stroke={O} strokeWidth="3" fill="none" />
      </>
    ),
  },
  fusee: {
    fond: "nuit",
    svg: (
      <>
        {etoile(18, 22, 6)}
        {etoile(82, 70, 5)}
        <path d="M44 72 Q50 92 56 72Z" fill={J} />
        <path d="M46 72 Q50 84 54 72Z" fill={O} stroke="none" />
        <path d="M38 64 L28 76 L38 74Z M62 64 L72 76 L62 74Z" fill={T} />
        <path d="M50 10 Q66 28 64 70 L36 70 Q34 28 50 10Z" fill={B} />
        <path d="M40 22 Q50 8 60 22Z" fill={O} />
        <circle cx="50" cy="42" r="8" fill={T} />
      </>
    ),
  },
  chateau: {
    fond: "turquoise",
    svg: (
      <>
        <path d="M14 88 V40 H22 V34 H30 V40 H38 V34 H44 V40 H56 V34 H62 V40 H70 V34 H78 V40 H86 V88Z" fill={G} />
        <path d="M40 88 V70 Q50 58 60 70 V88" fill={BRUN} />
        <path d="M44 74 H56 M44 80 H56" strokeWidth="2.5" />
        <path d="M24 54 V64 M76 54 V64" strokeWidth="5" />
        <path d="M50 34 V14" />
        <path d="M50 14 L66 19 L50 24Z" fill={O} />
      </>
    ),
  },
  lune: {
    fond: "nuit",
    svg: (
      <>
        {etoile(80, 20, 6)}
        {etoile(20, 26, 4)}
        <path d="M6 92 Q50 52 94 92Z" fill={G} />
        <circle cx="30" cy="82" r="4" fill={C} />
        <circle cx="68" cy="78" r="3" fill={C} />
        <path d="M36 72 Q36 52 50 52 Q64 52 64 72Z" fill={B} />
        <circle cx="50" cy="62" r="5" fill={T} />
        <path d="M50 52 V40" />
        <circle cx="50" cy="37" r="3.5" fill={O} />
      </>
    ),
  },
  temple: {
    fond: "nuit",
    svg: (
      <>
        <circle cx="76" cy="22" r="11" fill={C} />
        <path d="M10 56 Q50 40 90 56 L80 50 Q50 34 20 50Z" fill={O} />
        <path d="M22 56 H78 V88 H22Z" fill={BRUN} />
        <path d="M18 34 Q50 18 82 34 L74 30 Q50 16 26 30Z" fill={O} />
        <path d="M30 34 H70 V48 H30Z" fill={BRUN} />
        <path d="M42 88 V68 H58 V88" fill={E} />
        <circle cx="34" cy="62" r="3" fill={J} />
      </>
    ),
  },
  jungle: {
    fond: "turquoise",
    svg: (
      <>
        <path d="M52 92 Q48 66 54 40" strokeWidth="8" stroke={BRUN} />
        <path d="M52 92 Q48 66 54 40" fill="none" />
        <path d="M54 40 Q30 26 12 38 Q34 34 54 42 Q40 18 52 8 Q56 26 56 40 Q74 18 92 26 Q70 30 56 42 Q80 40 90 56 Q70 46 56 44Z" fill={T} />
        <path d="M30 62 H70 V76 H30Z" fill={BOIS} />
        <path d="M26 62 L50 50 L74 62Z" fill={O} />
        <path d="M34 76 L30 92 M66 76 L70 92" strokeWidth="3" />
      </>
    ),
  },
  cabane: {
    fond: "creme",
    svg: (
      <>
        <path d="M6 88 H94" />
        <path d="M22 50 H78 V88 H22Z" fill={BOIS} />
        <path d="M22 62 H78 M22 75 H78" strokeWidth="2.5" />
        <path d="M14 52 L50 20 L86 52Z" fill={O} />
        <path d="M42 88 V66 H58 V88" fill={BRUN} />
        <path d="M28 58 H38 V68 H28Z" fill={J} />
      </>
    ),
  },
  maison: {
    fond: "turquoise",
    svg: (
      <>
        <path d="M4 90 H96" />
        <path d="M20 48 H72 V90 H20Z" fill={C} />
        <path d="M12 50 L46 20 L80 50Z" fill={O} />
        <path d="M38 90 V68 H54 V90" fill={T} />
        <path d="M26 56 H36 V66 H26Z M56 56 H66 V66 H56Z" fill={J} />
        <path d="M82 90 V58" strokeWidth="4" />
        <circle cx="82" cy="52" r="10" fill={T} />
      </>
    ),
  },
  carte: {
    fond: "creme",
    svg: (
      <>
        <path d="M10 24 L36 14 L64 24 L90 14 V76 L64 86 L36 76 L10 86Z" fill={C} />
        <path d="M36 14 V76 M64 24 V86" strokeWidth="2.5" />
        <path d="M20 66 Q30 50 44 56 Q58 62 62 46" fill="none" strokeDasharray="3 6" strokeWidth="3.5" />
        <path d="M68 32 L80 44 M80 32 L68 44" stroke={O} strokeWidth="5" />
      </>
    ),
  },
  epee: {
    fond: "creme",
    svg: (
      <>
        <path d="M60 10 Q86 30 78 74 L64 70 Q72 36 52 18Z" fill={O} />
        <path d="M44 14 L52 14 L52 64 L48 70 L44 64Z" fill={BOIS} />
        <path d="M32 64 H64 V71 H32Z" fill={BRUN} />
        <path d="M44 71 H52 V88 H44Z" fill={BRUN} />
        <circle cx="48" cy="90" r="4" fill={J} />
      </>
    ),
  },
  casque: {
    fond: "nuit",
    svg: (
      <>
        {etoile(84, 18, 5)}
        <path d="M20 84 Q16 60 22 48 Q30 20 50 20 Q70 20 78 48 Q84 60 80 84Z" fill={B} />
        <path d="M28 54 Q28 34 50 34 Q72 34 72 54 Q72 70 50 70 Q28 70 28 54Z" fill={T} />
        <path d="M36 46 Q40 40 48 40" stroke={B} strokeWidth="4" fill="none" />
        <path d="M20 84 H80" />
        <circle cx="30" cy="78" r="3" fill={O} />
      </>
    ),
  },
  bandeau: {
    fond: "turquoise",
    svg: (
      <>
        <circle cx="50" cy="52" r="30" fill={E} />
        <path d="M24 46 H76 V60 H24Z" fill={C} />
        {oeil(40, 53, 3.4)}
        {oeil(60, 53, 3.4)}
        <path d="M76 50 L92 40 L88 54 L94 64 L76 58" fill={O} />
        <path d="M24 46 H76 M24 60 H76" stroke={O} strokeWidth="3" />
      </>
    ),
  },
  boussole: {
    fond: "creme",
    svg: (
      <>
        <circle cx="50" cy="52" r="34" fill={J} />
        <circle cx="50" cy="52" r="25" fill={B} />
        <path d="M50 30 L58 52 L50 74 L42 52Z" fill={O} />
        <path d="M50 52 L58 52 L50 74 L42 52Z" fill={B} />
        <circle cx="50" cy="52" r="3" fill={E} />
        <path d="M50 18 V10 M44 10 H56" />
      </>
    ),
  },
  ours: {
    fond: "creme",
    svg: (
      <>
        <circle cx="30" cy="28" r="10" fill={BOIS} />
        <circle cx="70" cy="28" r="10" fill={BOIS} />
        <ellipse cx="50" cy="76" rx="24" ry="18" fill={BOIS} />
        <circle cx="50" cy="44" r="24" fill={BOIS} />
        <ellipse cx="50" cy="52" rx="10" ry="7" fill={C} />
        <path d="M46 50 H54 L50 54Z" fill={E} />
        {oeil(41, 40)}
        {oeil(59, 40)}
        <path d="M60 74 L72 70 L70 82Z" fill={O} />
      </>
    ),
  },
  "chien-robot": {
    fond: "creme",
    svg: (
      <>
        <path d="M30 26 V14" />
        <circle cx="30" cy="12" r="4" fill={O} />
        <path d="M14 30 H50 V58 H14Z" fill={G} />
        <path d="M50 38 H62 V50 H50Z" fill={G} />
        <path d="M26 58 H76 V78 H26Z" fill={G} />
        <path d="M76 62 L90 52" strokeWidth="5" />
        <path d="M32 78 V90 M70 78 V90" strokeWidth="6" />
        <circle cx="26" cy="42" r="5" fill={T} />
        <circle cx="40" cy="42" r="5" fill={T} />
        <path d="M14 30 L8 46" strokeWidth="5" />
      </>
    ),
  },
  renard: {
    fond: "nuit",
    svg: (
      <>
        <path d="M22 18 L36 40 L22 48Z M78 18 L64 40 L78 48Z" fill={O} />
        <path d="M18 40 Q50 22 82 40 Q78 64 50 86 Q22 64 18 40Z" fill={O} />
        <path d="M30 56 Q42 60 50 86 Q58 60 70 56 Q60 70 50 86 Q40 70 30 56Z" fill={B} />
        <circle cx="50" cy="84" r="4" fill={E} stroke="none" />
        {oeil(38, 48)}
        {oeil(62, 48)}
      </>
    ),
  },
  perroquet: {
    fond: "turquoise",
    svg: (
      <>
        <path d="M44 70 L36 94 L48 80 L52 94 L56 72Z" fill={T} />
        <ellipse cx="50" cy="56" rx="20" ry="24" fill={O} />
        <path d="M36 58 Q50 70 62 52" fill={J} />
        <circle cx="52" cy="30" r="16" fill={O} />
        <path d="M62 30 Q78 30 74 46 Q68 40 62 40Z" fill={J} />
        {oeil(50, 27)}
        <path d="M44 16 L40 6 M52 14 L54 4" strokeWidth="3.5" />
      </>
    ),
  },
  chat: {
    fond: "creme",
    svg: (
      <>
        <path d="M80 80 Q96 70 88 50" fill="none" strokeWidth="6" stroke={E} />
        <path d="M80 80 Q96 70 88 50" fill="none" strokeWidth="2.5" stroke={O} />
        <ellipse cx="54" cy="74" rx="26" ry="16" fill={O} />
        <path d="M24 26 L30 44 L40 34Z M64 26 L58 44 L48 34Z" fill={O} />
        <circle cx="44" cy="48" r="20" fill={O} />
        {oeil(37, 46)}
        {oeil(51, 46)}
        <path d="M42 54 L46 54 L44 57Z" fill={E} />
        <path d="M24 52 H32 M56 52 H64" strokeWidth="2" />
      </>
    ),
  },
  "mini-dragon": {
    fond: "creme",
    svg: (
      <>
        <path d="M32 50 L18 36 L22 56Z" fill={T} />
        <circle cx="46" cy="64" r="18" fill={O} />
        <circle cx="54" cy="40" r="16" fill={O} />
        <path d="M46 26 L44 14 L52 24 M62 26 L66 14 L66 28" fill={J} />
        {oeil(56, 38, 4)}
        <path d="M66 46 Q70 48 70 44" fill="none" />
        {etoile(80, 40, 6)}
        {etoile(86, 56, 4)}
      </>
    ),
  },
  "heros-seul": {
    fond: "turquoise",
    svg: (
      <>
        <path d="M34 44 Q18 74 26 92 L50 82 L74 92 Q82 74 66 44Z" fill={O} />
        <circle cx="50" cy="30" r="14" fill={C} />
        <path d="M36 26 H64 V32 H36Z" fill={E} />
        <path d="M38 46 H62 V76 H38Z" fill={J} />
        {etoile(50, 60, 8, O)}
        <path d="M38 50 L22 36 M62 50 L78 36" strokeWidth="6" />
      </>
    ),
  },
  "monstre-rigolo": {
    fond: "creme",
    svg: (
      <>
        <path d="M18 88 V48 Q18 18 50 18 Q82 18 82 48 V88 L72 80 L62 88 L50 80 L38 88 L28 80Z" fill={T} />
        <circle cx="38" cy="42" r="9" fill={B} />
        <circle cx="62" cy="42" r="9" fill={B} />
        {oeil(39, 43, 4)}
        {oeil(61, 43, 4)}
        <path d="M36 58 Q50 74 64 58Z" fill={E} />
        <path d="M44 62 L46 58 M56 62 L54 58" stroke={B} strokeWidth="3" />
        <path d="M30 20 L26 8 L38 16 M70 20 L74 8 L62 16" fill={T} />
      </>
    ),
  },
  "yeux-nuit": {
    fond: "nuit",
    svg: (
      <>
        <path d="M6 58 H94 V90 H6Z" fill={E} />
        <path d="M6 58 H94" stroke={B} strokeWidth="3" />
        <path d="M10 40 H90 V58 H10Z" fill={O} />
        <ellipse cx="38" cy="74" rx="8" ry="6" fill={J} />
        <ellipse cx="62" cy="74" rx="8" ry="6" fill={J} />
        <circle cx="38" cy="74" r="2.5" fill={E} stroke="none" />
        <circle cx="62" cy="74" r="2.5" fill={E} stroke="none" />
      </>
    ),
  },
  lampe: {
    fond: "nuit",
    svg: (
      <>
        <path d="M44 44 L94 20 V84 L44 60Z" fill={J} stroke="none" opacity=".85" />
        <path d="M12 42 H38 V62 H12Z" fill={O} />
        <path d="M38 38 L48 34 V70 L38 66Z" fill={G} />
        <circle cx="24" cy="52" r="3" fill={E} stroke="none" />
        <path d="M70 66 L72 58 L76 66Z M80 50 L82 42 L86 50Z" fill={E} stroke="none" />
      </>
    ),
  },
  lit: {
    fond: "nuit",
    svg: (
      <>
        <path d="M10 40 V86 M90 60 V86" strokeWidth="5" />
        <path d="M10 60 H90 V74 H10Z" fill={B} />
        <path d="M30 52 Q50 44 88 54 V62 H30Z" fill={O} />
        <ellipse cx="22" cy="54" rx="10" ry="6" fill={C} />
        <text x="62" y="34" fontFamily="Archivo, sans-serif" fontWeight="900" fontStyle="italic" fontSize="18" fill={J} stroke="none">z z</text>
      </>
    ),
  },
  bouclier: {
    fond: "creme",
    svg: (
      <>
        <path d="M50 10 L84 22 V48 Q84 76 50 92 Q16 76 16 48 V22Z" fill={T} />
        <path d="M50 22 L72 30 V48 Q72 68 50 80Z" fill={B} stroke="none" opacity=".5" />
        {etoile(50, 50, 18)}
      </>
    ),
  },
  loupe: {
    fond: "creme",
    svg: (
      <>
        <path d="M60 60 L88 88" strokeWidth="12" />
        <path d="M60 60 L88 88" stroke={O} strokeWidth="5" />
        <circle cx="42" cy="42" r="26" fill={B} />
        <circle cx="42" cy="42" r="26" fill={T} opacity=".35" stroke="none" />
        <path d="M28 36 Q32 26 42 24" stroke={B} strokeWidth="5" fill="none" />
      </>
    ),
  },
  rire: {
    fond: "creme",
    svg: (
      <>
        <circle cx="50" cy="52" r="36" fill={J} />
        <path d="M30 42 Q36 34 42 42 M58 42 Q64 34 70 42" fill="none" />
        <path d="M28 56 Q50 90 72 56Z" fill={E} />
        <path d="M38 72 Q50 64 62 72 Q50 82 38 72Z" fill={O} stroke="none" />
        <circle cx="50" cy="50" r="6" fill={O} />
      </>
    ),
  },
  ampoule: {
    fond: "nuit",
    svg: (
      <>
        <path d="M14 30 L6 24 M86 30 L94 24 M50 6 V0 M20 56 H8 M80 56 H92" stroke={J} strokeWidth="5" />
        <path d="M36 70 Q22 56 26 38 Q32 14 50 14 Q68 14 74 38 Q78 56 64 70Z" fill={J} />
        <path d="M36 70 H64 V82 H36Z" fill={G} />
        <path d="M40 90 H60" strokeWidth="6" />
        <path d="M42 56 L50 44 L58 56" fill="none" />
      </>
    ),
  },
  coeur: {
    fond: "creme",
    svg: (
      <>
        <path d="M50 88 Q10 60 12 34 Q14 14 32 14 Q44 14 50 28 Q56 14 68 14 Q86 14 88 34 Q90 60 50 88Z" fill={O} />
        <path d="M26 32 Q28 24 36 24" stroke={B} strokeWidth="5" fill="none" />
      </>
    ),
  },
  nuage: {
    fond: "turquoise",
    svg: (
      <>
        {etoile(80, 22, 8)}
        <path d="M20 74 Q6 74 8 60 Q10 48 24 50 Q26 32 44 34 Q56 22 70 36 Q88 34 88 52 Q96 60 88 72 Q84 76 76 74Z" fill={B} />
      </>
    ),
  },
  eclair: {
    fond: "creme",
    svg: (
      <>
        <path d="M58 6 L22 54 H46 L36 94 L78 40 H54 L66 6Z" fill={J} />
        <path d="M10 30 H22 M6 44 H16 M80 64 H94 M84 78 H92" strokeWidth="4" />
      </>
    ),
  },
  coffre: {
    fond: "creme",
    svg: (
      <>
        <path d="M16 48 H84 V86 H16Z" fill={BRUN} />
        <path d="M16 48 Q16 24 50 24 Q84 24 84 48Z" fill={BRUN} />
        <path d="M16 48 H84 M30 26 V86 M70 26 V86" strokeWidth="3" stroke={J} />
        <path d="M16 48 H84" />
        <path d="M44 52 H56 V64 H44Z" fill={J} />
        {etoile(26, 14, 6)}
        {etoile(80, 10, 4)}
      </>
    ),
  },
  patte: {
    fond: "creme",
    svg: (
      <>
        <ellipse cx="50" cy="66" rx="20" ry="17" fill={O} />
        <ellipse cx="24" cy="44" rx="8" ry="10" fill={O} />
        <ellipse cx="40" cy="28" rx="8" ry="10" fill={O} />
        <ellipse cx="60" cy="28" rx="8" ry="10" fill={O} />
        <ellipse cx="76" cy="44" rx="8" ry="10" fill={O} />
      </>
    ),
  },
  traces: {
    fond: "creme",
    svg: (
      <>
        <ellipse cx="22" cy="80" rx="6" ry="9" fill={E} stroke="none" />
        <ellipse cx="38" cy="66" rx="6" ry="9" fill={E} stroke="none" />
        <ellipse cx="34" cy="44" rx="6" ry="9" fill={E} stroke="none" opacity=".6" />
        <path d="M70 70 L90 90" strokeWidth="10" />
        <circle cx="62" cy="40" r="22" fill={B} />
        <circle cx="62" cy="40" r="22" fill={T} opacity=".35" stroke="none" />
        <text x="54" y="50" fontFamily="Archivo, sans-serif" fontWeight="900" fontSize="28" fill={E} stroke="none">?</text>
      </>
    ),
  },
  heaume: {
    fond: "turquoise",
    svg: (
      <>
        <path d="M50 8 Q62 14 60 24" stroke={O} strokeWidth="7" fill="none" />
        <path d="M22 88 V46 Q22 20 50 20 Q78 20 78 46 V88Z" fill={G} />
        <path d="M28 48 H72 V56 H28Z" fill={E} />
        <path d="M50 56 V88" strokeWidth="3" />
        <path d="M36 66 V78 M64 66 V78" strokeWidth="3" />
      </>
    ),
  },
  planete: {
    fond: "nuit",
    svg: (
      <>
        {etoile(16, 18, 5)}
        {etoile(84, 84, 5)}
        <circle cx="50" cy="50" r="24" fill={O} />
        <path d="M12 60 Q50 30 88 40 Q92 46 82 50" fill="none" stroke={J} strokeWidth="6" />
        <path d="M12 60 Q8 66 18 64" fill="none" stroke={J} strokeWidth="6" />
        <circle cx="42" cy="44" r="4" fill={C} />
      </>
    ),
  },
  mains: {
    fond: "creme",
    svg: (
      <>
        <path d="M8 56 L34 40 Q44 36 52 42 L64 52 Q66 58 60 60 L50 54" fill={O} />
        <path d="M92 56 L66 40 Q56 36 48 42 L40 50 Q38 58 46 58 L54 52" fill={J} />
        <path d="M30 66 L42 76 Q48 80 54 76 L70 64" fill="none" />
        {etoile(50, 18, 8)}
      </>
    ),
  },
  ballon: {
    fond: "turquoise",
    svg: (
      <>
        <circle cx="50" cy="50" r="34" fill={B} />
        <path d="M50 36 L62 44 L58 58 L42 58 L38 44Z" fill={E} />
        <path d="M50 36 V18 M62 44 L80 38 M58 58 L68 76 M42 58 L32 76 M38 44 L20 38" strokeWidth="3" />
      </>
    ),
  },
  dino: {
    fond: "creme",
    svg: (
      <>
        <path d="M12 78 Q30 70 36 56 Q40 36 58 30 Q60 16 74 16 Q90 16 90 28 Q90 38 76 38 L70 40 Q72 64 60 78 Z" fill={T} />
        <path d="M40 54 L44 44 L50 50 L54 38 L58 44 L62 32" fill="none" stroke={O} strokeWidth="4" />
        <path d="M42 78 V90 M58 78 V90" strokeWidth="7" />
        {oeil(78, 25)}
        <path d="M84 32 H90" strokeWidth="3" />
      </>
    ),
  },
  surprise: {
    fond: "creme",
    svg: (
      <>
        <path d="M20 62 H80 V92 H20Z" fill={O} />
        <path d="M20 62 L10 50 H70 L80 62" fill={J} />
        <path d="M50 62 Q40 54 58 48 Q40 42 56 36 Q44 30 52 26" fill="none" strokeWidth="4" />
        <circle cx="52" cy="18" r="11" fill={T} />
        <path d="M46 16 H48 M56 16 H58 M46 22 Q52 26 58 22" strokeWidth="3" fill="none" />
        {etoile(84, 30, 7)}
      </>
    ),
  },
  puzzle: {
    fond: "turquoise",
    svg: (
      <>
        <path d="M18 30 H40 Q36 16 50 16 Q64 16 60 30 H82 V52 Q96 48 96 62 Q96 76 82 72 V88 H60 Q64 76 50 76 Q36 76 40 88 H18 V70 Q6 74 6 60 Q6 46 18 50Z" fill={J} />
        <circle cx="50" cy="52" r="6" fill={O} />
      </>
    ),
  },
  volcan: {
    fond: "creme",
    svg: (
      <>
        <path d="M44 30 Q36 18 46 10 Q50 20 56 12 Q62 22 56 30Z" fill={O} />
        <path d="M10 90 L38 32 H62 L90 90Z" fill={BRUN} />
        <path d="M38 32 H62 L58 44 L52 38 L46 48 L42 38Z" fill={O} />
        <circle cx="26" cy="16" r="6" fill={G} />
        <circle cx="76" cy="14" r="8" fill={G} />
      </>
    ),
  },
  danse: {
    fond: "turquoise",
    svg: (
      <>
        <path d="M34 72 V22 L76 12 V62" fill="none" strokeWidth="6" />
        <path d="M34 22 L76 12 V22 L34 32Z" fill={E} />
        <ellipse cx="26" cy="74" rx="12" ry="9" fill={O} />
        <ellipse cx="68" cy="64" rx="12" ry="9" fill={O} />
        {etoile(84, 86, 6)}
      </>
    ),
  },
  crepe: {
    fond: "creme",
    svg: (
      <>
        <ellipse cx="50" cy="30" rx="24" ry="9" fill={J} />
        <path d="M30 28 Q40 24 46 30 M56 26 Q64 24 70 30" fill="none" stroke={O} strokeWidth="3" />
        <path d="M40 48 Q44 42 40 38 M60 48 Q56 42 60 38" fill="none" strokeWidth="3" />
        <path d="M14 66 H70 Q70 84 42 84 Q14 84 14 66Z" fill={E} />
        <path d="M70 70 H94" strokeWidth="7" />
      </>
    ),
  },
  cartes: {
    fond: "creme",
    svg: (
      <>
        <path d="M14 30 L44 20 L58 78 L28 88Z" fill={T} />
        <path d="M36 16 H66 V76 H36Z" fill={B} />
        <path d="M56 22 L86 30 L74 88 L44 80Z" fill={O} />
        {etoile(51, 46, 10)}
      </>
    ),
  },
  tortue: {
    fond: "creme",
    svg: (
      <>
        <path d="M28 64 V76 M66 64 V76" strokeWidth="7" />
        <ellipse cx="84" cy="58" rx="9" ry="8" fill={T} />
        {oeil(86, 56, 2.4)}
        <path d="M14 66 Q14 30 48 30 Q80 30 80 66Z" fill={T} />
        <path d="M30 40 H64 V56 H30Z" fill={O} />
        <path d="M47 40 V56" strokeWidth="3" />
      </>
    ),
  },
  velo: {
    fond: "creme",
    svg: (
      <>
        <circle cx="26" cy="66" r="16" fill={B} />
        <circle cx="74" cy="66" r="16" fill={B} />
        <path d="M26 66 L42 42 H66 L74 66 M42 42 L54 66 L66 42 M38 34 H48 M66 42 L62 30 H72" fill="none" stroke={O} strokeWidth="5" />
        <path d="M30 86 L22 86 M78 86 L70 86" strokeWidth="3" />
        <circle cx="16" cy="84" r="4" fill={J} />
        <circle cx="34" cy="84" r="4" fill={J} />
      </>
    ),
  },
  trottinette: {
    fond: "creme",
    svg: (
      <>
        <path d="M70 16 H86 M78 16 L70 72" strokeWidth="5" />
        <path d="M22 70 H72 V76 H22Z" fill={T} />
        <circle cx="24" cy="80" r="8" fill={J} />
        <circle cx="72" cy="80" r="8" fill={J} />
        <path d="M6 50 H22 M10 60 H24" strokeWidth="4" />
      </>
    ),
  },
  montagne: {
    fond: "turquoise",
    svg: (
      <>
        <circle cx="78" cy="24" r="10" fill={J} />
        <path d="M4 88 L36 30 L56 64 L68 46 L96 88Z" fill={G} />
        <path d="M36 30 L28 44 L36 40 L44 46Z" fill={B} />
        <path d="M18 76 Q50 64 84 76" fill="none" strokeDasharray="4 6" />
      </>
    ),
  },
  maisonnuit: {
    fond: "nuit",
    svg: (
      <>
        <circle cx="76" cy="22" r="10" fill={C} />
        <path d="M14 90 V50 L40 28 L66 50 V90Z" fill={G} />
        <path d="M32 90 V70 H48 V90" fill={E} />
        <path d="M30 52 H40 V60 H30Z" fill={J} />
        <ellipse cx="78" cy="68" rx="8" ry="10" fill={BRUN} />
        <circle cx="75" cy="64" r="2" fill={J} stroke="none" />
        <circle cx="81" cy="64" r="2" fill={J} stroke="none" />
        <path d="M78 78 V90" />
      </>
    ),
  },
  enveloppe: {
    fond: "jaune",
    svg: (
      <>
        {etoile(20, 18, 7, B)}
        {etoile(84, 14, 5, B)}
        <path d="M30 40 Q34 16 48 22 Q44 10 58 14" fill="none" stroke={O} strokeWidth="5" />
        <path d="M10 40 H90 V88 H10Z" fill={B} />
        <path d="M10 40 L50 66 L90 40" fill={C} />
        <path d="M10 88 L40 62 M90 88 L60 62" strokeWidth="3" />
        <circle cx="50" cy="66" r="7" fill={O} />
      </>
    ),
  },
  drapeau: {
    fond: "jaune",
    svg: (
      <>
        <path d="M24 92 V10" strokeWidth="6" />
        <path d="M24 12 Q50 4 80 14 V54 Q50 44 24 52Z" fill={B} />
        <path d="M24 12 H38 V24 H24Z M52 10 H66 V22 H52Z M38 24 H52 V38 H38Z M66 22 H80 V36 H66Z M24 38 H38 V52 H24Z M52 38 H66 V50 H52Z" fill={E} stroke="none" />
      </>
    ),
  },
  personnage: {
    fond: "creme",
    svg: (
      <>
        <path d="M20 92 Q22 62 50 62 Q78 62 80 92Z" fill={O} />
        <circle cx="50" cy="40" r="20" fill={BOIS} />
        <path d="M30 36 Q32 16 50 16 Q68 16 70 36 Q60 26 50 28 Q40 26 30 36Z" fill={BRUN} />
        {oeil(43, 42, 2.8)}
        {oeil(57, 42, 2.8)}
        <path d="M44 50 Q50 54 56 50" fill="none" strokeWidth="3" />
      </>
    ),
  },
  lunettes: {
    fond: "creme",
    svg: (
      <>
        <circle cx="30" cy="52" r="17" fill={B} />
        <circle cx="70" cy="52" r="17" fill={B} />
        <path d="M47 50 Q50 44 53 50 M13 48 L4 40 M87 48 L96 40" strokeWidth="5" stroke={O} fill="none" />
        <circle cx="30" cy="52" r="17" fill="none" stroke={O} strokeWidth="5" />
        <circle cx="70" cy="52" r="17" fill="none" stroke={O} strokeWidth="5" />
      </>
    ),
  },
  taches: {
    fond: "creme",
    svg: (
      <>
        <circle cx="50" cy="52" r="34" fill={BOIS} />
        {oeil(38, 44)}
        {oeil(62, 44)}
        {[[28, 58], [34, 64], [24, 64], [72, 58], [66, 64], [76, 64]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" fill={O} stroke="none" />
        ))}
        <path d="M42 70 Q50 76 58 70" fill="none" strokeWidth="3" />
      </>
    ),
  },
  dent: {
    fond: "creme",
    svg: (
      <>
        <circle cx="50" cy="50" r="36" fill={BOIS} />
        {oeil(38, 40)}
        {oeil(62, 40)}
        <path d="M28 56 Q50 86 72 56Z" fill={E} />
        <path d="M32 58 H68 V64 H32Z" fill={B} stroke="none" />
        <path d="M48 58 H54 V64 H48Z" fill={E} stroke="none" />
      </>
    ),
  },
  appareil: {
    fond: "creme",
    svg: (
      <>
        <circle cx="50" cy="50" r="36" fill={BOIS} />
        {oeil(38, 40)}
        {oeil(62, 40)}
        <path d="M28 56 Q50 84 72 56Z" fill={B} />
        <path d="M30 60 H70" stroke={G} strokeWidth="4" />
        {[36, 46, 56, 66].map((x) => <path key={x} d={`M${x - 2} 58 H${x + 2} V62 H${x - 2}Z`} fill={T} strokeWidth="1.5" />)}
      </>
    ),
  },
  pansement: {
    fond: "creme",
    svg: (
      <>
        <circle cx="50" cy="50" r="36" fill={BOIS} />
        {oeil(36, 42)}
        {oeil(64, 42)}
        <path d="M34 62 L66 46 L70 54 L38 70Z" fill={C} />
        <path d="M46 56 H56" strokeWidth="2" />
        <path d="M40 74 Q50 80 60 74" fill="none" strokeWidth="3" />
      </>
    ),
  },
  capuche: {
    fond: "creme",
    svg: (
      <>
        <path d="M14 92 Q12 44 50 18 Q88 44 86 92Z" fill={T} />
        <circle cx="50" cy="56" r="20" fill={BOIS} />
        {oeil(43, 54, 2.8)}
        {oeil(57, 54, 2.8)}
        <path d="M42 82 V92 M58 82 V92" strokeWidth="3" />
      </>
    ),
  },
  casquette: {
    fond: "creme",
    svg: (
      <>
        <circle cx="46" cy="62" r="26" fill={BOIS} />
        <path d="M18 56 Q20 26 48 26 Q74 26 76 54Z" fill={O} />
        <path d="M70 52 L96 56 Q96 62 72 60Z" fill={O} />
        <circle cx="48" cy="26" r="4" fill={J} />
        {oeil(38, 68, 2.8)}
        {oeil(54, 68, 2.8)}
      </>
    ),
  },
  bonnet: {
    fond: "creme",
    svg: (
      <>
        <circle cx="50" cy="64" r="24" fill={BOIS} />
        <path d="M22 54 Q22 22 50 22 Q78 22 78 54Z" fill={T} />
        <path d="M20 50 H80 V60 H20Z" fill={B} />
        <circle cx="50" cy="16" r="9" fill={J} />
        {oeil(42, 70, 2.8)}
        {oeil(58, 70, 2.8)}
      </>
    ),
  },
  "bandeau-front": {
    fond: "creme",
    svg: (
      <>
        <circle cx="50" cy="54" r="32" fill={BOIS} />
        <path d="M20 26 Q50 6 80 26 Q86 36 82 42 H18 Q14 36 20 26Z" fill={BRUN} />
        <path d="M18 40 H82 V50 H18Z" fill={O} />
        {oeil(40, 62)}
        {oeil(60, 62)}
      </>
    ),
  },
  sac: {
    fond: "creme",
    svg: (
      <>
        <path d="M34 20 Q34 8 50 8 Q66 8 66 20" fill="none" strokeWidth="5" />
        <path d="M18 30 Q18 18 32 18 H68 Q82 18 82 30 V86 Q82 94 72 94 H28 Q18 94 18 86Z" fill={O} />
        <path d="M30 56 H70 V80 H30Z" fill={J} />
        <path d="M30 64 H70" />
        <path d="M18 40 H82" strokeWidth="3" />
      </>
    ),
  },
  vague: {
    fond: "turquoise",
    svg: (
      <>
        <path d="M4 88 Q20 40 54 34 Q76 32 82 52 Q66 44 58 56 Q72 60 70 72 Q86 70 96 88Z" fill={B} />
        <path d="M40 26 V12 M34 18 L46 18" strokeWidth="5" stroke={O} />
        {etoile(84, 18, 8)}
      </>
    ),
  },
};

/** Identifiant de l'illustration (manifeste) vers le dessin de repli. */
const PAR_ID: Record<string, string> = {
  "univers-medieval": "chateau", "univers-dragons": "dragon", "univers-espace": "planete", "univers-fusees": "fusee",
  "univers-ninja": "temple", "univers-aventure": "carte", "univers-vie_quotidienne": "maison", "univers-aucun": "maison",
  "cachette-chateau": "chateau", "cachette-lune": "lune", "cachette-toits": "temple", "cachette-jungle": "jungle", "cachette-cabane": "cabane",
  "accessoire-epee": "epee", "accessoire-casque": "casque", "accessoire-bandeau": "bandeau", "accessoire-boussole": "boussole", "accessoire-doudou": "ours",
  "compagnon-mini_dragon": "mini-dragon", "compagnon-robot_chien": "chien-robot", "compagnon-renard": "renard",
  "compagnon-perroquet": "perroquet", "compagnon-chat": "chat", "compagnon-personne": "heros-seul",
  "monstre-rigolo": "monstre-rigolo", "monstre-frisson": "yeux-nuit", "monstre-enquete": "lampe", "monstre-non_merci": "lit",
  "caractere-courageux": "vague", "caractere-curieux": "loupe", "caractere-drole": "rire", "caractere-prudent": "bouclier",
  "caractere-malin": "ampoule", "caractere-gentil": "coeur", "caractere-reveur": "nuage", "caractere-rapide": "eclair",
  "mission-tresor": "coffre", "mission-animal": "patte", "mission-mystere": "traces", "mission-chevalier": "heaume",
  "mission-astronaute": "planete", "mission-ami": "mains", "mission-explorer": "carte",
  "passion-le foot": "ballon", "passion-les dinosaures": "dino", "passion-les blagues": "surprise", "passion-les énigmes": "puzzle",
  "passion-les volcans": "volcan", "passion-la danse": "danse", "passion-les crêpes": "crepe", "passion-les cartes à collectionner": "cartes",
  "niveau-N1": "tortue", "niveau-N2": "velo", "niveau-N3": "trottinette", "niveau-N4": "fusee",
  "intensite-douce": "maisonnuit", "intensite-aventure": "montagne", "intensite-frissons": "yeux-nuit",
  "ton-humour": "rire", "ton-mystere": "traces", "ton-frisson": "yeux-nuit", "ton-tendresse": "coeur",
  "signe-lunettes": "lunettes", "signe-taches": "taches", "signe-dent": "dent", "signe-appareil": "appareil",
  "signe-pansement": "pansement", "signe-capuche": "capuche", "signe-casquette": "casquette", "signe-bonnet": "bonnet",
  "signe-bandeau": "bandeau-front", "signe-sac": "sac",
  "accueil-hero": "enveloppe", "relais-hero": "drapeau", "fin-hero": "drapeau",
};

/** Nom du dessin de repli d'un identifiant d'illustration, ou null s'il n'y en a pas. */
export function dessinPour(id: string): string | null {
  if (PAR_ID[id]) return PAR_ID[id];
  if (id.startsWith("proche-") || id.startsWith("heros-")) return "personnage";
  if (D[id]) return id;
  return null;
}

/** Les dessins disponibles (pour les tests et la page de contrôle). */
export const DESSINS = Object.keys(D);
export const IDS_AVEC_DESSIN = Object.keys(PAR_ID);

/** Le dessin en SVG, sans fond (le fond est posé par le conteneur). */
export function DessinSvg({ nom, className }: { nom: string; className?: string }) {
  const d = D[nom];
  if (!d) return null;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
      <g stroke={E} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">{d.svg}</g>
    </svg>
  );
}

export function fondDe(nom: string): Fond {
  return D[nom]?.fond ?? "creme";
}

export { etoile as etoileSvg };
