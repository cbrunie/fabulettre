"use client";

/**
 * GenerationLive : plein écran qui montre une lettre en train de s'écrire.
 * Rejoue une génération enregistrée (/generations/<source>/iterations.json) avec des libellés pour les parents,
 * et montre les cases d'une vraie lettre illustrée (/lettres/<lettre>/). Environ 22 s, bouton « Passer ».
 * Motion (ressorts) en transform et opacity ; sous prefers-reduced-motion, les états changent sans mouvement.
 * Licence MIT.
 */

import { AnimatePresence, MotionConfig, motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { construireDeroule, ETAPES, ETAT_INITIAL, type Deroule, type DonneesGen, type EtapeId, type EtatLive } from "./scenario";
import { TelechargerLettre } from "@/components/form-kit/Telecharger";
import s from "./GenerationLive.module.css";

export interface GenerationLiveProps {
  /** Ouvert ou fermé : le composant gère son entrée et sa sortie. */
  ouvert: boolean;
  onFermer: () => void;
  /** Prénom du héros qui vient d'être créé (pour la phrase d'accroche). */
  prenom?: string;
  /** Génération rejouée (dossier de public/generations/). */
  source?: string;
  /** Lettre dont on montre les cases et qu'on ouvre à la fin (dossier de public/lettres/). */
  lettre?: string;
  /** Multiplie les durées (1 = environ 22 s). */
  vitesse?: number;
}

const NB_CASES = 6;
const RESSORT = { type: "spring", stiffness: 320, damping: 28 } as const;

interface Lettre { titre: string; prenom: string; chapitre: number; images: string[] }

export default function GenerationLive({ ouvert, onFermer, prenom, source = "timeo-ch1", lettre = "leo-ch4", vitesse = 1 }: GenerationLiveProps) {
  return (
    <AnimatePresence>
      {ouvert && <Plateau key="plateau" onFermer={onFermer} prenom={prenom} source={source} lettre={lettre} vitesse={vitesse} />}
    </AnimatePresence>
  );
}

function Plateau({ onFermer, prenom, source, lettre, vitesse }: Required<Omit<GenerationLiveProps, "ouvert" | "prenom">> & { prenom?: string }) {
  const titreId = useId();
  const racine = useRef<HTMLDivElement>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  const [deroule, setDeroule] = useState<Deroule | null>(null);
  const [infos, setInfos] = useState<Lettre | null>(null);
  const [etat, setEtat] = useState<EtatLive>(() => ETAT_INITIAL(NB_CASES));
  const [lancement, setLancement] = useState(0);
  const [erreur, setErreur] = useState(false);
  const minuteurs = useRef<number[]>([]);

  // Données : la génération rejouée et la lettre illustrée.
  useEffect(() => {
    let vivant = true;
    (async () => {
      try {
        const [ri, rl] = await Promise.all([
          fetch(`/generations/${encodeURIComponent(source)}/iterations.json`),
          fetch(`/lettres/${encodeURIComponent(lettre)}/chapter.json`),
        ]);
        if (!ri.ok) throw new Error("génération introuvable");
        const gen = (await ri.json()) as DonneesGen;
        let l: Lettre = { titre: "", prenom: "", chapitre: 1, images: [] };
        if (rl.ok) {
          const c = (await rl.json()) as { titre?: string; planches?: { cases: { illustration_id: string; personnages?: string[] }[] }[] };
          const cases = (c.planches ?? []).flatMap((p) => p.cases);
          l = {
            titre: c.titre ?? "",
            prenom: cases[0]?.personnages?.[0] ?? "",
            chapitre: Number(/ch(\d+)/.exec(lettre)?.[1] ?? 1),
            images: cases.slice(0, NB_CASES).map((x) => `/lettres/${encodeURIComponent(lettre)}/${x.illustration_id}.webp`),
          };
        }
        if (!vivant) return;
        setInfos(l);
        setDeroule(construireDeroule(gen, NB_CASES, vitesse));
      } catch {
        if (vivant) setErreur(true);
      }
    })();
    return () => { vivant = false; };
  }, [source, lettre, vitesse]);

  // Lecture : chaque instant est posé à son heure.
  useEffect(() => {
    if (!deroule) return;
    setEtat(ETAT_INITIAL(NB_CASES));
    minuteurs.current = deroule.instants.map((i) => window.setTimeout(() => setEtat(i.etat), i.t));
    return () => minuteurs.current.forEach((m) => window.clearTimeout(m));
  }, [deroule, lancement]);

  const passer = useCallback(() => {
    if (!deroule) return;
    minuteurs.current.forEach((m) => window.clearTimeout(m));
    setEtat(deroule.final);
  }, [deroule]);

  // Plein écran : défilement de la page bloqué, focus sur le titre, Échap ferme, Tab reste dans le panneau.
  useEffect(() => {
    const avant = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    titre.current?.focus({ preventScroll: true });
    const touche = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") { ev.preventDefault(); onFermer(); return; }
      if (ev.key !== "Tab" || !racine.current) return;
      const f = [...racine.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];
      if (!f.length) return;
      const premier = f[0];
      const dernier = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === premier) { ev.preventDefault(); dernier.focus(); }
      else if (!ev.shiftKey && document.activeElement === dernier) { ev.preventDefault(); premier.focus(); }
    };
    document.addEventListener("keydown", touche);
    return () => {
      document.removeEventListener("keydown", touche);
      document.body.style.overflow = overflow;
      avant?.focus?.({ preventScroll: true });
    };
  }, [onFermer]);

  const score = etat.scores[etat.scores.length - 1] ?? 0;
  const min = deroule?.scoreMin ?? 80;
  const exemple = infos?.prenom ? `${infos.prenom}, chapitre ${infos.chapitre}` : "une lettre de la saison";

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        ref={racine}
        className={s.plateau}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titreId}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <div className={s.damier} aria-hidden="true" />
        <motion.div
          className={s.corps}
          initial={{ y: 32, scale: 0.98 }}
          animate={{ y: 0, scale: 1 }}
          exit={{ y: 24, scale: 0.98 }}
          transition={RESSORT}
        >
          <header className={s.tete}>
            <div className={s.teteTexte}>
              <p className={s.surtitre}>{etat.fini ? "C'est prêt" : "En direct de l'atelier"}</p>
              <h2 id={titreId} ref={titre} tabIndex={-1} className={s.titre}>
                {etat.fini ? "Une lettre prête à relire" : "Une lettre s'écrit"}
              </h2>
              <p className={s.intro}>
                {prenom ? `La première lettre de ${prenom} suivra le même chemin. ` : ""}
                Ici, {exemple}{infos?.titre ? ` : « ${infos.titre} »` : ""}.
              </p>
            </div>
            {!etat.fini ? (
              <button type="button" className={s.passer} onClick={passer} disabled={!deroule}>Passer</button>
            ) : (
              <button type="button" className={s.fermer} onClick={onFermer} aria-label="Fermer">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6 L18 18 M18 6 L6 18" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /></svg>
              </button>
            )}
          </header>

          {erreur ? (
            <p className={s.erreur}>Cette démonstration ne se charge pas. Vous pouvez lire directement une vraie lettre.</p>
          ) : (
            <div className={s.grille}>
              <div className={s.colonne}>
                <ol className={s.etapes}>
                  {ETAPES.map((e) => (
                    <Etape key={e.id} id={e.id} libelle={e.libelle} etat={etat.etapes[e.id]} tour={etat.tour} />
                  ))}
                </ol>
                <Jauge score={score} scores={etat.scores} min={min} />
                <div className={s.remarqueZone} aria-live="polite">
                  <AnimatePresence mode="wait">
                    {etat.remarque && !etat.fini && (
                      <motion.p
                        key={etat.remarque}
                        className={s.remarque}
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={RESSORT}
                      >
                        <span className={s.remarqueQui}>À la relecture</span>
                        {etat.remarque}
                      </motion.p>
                    )}
                    {etat.fini && (
                      <motion.p key="fin" className={`${s.remarque} ${s.remarqueOk}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={RESSORT}>
                        <span className={s.remarqueQui}>À la relecture</span>
                        {score} sur 100, au-dessus de {min} : la lettre peut partir. Une personne de l&apos;équipe la relit avant l&apos;envoi.
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className={s.planche}>
                <div className={s.cases}>
                  {Array.from({ length: NB_CASES }, (_, k) => (
                    <Case key={k} n={k + 1} src={infos?.images[k]} visible={k < etat.cases} retouche={etat.retouche === k} version={etat.versions[k] ?? 0} />
                  ))}
                </div>
                <AnimatePresence>{etat.fini && <Tampon key="tampon" score={score} />}</AnimatePresence>
              </div>
            </div>
          )}

          <footer className={s.pied}>
            <AnimatePresence mode="wait">
              {etat.fini || erreur ? (
                <motion.div key="fin" className={s.actions} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...RESSORT, delay: 0.35 }}>
                  <TelechargerLettre className={`btn btn--large ${s.cta}`} />
                  <a className="btn btn--clair" href={`/lettres/${encodeURIComponent(lettre)}/index.html`} target="_blank" rel="noopener">
                    Lire la lettre
                  </a>
                  {!erreur && <button type="button" className="lien" onClick={() => setLancement((n) => n + 1)}>Revoir</button>}
                  <button type="button" className="lien" onClick={onFermer}>Revenir à la carte du héros</button>
                </motion.div>
              ) : (
                <motion.p key="cours" className={s.note} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {deroule ? "Version accélérée de l’atelier." : "Préparation…"}
                </motion.p>
              )}
            </AnimatePresence>
          </footer>
        </motion.div>
        <div className={s.damier} aria-hidden="true" />
        <p className="sr-only" aria-live="polite">{etat.annonce}</p>
      </motion.div>
    </MotionConfig>
  );
}

function Etape({ id, libelle, etat, tour }: { id: EtapeId; libelle: string; etat: "attente" | "actif" | "fait"; tour: number }) {
  const reduit = useReducedMotion();
  return (
    <motion.li
      className={`${s.etape} ${s[`etape_${etat}`]}`}
      aria-current={etat === "actif" ? "step" : undefined}
      animate={{ scale: etat === "actif" ? 1.03 : 1, x: etat === "actif" ? 4 : 0 }}
      transition={RESSORT}
    >
      <span className={s.etapePicto}>
        <PictoEtape id={id} />
        {etat === "actif" && !reduit && (
          <motion.span
            className={s.onde}
            initial={{ scale: 0.8, opacity: 0.8 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut" }}
            aria-hidden="true"
          />
        )}
      </span>
      <span className={s.etapeTexte}>
        {libelle}
        {etat === "actif" && tour > 1 && <span className={s.etapeTour}>on corrige</span>}
      </span>
      <span className={s.etapeSigne} aria-hidden="true">
        <AnimatePresence>{etat === "fait" && <Coche key="coche" />}</AnimatePresence>
      </span>
      <span className="sr-only">{etat === "fait" ? " (fait)" : etat === "actif" ? " (en cours)" : ""}</span>
    </motion.li>
  );
}

function Coche() {
  return (
    <motion.svg viewBox="0 0 28 28" width="28" height="28" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
      <circle cx="14" cy="14" r="12" fill="#FCDB01" stroke="#04070A" strokeWidth="3" />
      <motion.path d="M8 14.5l4 4 8-9" fill="none" stroke="#04070A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.28, delay: 0.08, ease: "easeOut" }} />
    </motion.svg>
  );
}

function Jauge({ score, scores, min }: { score: number; scores: number[]; min: number }) {
  const ressort = useSpring(0, { stiffness: 70, damping: 18 });
  const largeur = useTransform(ressort, (v) => v / 100);
  const texte = useTransform(ressort, (v) => (scores.length ? String(Math.round(v)) : "–"));
  useEffect(() => { ressort.set(score); }, [score, ressort]);
  const ok = score >= min;
  return (
    <div className={s.jauge}>
      <div className={s.jaugeTete}>
        <p className={s.jaugeLibelle}>Qualité</p>
        <p className={s.jaugeScore}><motion.span>{texte}</motion.span><small>/100</small></p>
      </div>
      <div className={s.jaugePiste} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} aria-label={`Qualité ${score} sur 100, prête à partir à ${min}`}>
        <div className={s.jaugeFond}>
          <motion.span className={`${s.jaugeRemplie} ${ok ? s.jaugeOk : ""}`} style={{ scaleX: largeur }} />
        </div>
        <span className={s.seuil} style={{ left: `${min}%` }}><span>{min}</span></span>
      </div>
      <ol className={s.passages} aria-label="Qualité à chaque passage">
        {scores.map((v, k) => (
          <motion.li key={k} className={`${s.passage} ${v >= min ? s.passageOk : ""}`} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 500, damping: 20 }}>
            <span className={s.passageN}>{k === 0 ? "1er jet" : `${k + 1}e jet`}</span> {v}
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

function Case({ n, src, visible, retouche, version }: { n: number; src?: string; visible: boolean; retouche: boolean; version: number }) {
  return (
    <div className={`${s.case} ${retouche ? s.caseRetouche : ""}`}>
      <span className={s.caseNum} aria-hidden="true">{n}</span>
      <AnimatePresence>
        {visible && src && (
          <motion.img
            key={version}
            src={src}
            alt=""
            className={s.caseImg}
            initial={{ clipPath: "inset(0 100% 0 0)", opacity: version ? 0.4 : 1 }}
            animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
            transition={{ duration: version ? 0.9 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {(retouche || (visible && version === 0 && !src)) && (
          <motion.span
            className={s.crayon}
            initial={{ x: -30, y: 10, opacity: 0 }}
            animate={{ x: [-20, 20, -10, 24], y: [8, -6, 6, -4], opacity: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 1, ease: "easeInOut" }}
            aria-hidden="true"
          >
            <Crayon />
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

function Tampon({ score }: { score: number }) {
  return (
    <div className={s.tamponZone} aria-hidden="true">
      <motion.div
        className={s.tampon}
        initial={{ scale: 2.4, rotate: -20, opacity: 0 }}
        animate={{ scale: 1, rotate: -8, opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 15, mass: 0.9 }}
      >
        <span className={s.tamponHaut}>Prête à relire</span>
        <span className={s.tamponScore}>{score}<small>/100</small></span>
      </motion.div>
    </div>
  );
}

function Crayon() {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40">
      <path d="M8 32l3-9L26 8l6 6-15 15z" fill="#FCDB01" stroke="#04070A" strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 12l6 6" stroke="#04070A" strokeWidth="3" />
      <path d="M8 32l3-9 6 6z" fill="#FDF9B4" stroke="#04070A" strokeWidth="3" strokeLinejoin="round" />
      <path d="M8 32l1.4-4 2.6 2.6z" fill="#04070A" />
    </svg>
  );
}

/** Pictos maison des quatre étapes : trait encre épais, aplats de la palette. */
function PictoEtape({ id }: { id: EtapeId }) {
  const e = { stroke: "#04070A", strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  switch (id) {
    case "imaginer": // une carte au trésor
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3z" fill="#FDF9B4" {...e} />
          <path d="M12 5v19M20 8v19" {...e} strokeWidth={2} />
          <path d="M23 13l3 3M26 13l-3 3" {...e} stroke="#FF5F00" />
        </svg>
      );
    case "ecrire": // une bulle
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M5 6h22a2 2 0 012 2v12a2 2 0 01-2 2H14l-6 5v-5H5a2 2 0 01-2-2V8a2 2 0 012-2z" fill="#fff" {...e} />
          <path d="M9 12h14M9 16h9" {...e} />
        </svg>
      );
    case "dessiner": // un pinceau
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M20 4l8 8-10 10-8-8z" fill="#FF5F00" {...e} />
          <path d="M10 14l8 8-3 3c-2 2-6 3-10 3 0-4 1-8 3-10z" fill="#FCDB01" {...e} />
        </svg>
      );
    case "verifier": // une loupe
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="13" cy="13" r="8.5" fill="#fff" {...e} />
          <path d="M19.5 19.5L28 28" {...e} strokeWidth={5} />
          <path d="M9 13.5l3 3 5-6" fill="none" {...e} stroke="#FF5F00" strokeWidth={2.5} />
        </svg>
      );
  }
}
