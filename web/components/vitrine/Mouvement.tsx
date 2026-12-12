"use client";
/**
 * Briques de motion design de la vitrine (librairie `motion`).
 * Tout se coupe avec prefers-reduced-motion : MotionConfig "user" retire les déplacements,
 * et chaque brique passe en état final sans durée. Seuls transform et opacity bougent.
 * Licence MIT.
 */
import Link from "next/link";
import {
  MotionConfig,
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export const ENTREE = [0.22, 1, 0.36, 1] as const;

export function MouvementConfig({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Entrée unique au défilement : monte de 18 px et apparaît, une seule fois. */
export function Apparition({
  children,
  delai = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  delai?: number;
  className?: string;
  as?: "div" | "li" | "article" | "figure";
}) {
  const reduit = useReducedMotion();
  const M = motion[as];
  return (
    <M
      className={className}
      data-apparition=""
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={reduit ? { duration: 0 } : { duration: 0.55, ease: ENTREE, delay: delai }}
    >
      {children}
    </M>
  );
}

/** Parallaxe légère d'un décor (jamais du texte). */
export function Parallaxe({
  children,
  amplitude = 36,
  className,
}: {
  children: ReactNode;
  amplitude?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduit = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [amplitude, -amplitude]);
  return (
    <motion.div ref={ref} className={className} style={reduit ? undefined : { y }} aria-hidden="true">
      {children}
    </motion.div>
  );
}

const MotionLink = motion.create(Link);
const SURVOL = { y: -4, transition: { duration: 0.18, ease: ENTREE } };
const APPUI = { y: 2, scale: 0.985, transition: { duration: 0.09 } };

/** Carte cliquable : se soulève au survol (souris), s'enfonce au toucher et au clic. */
export function CarteLien({
  href,
  className,
  children,
  "aria-label": label,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}) {
  return (
    <MotionLink href={href} aria-label={label} className={className} whileHover={SURVOL} whileTap={APPUI} whileFocus={SURVOL}>
      {children}
    </MotionLink>
  );
}

/** Carte non cliquable qui réagit quand même au survol et au toucher (sans promettre un lien). */
export function CarteVivante({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <motion.div className={className} whileHover={SURVOL} whileTap={{ scale: 0.985, transition: { duration: 0.09 } }}>
      {children}
    </motion.div>
  );
}

/** Compteur : le chiffre final est dans le HTML ; il défile depuis 0 la première fois qu'on le voit. */
export function Compteur({ valeur, className }: { valeur: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const vu = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduit = useReducedMotion();
  const [arme, setArme] = useState(false);
  const [affiche, setAffiche] = useState(valeur);

  useEffect(() => {
    if (reduit || vu) return;
    setArme(true);
    setAffiche(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduit]);

  useEffect(() => {
    if (!vu || !arme) return;
    const c = animate(0, valeur, { duration: 1.1, ease: ENTREE, onUpdate: (v) => setAffiche(Math.round(v)) });
    return () => c.stop();
  }, [vu, arme, valeur]);

  return (
    <span ref={ref} className={className} style={{ minWidth: `${String(valeur).length}ch`, display: "inline-block" }}>
      {affiche}
    </span>
  );
}
