/**
 * Dessins SVG maison de la vitrine : trait encre épais, aplats de la palette Fabulettre.
 * Ils servent de décor et de repli quand une illustration n'est pas encore livrée. Jamais d'emoji.
 * Licence MIT, dessinés par l'équipe.
 */
import type { ReactNode } from "react";

const E = "#04070A";
const OR = "#FF5F00";
const JA = "#FCDB01";
const CR = "#FDF9B4";
const TU = "#18C8D0";
const BL = "#FFFFFF";
const GR = "#B5B2AA";

type P = { className?: string; titre?: string };

function Svg({ className, titre, children, vb = "0 0 120 120" }: P & { children: ReactNode; vb?: string }) {
  return (
    <svg
      viewBox={vb}
      className={className}
      role={titre ? "img" : undefined}
      aria-label={titre}
      aria-hidden={titre ? undefined : true}
      fill="none"
      stroke={E}
      strokeWidth={4}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {children}
    </svg>
  );
}

/** Points d'une étoile à branches (badge dentelé de la DA). */
export function pointsEtoile(cx: number, cy: number, r1: number, r2: number, n: number, rot = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? r1 : r2;
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

export function Etoile({ className, titre, fond = JA, branches = 5 }: P & { fond?: string; branches?: number }) {
  return (
    <Svg className={className} titre={titre}>
      <polygon points={pointsEtoile(60, 62, 52, branches > 6 ? 40 : 24, branches)} fill={fond} />
    </Svg>
  );
}

export function Enveloppe({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <rect x="10" y="32" width="100" height="66" rx="8" fill={BL} />
      <path d="M12 94 L50 64 M108 94 L70 64" />
      <path d="M12 36 L60 72 L108 36" fill={JA} />
      <polygon points={pointsEtoile(60, 70, 13, 6, 5)} fill={OR} strokeWidth={3} />
    </Svg>
  );
}

export function BoiteAuxLettres({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <rect x="54" y="74" width="12" height="40" fill={GR} />
      <path d="M18 76 L18 44 Q18 22 42 22 L84 22 Q106 22 106 44 L106 76 Z" fill={OR} />
      <path d="M42 22 Q62 22 62 44 L62 76" />
      <rect x="22" y="38" width="30" height="10" rx="3" fill={E} />
      <path d="M26 42 L48 30 L50 44 Z" fill={BL} strokeWidth={3} />
      <path d="M94 66 L94 30" strokeWidth={5} />
      <path d="M94 30 L112 34 L94 42 Z" fill={JA} strokeWidth={3} />
      <circle cx="80" cy="52" r="5" fill={JA} strokeWidth={3} />
    </Svg>
  );
}

export function Lune({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <path d="M70 18 A40 40 0 1 0 104 76 A32 32 0 1 1 70 18 Z" fill={JA} />
      <polygon points={pointsEtoile(30, 26, 10, 4, 4)} fill={BL} strokeWidth={3} />
      <polygon points={pointsEtoile(98, 20, 7, 3, 4)} fill={BL} strokeWidth={3} />
    </Svg>
  );
}

export function Plume({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <path d="M26 104 Q50 70 96 16 Q106 46 84 70 Q66 90 36 96 Z" fill={BL} />
      <path d="M22 108 L86 34" />
      <path d="M60 64 L80 60 M48 78 L68 76 M72 48 L90 42" strokeWidth={3} />
      <path d="M86 34 Q98 30 96 16" fill={E} />
    </Svg>
  );
}

export function Couronne({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <path d="M18 86 L22 38 L42 60 L60 26 L78 60 L98 38 L102 86 Z" fill={JA} />
      <rect x="18" y="80" width="84" height="16" rx="4" fill={OR} />
      <circle cx="60" cy="60" r="7" fill={TU} strokeWidth={3} />
      <circle cx="38" cy="88" r="4" fill={BL} strokeWidth={3} />
      <circle cx="82" cy="88" r="4" fill={BL} strokeWidth={3} />
    </Svg>
  );
}

export function Fusee({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <path d="M48 96 Q60 120 72 96 Z" fill={JA} />
      <path d="M40 74 L24 92 L44 90 Z M80 74 L96 92 L76 90 Z" fill={OR} />
      <path d="M60 8 Q86 32 80 92 L40 92 Q34 32 60 8 Z" fill={BL} />
      <circle cx="60" cy="48" r="11" fill={TU} />
      <path d="M44 28 Q60 22 76 28" />
    </Svg>
  );
}

export function TeteNinja({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <path d="M86 50 L112 36 L104 58 Z M88 62 L114 70 L94 74 Z" fill={OR} />
      <circle cx="58" cy="62" r="44" fill={E} />
      <rect x="18" y="46" width="80" height="26" rx="13" fill={CR} />
      <circle cx="44" cy="59" r="6" fill={E} stroke="none" />
      <circle cx="72" cy="59" r="6" fill={E} stroke="none" />
      <path d="M34 48 L52 52 M82 48 L64 52" strokeWidth={5} />
    </Svg>
  );
}

export function Boussole({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <circle cx="60" cy="62" r="46" fill={CR} />
      <circle cx="60" cy="62" r="34" fill={BL} strokeWidth={3} />
      <path d="M60 30 L70 62 L60 62 Z" fill={OR} strokeWidth={3} />
      <path d="M60 94 L50 62 L60 62 Z" fill={TU} strokeWidth={3} />
      <circle cx="60" cy="62" r="5" fill={E} />
      <rect x="52" y="8" width="16" height="10" rx="4" fill={JA} />
    </Svg>
  );
}

export function Maison({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <path d="M22 56 L60 22 L98 56" fill={OR} />
      <rect x="28" y="54" width="64" height="50" fill={TU} />
      <rect x="52" y="74" width="18" height="30" rx="2" fill={JA} />
      <rect x="34" y="62" width="14" height="14" fill={BL} strokeWidth={3} />
      <rect x="76" y="62" width="10" height="14" fill={BL} strokeWidth={3} />
      <path d="M76 36 L76 22 L86 22 L86 44" fill={GR} />
    </Svg>
  );
}

export function BulleQuestion({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <path d="M20 22 Q20 12 32 12 L92 12 Q104 12 104 24 L104 72 Q104 84 92 84 L52 84 L30 106 L34 84 L32 84 Q20 84 20 72 Z" fill={BL} />
      <path d="M48 38 Q48 26 62 26 Q76 26 76 38 Q76 48 62 52 L62 60" strokeWidth={7} />
      <circle cx="62" cy="72" r="4" fill={E} stroke="none" />
    </Svg>
  );
}

export function Crayon({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <path d="M24 96 L32 72 L86 18 L102 34 L48 88 Z" fill={JA} />
      <path d="M24 96 L32 72 L48 88 Z" fill={CR} />
      <path d="M24 96 L27 86 L34 93 Z" fill={E} />
      <path d="M78 26 L94 42" />
      <path d="M86 18 L102 34 L108 28 Q110 22 104 16 L100 12 Q94 8 90 14 Z" fill={OR} />
    </Svg>
  );
}

export function LivreOuvert({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <path d="M60 32 Q40 20 12 24 L12 92 Q40 88 60 100 Z" fill={BL} />
      <path d="M60 32 Q80 20 108 24 L108 92 Q80 88 60 100 Z" fill={CR} />
      <path d="M22 42 Q38 40 50 46 M22 56 Q38 54 50 60 M22 70 Q38 68 50 74" strokeWidth={3} />
      <path d="M70 46 Q82 40 98 42" strokeWidth={3} stroke={OR} />
      <path d="M70 60 Q84 54 98 56" strokeWidth={6} stroke={TU} />
    </Svg>
  );
}

export function Panneau({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <rect x="54" y="20" width="12" height="94" fill={GR} />
      <path d="M22 26 L86 26 L100 38 L86 50 L22 50 Z" fill={JA} />
      <path d="M98 58 L34 58 L20 70 L34 82 L98 82 Z" fill={TU} />
      <path d="M38 38 L70 38" strokeWidth={3} />
      <path d="M50 70 L82 70" strokeWidth={3} />
    </Svg>
  );
}

export function Coeur({ className, titre }: P) {
  return (
    <Svg className={className} titre={titre}>
      <path d="M60 100 Q14 70 14 42 Q14 20 36 20 Q52 20 60 36 Q68 20 84 20 Q106 20 106 42 Q106 70 60 100 Z" fill={OR} />
      <path d="M32 40 Q34 32 42 30" stroke={BL} strokeWidth={5} />
    </Svg>
  );
}

/** Trait de vitesse BD, pour décorer un coin. */
export function Eclats({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M20 60 L44 60 M30 30 L50 46 M30 90 L50 74 M60 14 L62 36 M60 106 L62 84" strokeWidth={6} />
    </Svg>
  );
}

export const DESSINS = {
  enveloppe: Enveloppe,
  boite: BoiteAuxLettres,
  lune: Lune,
  plume: Plume,
  couronne: Couronne,
  fusee: Fusee,
  ninja: TeteNinja,
  boussole: Boussole,
  maison: Maison,
  question: BulleQuestion,
  crayon: Crayon,
  livre: LivreOuvert,
  panneau: Panneau,
  coeur: Coeur,
  etoile: Etoile,
} as const;

export type NomDessin = keyof typeof DESSINS;

export function Dessin({ nom, className, titre }: { nom: NomDessin; className?: string; titre?: string }) {
  const D = DESSINS[nom];
  return <D className={className} titre={titre} />;
}
