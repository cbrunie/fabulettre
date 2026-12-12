"use client";
/**
 * Le moment de l'accueil : une enveloppe s'ouvre au défilement et la lettre de Léo en sort.
 * La section se tient à l'écran (position: sticky) le temps de l'ouverture, sans détourner le défilement.
 * Avec prefers-reduced-motion : l'enveloppe est déjà ouverte, la lettre sortie, sans section collante.
 * Licence MIT.
 */
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { pointsEtoile } from "./Dessins";
import { BoutonTelecharger } from "./BoutonTelecharger";

export function EnveloppeLeo() {
  const ref = useRef<HTMLElement>(null);
  const reduit = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const rabat = useTransform(p, [0.04, 0.32], [0, 180]);
  const rabatZ = useTransform(rabat, (r) => (r > 90 ? 1 : 5));
  const sceau = useTransform(p, [0.04, 0.14], [1, 0]);
  const lettreY = useTransform(p, [0.28, 0.72], ["78%", "0%"]);
  const texte = useTransform(p, [0.6, 0.8], [0, 1]);

  // Décidé après l'hydratation : le serveur ne connaît pas prefers-reduced-motion,
  // et React ne corrige pas une classe différente entre serveur et client.
  const [anime, setAnime] = useState(false);
  useEffect(() => setAnime(reduit !== true), [reduit]);

  return (
    <section ref={ref} className={`env${anime ? " env--anime" : ""}`} aria-labelledby="env-titre">
      <div className="env__colle">
        <div className="vt-wrap env__grille">
          <div className="env__texte">
            <h2 id="env-titre" className="titre vt-h2">La lettre de Léo, chapitre 4</h2>
            <p className="vt-lead env__long">
              Léo a 6 ans et il est en CP. À la lettre d&apos;avant, il a choisi de descendre par la trappe, et il a
              coché « trop dur ». Cette semaine, les phrases sont plus courtes et ses répliques plus grandes.
            </p>
            <p className="vt-lead env__court">Léo (6 ans, inventé) a choisi la trappe et coché « trop dur ». Voici sa lettre.</p>
            <p className="env__note">Léo est un personnage inventé, comme toute sa troupe.</p>
          </div>

          <div className="env__scene" aria-hidden="true">
            <div className="env__dos" />
            <motion.div className="env__rabat" style={anime ? { rotateX: rabat, zIndex: rabatZ } : { rotateX: 180, zIndex: 1 }}>
              <motion.svg viewBox="0 0 40 40" className="env__sceau" style={anime ? { opacity: sceau } : { opacity: 0 }}>
                <polygon points={pointsEtoile(20, 20, 18, 8, 5)} fill="#FF5F00" stroke="#04070A" strokeWidth="2.5" strokeLinejoin="round" />
              </motion.svg>
            </motion.div>
            <div className="env__fente">
              <motion.div className="env__lettre" style={anime ? { y: lettreY } : undefined}>
                <p className="env__accroche">Sous la trappe, quelqu&apos;un ronfle…</p>
                <motion.div className="env__bulles" style={anime ? { opacity: texte } : undefined}>
                  <span className="env__recit">En bas, un long tunnel file sous le château…</span>
                  <span className="env__replique">Qui est là ?</span>
                </motion.div>
                <img src="/lettres/leo-ch4/ill-c4.webp" alt="" width={1024} height={1024} loading="lazy" decoding="async" />
              </motion.div>
            </div>
            <svg className="env__poche" viewBox="0 0 100 62" preserveAspectRatio="none">
              <path d="M2 2 L50 34 L98 2 L98 58 Q98 60 96 60 L4 60 Q2 60 2 58 Z" fill="#FCDB01" stroke="#04070A" strokeWidth="1.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              <path d="M2 60 L42 30 M98 60 L58 30" stroke="#04070A" strokeWidth="1.6" vectorEffect="non-scaling-stroke" fill="none" />
            </svg>
            <span className="env__timbre">
              <span>LÉO</span>
              <span>CH. 4</span>
            </span>
          </div>
          <div className="vt-actions env__actions">
            <BoutonTelecharger variante="btn--jaune" />
            <Link href="/exemples/leo-ch4" className="vt-lien">Lire la lettre en ligne</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EnveloppeLeo;
