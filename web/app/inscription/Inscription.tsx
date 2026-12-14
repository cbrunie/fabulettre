"use client";

import { AnimatePresence, MotionConfig, motion, type Variants } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import goutsJson from "@/data/gouts.json";
import {
  AGES, CARACTERES, CHEVEUX_COULEURS, CHEVEUX_FORMES, CLASSE_PAR_AGE, CLASSES, COMPAGNONS,
  INTENSITES, MISSIONS, NIVEAUX, NIVEAU_SUGGERE,
  PASSIONS, PEAUX, PLACES, SIGNES, SUJETS_A_EVITER, TYPES_PROCHES, type Option,
} from "@/lib/catalogue";
import { aDesReponses, construireFiche, ETAT_VIDE, EXEMPLE_TIMEO, intensiteApresQ6, type EtatFormulaire, type ProcheSaisi } from "@/lib/fiche";
import {
  LIBELLE_STYLE, LIBELLE_TON, LIBELLE_UNIVERS, STYLES, TONS, UNIVERS,
  type GoutsData, type ReponsesGouts, type Style, type Ton, type Univers,
} from "@/lib/gouts";
import { Avatar, VignetteStyle } from "@/components/Pictos";
import { Bolide, BolideSvg, etapeDepuisProgression, Illu, PhotoReference, TelechargerLettre } from "@/components/form-kit";
import { GenerationLive } from "@/components/generation-live";

const GOUTS = goutsJson as unknown as GoutsData;
const CLE = "fabulettre.inscription.v1";
const DELAI_AVANCE = 260;

/* Mouvement, filtré par fréquence (skill appllama-ux) :
   ce qu'on voit souvent (écran suivant, choix, coche) est bref et sans rebond ;
   la joie est réservée aux moments rares (bolide qui gagne une pièce, carte du héros, lettre). */
const SNAP = { type: "spring", stiffness: 700, damping: 48, mass: 0.6 } as const;
const POP = { type: "spring", stiffness: 420, damping: 15 } as const;

type Partie = "parent" | "enfant" | "ensemble" | "parent-seul";
interface Etape { id: string; partie: Partie; }

const ETAPES: Etape[] = [
  { id: "accueil", partie: "parent" },
  { id: "prenom", partie: "ensemble" },
  { id: "age", partie: "parent" },
  { id: "niveau", partie: "parent" },
  { id: "cheveux", partie: "parent" },
  { id: "signes", partie: "parent" },
  { id: "relais", partie: "enfant" },
  { id: "q1", partie: "enfant" },
  { id: "q2", partie: "enfant" },
  { id: "caractere", partie: "enfant" },
  { id: "q4", partie: "enfant" },
  { id: "q5", partie: "enfant" },
  { id: "q6", partie: "enfant" },
  { id: "q7", partie: "enfant" },
  { id: "mission", partie: "enfant" },
  { id: "passions", partie: "enfant" },
  { id: "proches", partie: "ensemble" },
  { id: "eviter", partie: "parent-seul" },
  { id: "fin", partie: "ensemble" },
];
const NB_QUESTIONS = ETAPES.length - 2; // ni l'accueil ni la fin
const INDEX_FIN = ETAPES.length - 1;
const idx = (id: string) => ETAPES.findIndex((e) => e.id === id);

/** Identifiant d'illustration d'un choix (ids de lib/catalogue.ts et data/gouts.json, non renommés). */
const ILLU_Q1: Record<string, string> = { dragons: "univers-dragons", fusees: "univers-fusees", aucun: "univers-aucun" };
const PREFIXE_ILLU: Record<string, string> = { q2: "cachette", q4: "accessoire", q5: "compagnon", q6: "monstre" };
const illuChoix = (q: string, id: string) => (q === "q1" ? ILLU_Q1[id] ?? `univers-${id}` : `${PREFIXE_ILLU[q]}-${id}`);

const BADGE: Record<Partie, string> = {
  parent: "Le parent répond",
  enfant: "Avec l'enfant",
  ensemble: "Ensemble",
  "parent-seul": "Parent seul",
};

/** Typographie française : espace insécable avant ! ? : ; */
const fr = (t: string) => t.replace(/ ([!?:;])/g, " $1");

const questionGouts = (id: string) => GOUTS.questions.find((q) => q.id === id);

/** Libellés de questions adaptés au parcours fusionné (les choix restent ceux de data/gouts.json). */
const TITRES_ENFANT: Record<string, string> = {
  q1: "Plutôt dragons ou fusées ?",
  q2: "Pour ta cachette secrète, tu choisis…",
  q4: "Dans ton sac de voyage, tu mets…",
  q5: "Qui part à l'aventure avec toi ?",
  q6: "Un monstre sous ton lit, c'est…",
  q7: "Le dessin que tu préfères…",
};

/** Écran qui entre : court glissement dans le sens de la navigation, sans rebond (vu 17 fois). */
const ECRAN: Variants = {
  entre: (d: number) => ({ opacity: 0, x: d * 20 }),
  la: { opacity: 1, x: 0, transition: SNAP },
  sort: (d: number) => ({ opacity: 0, x: d * -12, transition: { duration: 0.09, ease: [0.4, 0, 1, 1] } }),
};

/** Le titre de chaque écran reçoit le focus quand l'écran arrive (clavier et lecteurs d'écran). */
const TitreCtx = createContext<React.RefObject<HTMLHeadingElement | null> | null>(null);

/** Mode démonstration (/inscription?demo) : raccourci vers l'exemple de Timéo et fiche téléchargeable. */
function useModeDemo() {
  const [demo, setDemo] = useState(false);
  useEffect(() => { setDemo(new URLSearchParams(window.location.search).has("demo")); }, []);
  return demo;
}

export default function Inscription() {
  const [etat, setEtat] = useState<EtatFormulaire>(ETAT_VIDE);
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [sauvegarde, setSauvegarde] = useState<{ i: number; prenom: string } | null>(null);
  const [charge, setCharge] = useState(false);
  const [cree, setCree] = useState(false);
  // Photos de référence : en mémoire seulement, jamais dans localStorage ni dans la fiche.
  const [photoHeros, setPhotoHeros] = useState<string | null>(null);
  const [photosProches, setPhotosProches] = useState<(string | null)[]>([]);
  const titreRef = useRef<HTMLHeadingElement>(null);
  const minuteur = useRef<number | null>(null);
  const demo = useModeDemo();
  // Vrai quand le parent est venu corriger une réponse depuis la carte : on l'y ramène ensuite.
  const [depuisCarte, setDepuisCarte] = useState(false);
  const depuisCarteRef = useRef(false);
  useEffect(() => { depuisCarteRef.current = depuisCarte; }, [depuisCarte]);

  // Reprise : on lit la sauvegarde après le montage (rien n'est rendu côté serveur avec des données).
  useEffect(() => {
    try {
      const brut = localStorage.getItem(CLE);
      if (brut) {
        const s = JSON.parse(brut) as { i: number; etat: EtatFormulaire };
        if (s.i >= 1 && s.etat.prenom?.trim()) setSauvegarde({ i: s.i, prenom: s.etat.prenom.trim() });
        setEtat({ ...ETAT_VIDE, ...s.etat });
      }
    } catch { /* sauvegarde illisible : on repart de zéro */ }
    setCharge(true);
  }, []);

  useEffect(() => {
    if (!charge || i === 0) return;
    try { localStorage.setItem(CLE, JSON.stringify({ i, etat })); } catch { /* stockage plein ou interdit */ }
  }, [etat, i, charge]);

  const ecranArrive = useCallback(() => {
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => titreRef.current?.focus({ preventScroll: true }));
  }, []);

  const aller = useCallback((n: number) => {
    if (minuteur.current) window.clearTimeout(minuteur.current);
    setI((x) => { setDir(n >= x ? 1 : -1); return Math.max(0, Math.min(ETAPES.length - 1, n)); });
  }, []);
  const suivant = useCallback(() => {
    if (depuisCarte) { setDepuisCarte(false); aller(INDEX_FIN); } else aller(i + 1);
  }, [aller, i, depuisCarte]);
  const corrigerDepuisCarte = useCallback((id: string) => { setDepuisCarte(true); aller(idx(id)); }, [aller]);
  const precedent = useCallback(() => aller(i - 1), [aller, i]);
  const avancerBientot = useCallback(() => {
    if (minuteur.current) window.clearTimeout(minuteur.current);
    minuteur.current = window.setTimeout(() => {
      setDir(1);
      if (depuisCarteRef.current) { setDepuisCarte(false); setI(INDEX_FIN); }
      else setI((x) => Math.min(INDEX_FIN, x + 1));
    }, DELAI_AVANCE);
  }, []);

  const maj = useCallback((p: Partial<EtatFormulaire>) => setEtat((e) => ({ ...e, ...p })), []);
  const majGouts = useCallback((p: Partial<ReponsesGouts>) => setEtat((e) => ({ ...e, gouts: { ...e.gouts, ...p } })), []);

  const fiche = useMemo(() => construireFiche(etat, GOUTS), [etat]);
  const etape = ETAPES[i];
  const prenom = etat.prenom.trim() || "ton héros";

  /** Rien n'est effacé sans l'accord du parent. */
  const confirmerEffacement = () => !aDesReponses(etat)
    || window.confirm(`Effacer les réponses${etat.prenom.trim() ? ` de ${etat.prenom.trim()}` : ""} ? Elles ne pourront pas être récupérées.`);
  const effacer = () => {
    try { localStorage.removeItem(CLE); } catch { /* rien */ }
    setEtat(ETAT_VIDE); setSauvegarde(null); setCree(false); setDepuisCarte(false);
    setPhotoHeros(null); setPhotosProches([]);
  };
  const remplirTimeo = () => { if (!confirmerEffacement()) return; setEtat(EXEMPLE_TIMEO); setCree(false); aller(INDEX_FIN); };
  const recommencer = () => { if (!confirmerEffacement()) return; effacer(); aller(1); };
  const effacerReponses = () => { if (!confirmerEffacement()) return; effacer(); };

  // Qui répond, par la couleur : parent en bleu, enfant en orange, ensemble en crème.
  const theme = etape.partie === "enfant" ? "fond-orange" : etape.partie === "ensemble" ? "fond-creme" : "fond-bleu";
  const avancement = i > NB_QUESTIONS ? 1 : (i - 1) / NB_QUESTIONS;
  const etapeBolide = i > NB_QUESTIONS ? 6 : etapeDepuisProgression(i - 1, NB_QUESTIONS);

  return (
    <MotionConfig reducedMotion="user">
      <TitreCtx.Provider value={titreRef}>
        <div className={`ins ${theme}`} data-etape={etape.id}>
          {etape.id !== "accueil" && (
            <header className="ins-tete">
              <div className="ins-tete__ligne">
                {!cree ? (
                  <button type="button" className="ins-retour" onClick={precedent} aria-label="Question précédente">
                    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    <span>Retour</span>
                  </button>
                ) : <span />}
                {etape.id !== "fin" && <HerosEnCours etat={etat} />}
                <span className="ins-compteur" aria-live="polite">
                  {etape.id === "fin" ? "Terminé" : `${i} / ${NB_QUESTIONS}`}
                </span>
              </div>
              <Bolide etape={etapeBolide} avancement={avancement} taille={72} libelle="Progression"
                texte={i > NB_QUESTIONS ? "Terminé" : `Question ${i} sur ${NB_QUESTIONS}`} className="ins-bolide" />
            </header>
          )}

          <AnimatePresence mode="wait" initial={false} custom={dir} onExitComplete={ecranArrive}>
            <motion.main
              key={etape.id}
              custom={dir}
              variants={ECRAN}
              initial="entre"
              animate="la"
              exit="sort"
              className={`ins-ecran${etape.id === "accueil" ? " ins-ecran--plein" : ""}`}
            >
              {etape.id !== "accueil" && etape.id !== "relais" && etape.id !== "fin" && (
                <p className={`ins-badge ins-badge--${etape.partie}`}>{BADGE[etape.partie]}</p>
              )}

              {etape.id === "accueil" && (
                <Accueil sauvegarde={sauvegarde} onReprendre={() => sauvegarde && aller(sauvegarde.i)} onCommencer={sauvegarde ? recommencer : () => aller(1)}
                  onTimeo={demo ? remplirTimeo : undefined} onEffacer={aDesReponses(etat) ? effacerReponses : undefined} />
              )}

              {etape.id === "prenom" && (
                <form className="ins-pile" onSubmit={(ev) => { ev.preventDefault(); if (etat.prenom.trim()) suivant(); }}>
                  <div className="ins-prenom">
                    <Q>Comment s&apos;appelle le héros ?</Q>
                    <Illu id="accueil-hero" taille={124} decoratif />
                  </div>
                  <p className="ins-aide">Son prénom, un surnom ou un nom inventé. Rien d&apos;autre : ni nom de famille, ni école.</p>
                  <label className="sr-only" htmlFor="prenom">Prénom du héros</label>
                  <input id="prenom" className="ins-champ ins-champ--grand" value={etat.prenom} maxLength={24} autoComplete="off" autoCapitalize="words" spellCheck={false}
                    placeholder="Ex. Timéo" onChange={(ev) => maj({ prenom: ev.target.value.replace(/[0-9@<>]/g, "") })} />
                  <Puces legende="C'est…" options={[{ id: "prenom", libelle: "son prénom" }, { id: "surnom", libelle: "un surnom" }, { id: "invente", libelle: "un nom inventé" }]}
                    valeur={etat.type_prenom} onChoix={(v) => maj({ type_prenom: v as EtatFormulaire["type_prenom"] })} />
                  <Puces legende="Pour accorder l'histoire (facultatif)" options={[{ id: "il", libelle: "Il" }, { id: "elle", libelle: "Elle" }]}
                    valeur={etat.accord} onChoix={(v) => maj({ accord: etat.accord === v ? null : (v as "il" | "elle") })} />
                  <BarreAction><button className="btn btn--large" disabled={!etat.prenom.trim()}>Continuer</button></BarreAction>
                </form>
              )}

              {etape.id === "age" && (
                <div className="ins-pile">
                  <Q>Quel âge a {prenom} ?</Q>
                  <div className="ins-ages" role="radiogroup" aria-label="Âge">
                    {AGES.map((a) => (
                      <motion.button key={a} type="button" role="radio" aria-checked={etat.age === a} className="ins-age"
                        whileTap={{ scale: 0.95 }} transition={SNAP}
                        onClick={() => { vibrer(); maj({ age: a, classe: CLASSE_PAR_AGE[a], niveau_code: etat.niveau_code ?? null }); avancerBientot(); }}>
                        <Illu id={`age-${a}`} taille={60} decoratif />
                        <span><span className="ins-age__n">{a}</span> ans</span>
                        <AnimatePresence>{etat.age === a && <Coche key="c" className="ins-coche" />}</AnimatePresence>
                      </motion.button>
                    ))}
                  </div>
                  <p className="ins-aide">La classe est proposée à l&apos;écran suivant, vous pourrez la corriger.</p>
                  <Garder visible={etat.age != null} onClick={suivant} />
                </div>
              )}

              {etape.id === "niveau" && (
                <div className="ins-pile">
                  <Q>Quand {prenom} lit sans aide, ça donne quoi ?</Q>
                  <Puces legende="Classe" options={CLASSES.map((c) => ({ id: c, libelle: c }))} valeur={etat.classe}
                    onChoix={(v) => maj({ classe: v as EtatFormulaire["classe"] })} />
                  <p className="ins-aide">Vous hésitez entre deux ? Prenez le plus simple : la première lettre doit être une réussite.</p>
                  <Cartes
                    options={NIVEAUX.map((n) => ({ ...n, illu: `niveau-${n.id}`, aide: etat.classe && NIVEAU_SUGGERE[etat.classe] === n.id ? `Le plus courant en ${etat.classe}` : undefined }))}
                    valeur={etat.niveau_code} onChoix={(v) => { maj({ niveau_code: v as EtatFormulaire["niveau_code"] }); avancerBientot(); }} liste />
                  <Garder visible={!!etat.niveau_code} onClick={suivant} />
                </div>
              )}

              {etape.id === "cheveux" && (
                <div className="ins-pile">
                  <Q>Comment sont ses cheveux ?</Q>
                  <p className="ins-aide">Une description suffit. Le portrait se dessine pendant que vous choisissez.</p>
                  <div className="ins-apercu">
                    <motion.div key={`${etat.cheveux_forme}-${etat.cheveux_couleur}-${etat.peau}`} initial={{ scale: 0.92 }} animate={{ scale: 1 }} transition={POP}>
                      <Avatar forme={etat.cheveux_forme} couleur={etat.cheveux_couleur} peau={etat.peau} signes={etat.signes} className="ins-apercu__svg" />
                    </motion.div>
                  </div>
                  <Puces legende="Forme" options={CHEVEUX_FORMES.map((c) => ({ ...c, illu: `cheveux-${c.id}` }))}
                    valeur={etat.cheveux_forme} onChoix={(v) => maj({ cheveux_forme: v })} />
                  <Pastilles legende="Couleur" options={CHEVEUX_COULEURS} valeur={etat.cheveux_couleur} onChoix={(v) => maj({ cheveux_couleur: v })} />
                  <Pastilles legende="Peau (facultatif)" options={PEAUX} valeur={etat.peau} onChoix={(v) => maj({ peau: etat.peau === v ? null : v })} />
                  <div className="ins-groupe">
                    <p className="ins-label">Une photo pour aider au dessin (facultatif)</p>
                    <PhotoReference label="Ajouter une photo" valeur={photoHeros} onChange={setPhotoHeros} className="ins-photo" />
                  </div>
                  <BarreAction><button type="button" className="btn btn--large" onClick={suivant}>{etat.cheveux_forme || etat.cheveux_couleur ? "Continuer" : "Passer"}</button></BarreAction>
                </div>
              )}

              {etape.id === "signes" && (
                <div className="ins-pile">
                  <Q>À quoi le reconnaît-on tout de suite ?</Q>
                  <p className="ins-aide">Choisissez 1 ou 2 détails : ils seront sur chaque dessin.</p>
                  <Cartes options={SIGNES.map((s) => ({ ...s, illu: `signe-${s.id}` }))} multiple max={2} valeurs={etat.signes} compactes
                    onBascule={(v) => {
                      const deja = etat.signes.includes(v);
                      const signes = deja ? etat.signes.filter((s) => s !== v) : [...etat.signes, v].slice(-2);
                      maj({ signes });
                      if (!deja && signes.length === 2) avancerBientot();
                    }} />
                  <BarreAction><button type="button" className="btn btn--large" onClick={suivant}>{etat.signes.length ? "Continuer" : "Passer"}</button></BarreAction>
                </div>
              )}

              {etape.id === "relais" && (
                <div className="ins-relais">
                  <motion.div className="ins-relais__scene" initial={{ scale: 0.7, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: -3, opacity: 1 }} transition={{ ...POP, delay: 0.05 }}>
                    <span className="ins-relais__avatar">
                      <Avatar forme={etat.cheveux_forme} couleur={etat.cheveux_couleur} peau={etat.peau} signes={etat.signes} className="ins-relais__svg" />
                    </span>
                    <Illu id="relais-hero" taille={200} decoratif repli={<BolideSvg etape={1} />} />
                  </motion.div>
                  <Q className="titre titre--contour ins-relais__titre">À toi de jouer, {etat.prenom.trim() || "héros"} !</Q>
                  <p className="ins-relais__texte">9 questions pour inventer ton histoire. Il n&apos;y a pas de bonne réponse.</p>
                  <p className="ins-relais__parent">Parent : lisez chaque question à voix haute, et touchez la réponse choisie.</p>
                  <button type="button" className="btn btn--jaune btn--large" onClick={suivant}>On y va</button>
                </div>
              )}

              {["q1", "q2", "q4", "q5", "q6"].includes(etape.id) && (
                <QuestionEnfant id={etape.id} valeur={etat.gouts[etape.id as "q1"]} onGarder={suivant}
                  onChoix={(v) => {
                    majGouts({ [etape.id]: v });
                    // Préremplit l'intensité seulement si le parent ne l'a jamais choisie lui-même.
                    if (etape.id === "q6") maj({ intensite: intensiteApresQ6(etat, v) });
                    avancerBientot();
                  }} />
              )}

              {etape.id === "q7" && (
                <div className="ins-pile">
                  <Q className="ins-q ins-q--enfant">{fr(TITRES_ENFANT.q7)}</Q>
                  <div className="ins-cartes ins-cartes--styles" role="radiogroup" aria-label="Style de dessin">
                    {questionGouts("q7")?.choix?.map((c, k) => {
                      const actif = etat.gouts.q7 === c.id;
                      const style = STYLES.find((s) => c.points[`style.${s}`]);
                      return (
                        <motion.button key={c.id} type="button" role="radio" aria-checked={actif} className="ins-carte ins-carte--vignette"
                          whileTap={{ scale: 0.97 }} transition={SNAP}
                          onClick={() => { vibrer(); majGouts({ q7: c.id }); avancerBientot(); }}>
                          <Illu id={`style-${style}`} taille={156} className="ins-vignette" decoratif
                            repli={<VignetteStyle style={c.id} />} />
                          <span className="ins-carte__libelle">{fr(c.libelle)}</span>
                          <kbd className="ins-touche" aria-hidden="true">{k + 1}</kbd>
                          <AnimatePresence>{actif && <Coche key="c" className="ins-coche" />}</AnimatePresence>
                        </motion.button>
                      );
                    })}
                  </div>
                  <Garder visible={!!etat.gouts.q7} onClick={suivant} jaune />
                </div>
              )}

              {etape.id === "caractere" && (
                <div className="ins-pile">
                  <Q className="ins-q ins-q--enfant">Ton héros est… (choisis 2)</Q>
                  <p className="ins-aide" aria-live="polite">{(etat.gouts.caractere ?? []).length} / 2 choisis</p>
                  <Cartes options={CARACTERES.map((c) => ({ ...c, illu: `caractere-${c.id}` }))} multiple max={2} valeurs={etat.gouts.caractere ?? []} petites enfant
                    onBascule={(v) => {
                      const avant = etat.gouts.caractere ?? [];
                      const deja = avant.includes(v);
                      const caractere = deja ? avant.filter((s) => s !== v) : [...avant, v].slice(-2);
                      majGouts({ caractere });
                      if (!deja && caractere.length === 2) avancerBientot();
                    }} />
                  <BarreAction><button type="button" className="btn btn--jaune btn--large" onClick={suivant} disabled={!(etat.gouts.caractere ?? []).length}>Continuer</button></BarreAction>
                </div>
              )}

              {etape.id === "mission" && (
                <div className="ins-pile">
                  <Q className="ins-q ins-q--enfant">Le grand rêve de ton héros ?</Q>
                  <Cartes options={MISSIONS.map((m) => ({ ...m, illu: `mission-${m.id}` }))} valeur={etat.gouts.mission} enfant petites onChoix={(v) => { majGouts({ mission: v }); avancerBientot(); }} />
                  <Garder visible={!!etat.gouts.mission} onClick={suivant} jaune />
                </div>
              )}

              {etape.id === "passions" && (
                <div className="ins-pile">
                  <Q className="ins-q ins-q--enfant">Et en ce moment, tu adores…</Q>
                  <Cartes options={PASSIONS.map((p) => ({ ...p, illu: `passion-${p.id}` }))} multiple max={3} valeurs={etat.gouts.passions ?? []} enfant compactes
                    onBascule={(v) => {
                      const avant = etat.gouts.passions ?? [];
                      majGouts({ passions: avant.includes(v) ? avant.filter((s) => s !== v) : [...avant, v].slice(-3) });
                    }} />
                  <label className="ins-label" htmlFor="passion">Autre chose ? Un animal, un mot qui fait rire {prenom} (facultatif)</label>
                  <input id="passion" className="ins-champ" maxLength={60} value={etat.gouts.passion_libre ?? ""} autoComplete="off"
                    placeholder="Ex. les crocodiles" onChange={(ev) => majGouts({ passion_libre: ev.target.value })} />
                  <p className="ins-aide ins-aide--sur-orange">Rien qui permette de reconnaître votre enfant : pas de nom de famille, d&apos;école ni d&apos;adresse.</p>
                  <BarreAction><button type="button" className="btn btn--jaune btn--large" onClick={suivant}>{(etat.gouts.passions ?? []).length || etat.gouts.passion_libre ? "Continuer" : "Passer"}</button></BarreAction>
                </div>
              )}

              {etape.id === "proches" && (
                <Proches etat={etat} maj={maj} prenom={prenom} suivant={suivant} photos={photosProches} setPhotos={setPhotosProches} />
              )}

              {etape.id === "eviter" && (
                <div className="ins-pile">
                  <Q>Ce que l&apos;histoire doit éviter</Q>
                  <p className="ins-aide">Cette question est pour vous seul. Rien ici n&apos;est montré à {prenom}.</p>
                  <p className="ins-label" id="intensite-titre">Intensité des aventures{etat.intensite_choisie ? "" : " (proposée d'après le monstre, à vous de confirmer)"}</p>
                  <Cartes options={INTENSITES.map((x) => ({ ...x, illu: `intensite-${x.id}` }))} valeur={etat.intensite} liste aria-labelledby="intensite-titre"
                    onChoix={(v) => maj({ intensite: v as EtatFormulaire["intensite"], intensite_choisie: true })} />
                  <p className="ins-label" id="eviter-titre">Sujets à éviter : cochez ce qui pourrait toucher {prenom} en ce moment</p>
                  <div className="ins-puces ins-puces--eviter" role="group" aria-labelledby="eviter-titre">
                    {SUJETS_A_EVITER.map((s) => {
                      const actif = etat.a_eviter.includes(s.id);
                      return (
                        <motion.button key={s.id} type="button" aria-pressed={actif} className="ins-puce" whileTap={{ scale: 0.95 }} transition={SNAP}
                          onClick={() => maj({ a_eviter: actif ? etat.a_eviter.filter((x) => x !== s.id) : [...etat.a_eviter, s.id] })}>
                          {actif && <CocheMini />}{s.libelle}
                        </motion.button>
                      );
                    })}
                  </div>
                  <BarreAction><button type="button" className="btn btn--large" onClick={() => { maj({ intensite_choisie: true }); suivant(); }}>{depuisCarte ? "Revenir à la carte" : "Voir sa carte de héros"}</button></BarreAction>
                </div>
              )}

              {etape.id === "fin" && (
                <Fin etat={etat} maj={maj} fiche={fiche} cree={cree} setCree={setCree} recommencer={recommencer}
                  corriger={corrigerDepuisCarte} photo={!!photoHeros} demo={demo} />
              )}
            </motion.main>
          </AnimatePresence>
        </div>
      </TitreCtx.Provider>
    </MotionConfig>
  );
}

/* ---------------------------------------------------------------- écrans */

function Accueil({ sauvegarde, onReprendre, onCommencer, onTimeo, onEffacer }: {
  sauvegarde: { i: number; prenom: string } | null; onReprendre: () => void; onCommencer: () => void; onTimeo?: () => void;
  onEffacer?: () => void;
}) {
  return (
    <div className="ins-accueil">
      <div className="damier" aria-hidden="true" />
      <div className="ins-accueil__corps">
        <p className="ins-marque">Fabulettre</p>
        <figure className="ins-accueil__scene">
          <motion.span className="ins-accueil__case ins-accueil__case--1" initial={{ opacity: 0, y: 24, rotate: -8 }} animate={{ opacity: 1, y: 0, rotate: -4 }} transition={{ ...POP, delay: 0.05 }}>
            <Illu id="scene-leo-2" taille={320} ratio="7:4" decoratif prioritaire />
          </motion.span>
          <motion.span className="ins-accueil__case ins-accueil__case--2" initial={{ opacity: 0, y: 24, rotate: 8 }} animate={{ opacity: 1, y: 0, rotate: 3 }} transition={{ ...POP, delay: 0.15 }}>
            <Illu id="scene-leo-6" taille={220} ratio="7:4" decoratif prioritaire />
          </motion.span>
          <motion.span className="ins-accueil__perso" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ ...POP, delay: 0.3 }}>
            <Illu id="perso-leo-montre" taille={104} ratio="25:57" libelle="Léo, le héros de la lettre" prioritaire />
          </motion.span>
          <figcaption className="ins-accueil__legende">Léo, 6 ans, dans sa 4<sup>e</sup> lettre</figcaption>
        </figure>
        <h1 className="titre titre--contour ins-accueil__titre" tabIndex={-1} ref={useContext(TitreCtx)}>Un héros va naître… et c&apos;est votre enfant</h1>
        <p className="ins-accueil__texte">
          Chaque semaine, une lettre illustrée arrive à son nom. Pour l&apos;écrire, il nous faut son héros&nbsp;: 5 minutes, à faire à deux, lui à côté de vous.
        </p>
        <ul className="ins-accueil__points">
          <li><span className="etoile" aria-hidden="true">5′</span>Une question par écran, presque toutes à toucher.</li>
          <li><span className="etoile" aria-hidden="true">0</span>Pas de compte, pas d&apos;e-mail. La photo est facultative et n&apos;est jamais publiée.</li>
          <li><span className="etoile" aria-hidden="true">↺</span>Vous pouvez vous arrêter : on reprend là où vous en étiez.</li>
        </ul>
        <div className="ins-accueil__actions">
          {sauvegarde ? (
            <>
              <button type="button" className="btn btn--large" onClick={onReprendre}>
                {sauvegarde.i > NB_QUESTIONS
                  ? `Revoir la carte${sauvegarde.prenom ? ` de ${sauvegarde.prenom}` : ""}`
                  : `Reprendre${sauvegarde.prenom ? ` avec ${sauvegarde.prenom}` : ""} (${sauvegarde.i}/${NB_QUESTIONS})`}
              </button>
              <button type="button" className="lien" onClick={onCommencer}>Recommencer à zéro</button>
            </>
          ) : (
            <button type="button" className="btn btn--large" onClick={onCommencer}>Créer le héros</button>
          )}
        </div>
        <section className="ins-donnees" aria-labelledby="donnees-titre">
          <h2 id="donnees-titre" className="ins-donnees__titre">Vos données</h2>
          <ul>
            <li><strong>Ce qu&apos;on demande :</strong> un prénom (ou un surnom), l&apos;âge, une description, une photo si vous le souhaitez, ses goûts, les prénoms de quelques proches et les sujets à éviter.</li>
            <li><strong>Pourquoi :</strong> uniquement pour écrire et dessiner ses lettres. Jamais de nom de famille, d&apos;adresse ni d&apos;école. La photo sert seulement à dessiner le héros.</li>
            <li><strong>Qui les lit :</strong> la lettre est écrite et dessinée par ordinateur à partir de ces réponses, puis une personne de l&apos;équipe la relit. Les sujets à éviter sont transmis sans explication.</li>
            <li><strong>Où elles sont :</strong> pour l&apos;instant, rien n&apos;est envoyé. Tout reste dans ce navigateur jusqu&apos;à ce que vous l&apos;effaciez, et la photo disparaît dès que vous fermez la page.</li>
          </ul>
          {onEffacer && <button type="button" className="btn btn--petit btn--clair" onClick={onEffacer}>Effacer mes réponses</button>}
        </section>
        {onTimeo && <button type="button" className="lien ins-timeo" onClick={onTimeo}>Voir la carte de Timéo</button>}
      </div>
      <div className="damier" aria-hidden="true" />
    </div>
  );
}

function QuestionEnfant({ id, valeur, onChoix, onGarder }: {
  id: string; valeur?: string; onChoix: (v: string) => void; onGarder: () => void;
}) {
  const q = questionGouts(id);
  const options: OptionIllu[] = (q?.choix ?? []).map((c) => ({ id: c.id, libelle: c.libelle, illu: illuChoix(id, c.id) }));
  if (id === "q5") options.push({ id: "personne", libelle: "Personne : je pars en solo", illu: "compagnon-personne" });
  return (
    <div className="ins-pile">
      <Q className="ins-q ins-q--enfant">{fr(TITRES_ENFANT[id] ?? q?.question ?? "")}</Q>
      <Cartes options={options} valeur={valeur} onChoix={onChoix} enfant duo={options.length <= 3} />
      <Garder visible={!!valeur} onClick={onGarder} jaune />
    </div>
  );
}

function Proches({ etat, maj, prenom, suivant, photos, setPhotos }: {
  etat: EtatFormulaire; maj: (p: Partial<EtatFormulaire>) => void; prenom: string; suivant: () => void;
  photos: (string | null)[]; setPhotos: (p: (string | null)[]) => void;
}) {
  const plein = etat.proches.length >= 3;
  // Un même proche nommé (Mamie, Papa…) ne s'ajoute qu'une fois ; frère, sœur, copain ou maître peuvent être plusieurs.
  const generiques = ["copain", "soeur", "frere", "maitre"];
  const dejaAjoute = (type: string) => !generiques.includes(type) && etat.proches.some((p) => p.type === type);
  const ajouter = (type: string) => {
    if (plein || dejaAjoute(type)) return;
    vibrer();
    const t = TYPES_PROCHES.find((x) => x.id === type)!;
    const places: ProcheSaisi["place"][] = ["aide", "rigolo", "surprise"];
    const nom = generiques.includes(type) ? "" : t.libelle;
    maj({ proches: [...etat.proches, { type, nom, place: places[etat.proches.length % 3], lit_aussi: false }] });
  };
  const changer = (k: number, p: Partial<ProcheSaisi>) => maj({ proches: etat.proches.map((x, j) => (j === k ? { ...x, ...p } : x)) });
  const retirer = (k: number) => {
    maj({ proches: etat.proches.filter((_, j) => j !== k) });
    setPhotos(photos.filter((_, j) => j !== k));
  };
  return (
    <div className="ins-pile">
      <Q>Qui peut apparaître dans l&apos;histoire ?</Q>
      <figure className="ins-exemple">
        <span className="ins-exemple__persos" aria-hidden="true">
          <Illu id="perso-mme-dupuis" taille={64} ratio="28:60" decoratif />
          <Illu id="perso-tom" taille={74} ratio="32:50" decoratif />
          <Illu id="perso-moustache" taille={72} ratio="32:40" decoratif />
        </span>
        <figcaption>Chez Léo, sa maîtresse Mme Dupuis est devenue la Reine, son copain Tom est son écuyer et son chat Moustache les guide.</figcaption>
      </figure>
      <p className="ins-aide">Jusqu&apos;à 3 proches. « Mamie » suffit, pas besoin de nom complet.</p>
      <div className="ins-puces" role="group" aria-label="Ajouter un proche">
        {TYPES_PROCHES.map((t) => (
          <motion.button key={t.id} type="button" className="ins-puce ins-puce--ajout" disabled={plein || dejaAjoute(t.id)} onClick={() => ajouter(t.id)}
            whileTap={{ scale: 0.95 }} transition={SNAP} aria-label={dejaAjoute(t.id) ? `${t.libelle} (déjà ajouté)` : undefined}>
            <Illu id={`proche-${t.id}`} taille={28} decoratif className="ins-puce__illu" />
            {dejaAjoute(t.id) && <CocheMini />}{t.libelle}
          </motion.button>
        ))}
      </div>
      {etat.proches.length > 0 && (
        <ul className="ins-proches">
          <AnimatePresence initial={false}>
            {etat.proches.map((p, k) => {
              const t = TYPES_PROCHES.find((x) => x.id === p.type)!;
              return (
                <motion.li key={`${p.type}-${k}`} className="ins-proche" layout initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.1 } }} transition={SNAP}>
                  <Illu id={`proche-${p.type}`} taille={52} decoratif className="ins-proche__illu" />
                  <div className="ins-proche__corps">
                    <label className="sr-only" htmlFor={`proche-${k}`}>Nom ou surnom ({t.libelle})</label>
                    <input id={`proche-${k}`} className="ins-champ ins-champ--ligne" value={p.nom} maxLength={24} placeholder={`Nom ou surnom (${t.role})`}
                      onChange={(ev) => changer(k, { nom: ev.target.value.replace(/[0-9@<>]/g, "") })} />
                    <div className="ins-segments" role="radiogroup" aria-label={`Rôle de ${p.nom || t.libelle}`}>
                      {PLACES.map((pl) => (
                        <button key={pl.id} type="button" role="radio" aria-checked={p.place === pl.id} className="ins-segment"
                          onClick={() => changer(k, { place: pl.id as ProcheSaisi["place"] })}>{pl.libelle}</button>
                      ))}
                    </div>
                    <PhotoReference label="Ajouter sa photo (facultatif)" valeur={photos[k] ?? null} className="ins-photo ins-photo--petite"
                      onChange={(url) => { const n = [...photos]; n[k] = url; setPhotos(n); }} />
                    {t.enfant && (
                      <label className="ins-case">
                        <input type="checkbox" checked={p.lit_aussi} onChange={(ev) => changer(k, { lit_aussi: ev.target.checked })} />
                        lit aussi ses répliques avec {prenom}
                      </label>
                    )}
                  </div>
                  <button type="button" className="ins-retirer" aria-label={`Retirer ${p.nom || t.libelle}`} onClick={() => retirer(k)}>
                    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6 L18 18 M18 6 L6 18" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /></svg>
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
      <BarreAction><button type="button" className="btn btn--large" onClick={suivant}>{etat.proches.length ? "Continuer" : "Passer"}</button></BarreAction>
    </div>
  );
}

/** La carte du héros arrive pièce par pièce : c'est le moment rare du parcours, il a droit au ressort. */
const CARTE: Variants = { cache: {}, montre: { transition: { staggerChildren: 0.16, delayChildren: 0.1 } } };
const PIECE: Variants = {
  cache: { opacity: 0, y: 22, scale: 0.92, rotate: -2 },
  montre: { opacity: 1, y: 0, scale: 1, rotate: 0, transition: POP },
};

function Fin({ etat, maj, fiche, cree, setCree, recommencer, corriger, photo, demo }: {
  etat: EtatFormulaire; maj: (p: Partial<EtatFormulaire>) => void; fiche: ReturnType<typeof construireFiche>;
  cree: boolean; setCree: (b: boolean) => void; recommencer: () => void; corriger: (id: string) => void;
  photo: boolean; demo: boolean;
}) {
  const [ouvert, setOuvert] = useState<"univers" | "style" | "ton" | null>(null);
  const [accord, setAccord] = useState(false);
  const [rejeu, setRejeu] = useState(false);
  const resultatRef = useRef<HTMLHeadingElement>(null);
  const prenom = etat.prenom.trim() || "Le héros";
  const g = fiche.gouts;
  const corrige = (p: EtatFormulaire["corrections"]) => { maj({ corrections: { ...etat.corrections, ...p } }); setOuvert(null); };
  const compagnon = etat.gouts.q5 ? COMPAGNONS[etat.gouts.q5] : undefined;
  const niveau = NIVEAUX.find((n) => n.id === etat.niveau_code);
  const pourquoi = (r: string[], corrige?: boolean) =>
    corrige ? "Choisi par vous." : r.length ? `Parce que ${prenom} ${r.join(" et ")}.` : "Proposé par défaut : changez-le si besoin.";

  useEffect(() => { if (cree) resultatRef.current?.focus(); }, [cree]);

  const telechargerFiche = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(fiche.requete, null, 2) + "\n"], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${fiche.situation_id}.json`; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="ins-fin">
      <motion.article className="carte-id" aria-labelledby="carte-titre" variants={CARTE} initial="cache" animate="montre">
        <div className="damier" aria-hidden="true" />
        <motion.div className="carte-id__tete" variants={PIECE}>
          <p className="carte-id__surtitre">Carte d&apos;identité du héros</p>
          <Q id="carte-titre" className="titre titre--contour carte-id__nom">{prenom}</Q>
          <p className="carte-id__sous">{etat.age ?? 8} ans · {etat.classe ?? "CE2"}{niveau ? ` · ${niveau.libelle.toLowerCase()}` : ""}
            <Modifier onClick={() => corriger("age")} quoi="l'âge et le niveau" /></p>
        </motion.div>
        <motion.div className="carte-id__portrait" variants={PIECE}>
          <Illu id={`heros-${fiche.hero_id}`} taille={116} ratio="116:124" libelle={`Portrait de ${prenom}`} className="carte-id__avatar"
            repli={<Avatar forme={etat.cheveux_forme} couleur={etat.cheveux_couleur} peau={etat.peau} signes={etat.signes} className="carte-id__avatar-svg" />} />
          <div className="carte-id__traits">
            {(etat.gouts.caractere ?? []).map((c, k) => (
              <motion.span key={c} className="pastille pastille--jaune" initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...POP, delay: 0.5 + k * 0.1 }}>
                {CARACTERES.find((x) => x.id === c)?.libelle}
              </motion.span>
            ))}
            {etat.signes.map((s, k) => (
              <motion.span key={s} className="pastille" initial={{ scale: 0, rotate: 10 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...POP, delay: 0.7 + k * 0.1 }}>
                {SIGNES.find((x) => x.id === s)?.libelle}
              </motion.span>
            ))}
            {photo && <span className="pastille">Photo de référence ajoutée</span>}
          </div>
          <span className="carte-id__liens">
            <Modifier onClick={() => corriger("cheveux")} quoi="l'apparence" libelle="Modifier l'apparence" />
            <Modifier onClick={() => corriger("signes")} quoi="les signes distinctifs" libelle="Les signes" />
            <Modifier onClick={() => corriger("caractere")} quoi="le caractère" libelle="Le caractère" />
          </span>
        </motion.div>

        <dl className="carte-id__deduits">
          <Deduit nom="Univers" visuel={<Illu id={`univers-${fiche.univers}`} taille={64} decoratif />} valeur={LIBELLE_UNIVERS[fiche.univers]}
            pourquoi={pourquoi(g.raisons.univers, !!etat.corrections.univers)} ouvert={ouvert === "univers"} onOuvrir={() => setOuvert(ouvert === "univers" ? null : "univers")}
            choix={UNIVERS.map((u) => ({ id: u, libelle: LIBELLE_UNIVERS[u], illu: `univers-${u}` }))} actuel={fiche.univers}
            onChoix={(v) => corrige({ univers: v as Univers })} onQuestion={() => corriger("q1")} />
          <Deduit nom="Dessin" visuel={<Illu id={`style-${fiche.style_graphique}`} taille={64} decoratif repli={<VignetteStyle style={fiche.style_graphique} />} />} valeur={LIBELLE_STYLE[fiche.style_graphique]}
            pourquoi={pourquoi(g.raisons.style, !!etat.corrections.style_graphique)} ouvert={ouvert === "style"} onOuvrir={() => setOuvert(ouvert === "style" ? null : "style")}
            choix={STYLES.map((s) => ({ id: s, libelle: LIBELLE_STYLE[s], illu: `style-${s}` }))} actuel={fiche.style_graphique}
            onChoix={(v) => corrige({ style_graphique: v as Style })} onQuestion={() => corriger("q7")} />
          <Deduit nom="Ton" visuel={<Illu id={`ton-${fiche.ton}`} taille={64} decoratif />} valeur={`${LIBELLE_TON[fiche.ton]}${!etat.corrections.ton ? `, un peu de ${LIBELLE_TON[g.ton.secondaire].toLowerCase()}` : ""}`}
            pourquoi={pourquoi(g.raisons.ton, !!etat.corrections.ton)} ouvert={ouvert === "ton"} onOuvrir={() => setOuvert(ouvert === "ton" ? null : "ton")}
            choix={TONS.map((t) => ({ id: t, libelle: LIBELLE_TON[t], illu: `ton-${t}` }))} actuel={fiche.ton}
            onChoix={(v) => corrige({ ton: v as Ton })} onQuestion={() => corriger("q6")} />
        </dl>

        <motion.div className="carte-id__equipe" variants={PIECE}>
          {compagnon && (
            <div className="carte-id__compagnon">
              <Illu id={`compagnon-${etat.gouts.q5}`} taille={64} decoratif />
              <span className="carte-id__petit"><label htmlFor="compagnon">Compagnon : {compagnon.espece}</label> <Modifier onClick={() => corriger("q5")} quoi="le compagnon" /></span>
              <input id="compagnon" className="ins-champ ins-champ--ligne" value={etat.compagnon_nom} placeholder={compagnon.nom} maxLength={20}
                onChange={(ev) => maj({ compagnon_nom: ev.target.value.replace(/[0-9@<>]/g, "") })} />
            </div>
          )}
          {etat.proches.length > 0 && (
            <span className="carte-id__proches" aria-hidden="true">
              {etat.proches.map((p, k) => <Illu key={k} id={`proche-${p.type}`} taille={44} decoratif />)}
            </span>
          )}
          <p className="carte-id__petit">{etat.proches.length > 0
            ? `Avec ${etat.proches.map((p) => p.nom || TYPES_PROCHES.find((t) => t.id === p.type)?.libelle).join(", ")}.`
            : "Aucun proche dans l'histoire."} <Modifier onClick={() => corriger("proches")} quoi="les proches" /></p>
          <p className="carte-id__petit">Son grand rêve : {etat.gouts.mission ? `${MISSIONS.find((m) => m.id === etat.gouts.mission)?.texte}.` : "non choisi."} <Modifier onClick={() => corriger("mission")} quoi="le grand rêve" /></p>
          <p className="carte-id__petit">À éviter : {etat.a_eviter.length ? etat.a_eviter.join(", ") : "rien de coché"} · intensité {INTENSITES.find((x) => x.id === etat.intensite)?.libelle.toLowerCase()}. <Modifier onClick={() => corriger("eviter")} quoi="les sujets à éviter et l'intensité" /></p>
          <p className="carte-id__note">Le ton, le grand rêve et les sujets à éviter sont relus par une personne de l&apos;équipe avant chaque envoi.</p>
          {fiche.alerte_niveau && <p className="carte-id__alerte">Le niveau de lecture et la classe ne collent pas : la première lettre suivra le niveau le plus simple, et la personne qui la relit le vérifiera.</p>}
        </motion.div>
        <div className="damier" aria-hidden="true" />
      </motion.article>

      <AnimatePresence mode="wait" initial={false}>
        {!cree ? (
          <motion.div key="envoi" className="ins-fin__envoi" exit={{ opacity: 0, transition: { duration: 0.1 } }}>
            <label className="ins-case ins-case--accord">
              <input type="checkbox" checked={accord} onChange={(ev) => setAccord(ev.target.checked)} />
              <span>Je suis le parent de {prenom} (ou j&apos;exerce l&apos;autorité parentale) et j&apos;accepte que ces réponses, et la photo si j&apos;en ai ajouté une, servent seulement à écrire et dessiner ses lettres.</span>
            </label>
            <div className="ins-fin__actions">
              <button type="button" className="btn btn--large" disabled={!accord} onClick={() => setCree(true)}>Terminer la fiche du héros</button>
              <button type="button" className="lien" onClick={() => corriger("prenom")}>Modifier le prénom</button>
            </div>
          </motion.div>
        ) : (
          <motion.section key="resultat" className="ins-resultat" aria-labelledby="resultat-titre"
            initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={POP}>
            <motion.span className="ins-resultat__illu" initial={{ x: -60, rotate: -6 }} animate={{ x: 0, rotate: 0 }} transition={{ ...POP, delay: 0.15 }}>
              <Illu id="fin-hero" taille={300} ratio="4:3" libelle="Le bolide de héros complet, prêt à partir" repli={<BolideSvg etape={6} />} />
            </motion.span>
            <h2 id="resultat-titre" className="titre ins-resultat__titre" ref={resultatRef} tabIndex={-1}>Votre héros est prêt&nbsp;!</h2>
            <p className="ins-resultat__promesse">Pour recevoir la première lettre de {prenom}, écrivez-nous.</p>
            <p>Nous vous répondons pour l&apos;envoi. Chaque lettre est relue par une personne de l&apos;équipe avant de partir.</p>
            <a className="btn btn--large" href={`mailto:bonjour@fabulettre.example?subject=${encodeURIComponent(`Première lettre de ${prenom}`)}`}>Nous écrire</a>

            <section className="ins-rejeu" aria-labelledby="rejeu-titre">
              <h3 id="rejeu-titre" className="ins-rejeu__titre">À quoi ressemble une lettre</h3>
              <div className="ins-rejeu__cases" aria-hidden="true">
                {[1, 4, 10].map((n, k) => (
                  <motion.span key={n} className="ins-rejeu__case" initial={{ opacity: 0, y: 16, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: [-3, 2, -1][k] }} transition={{ ...POP, delay: 0.3 + k * 0.1 }}>
                    <Illu id={`scene-leo-${n}`} taille={200} ratio="7:4" decoratif />
                  </motion.span>
                ))}
              </div>
              <p>La lettre de Léo, chapitre 4 : deux pages illustrées, avec ses répliques à lire lui-même.</p>
              <button type="button" className="btn btn--large btn--jaune" onClick={() => setRejeu(true)}>Voir la première lettre s&apos;écrire</button>
              <div className="ins-rejeu__liens">
                <TelechargerLettre className="btn btn--clair" />
                <a className="lien" href="/lettres/leo-ch4/index.html" target="_blank" rel="noopener">Lire la lettre</a>
              </div>
            </section>

            <div className="ins-fin__actions">
              <button type="button" className="lien" onClick={recommencer}>Inscrire un autre enfant</button>
              {demo && <button type="button" className="lien" onClick={telechargerFiche}>Télécharger la fiche</button>}
            </div>
            <GenerationLive ouvert={rejeu} onFermer={() => setRejeu(false)} prenom={etat.prenom.trim() || undefined} />
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

function Deduit({ nom, visuel, valeur, pourquoi, ouvert, onOuvrir, choix, actuel, onChoix, onQuestion }: {
  nom: string; visuel?: React.ReactNode; valeur: string; pourquoi: string; ouvert: boolean; onOuvrir: () => void;
  choix: OptionIllu[]; actuel: string; onChoix: (v: string) => void; onQuestion: () => void;
}) {
  return (
    <motion.div className={`deduit${ouvert ? " deduit--ouvert" : ""}`} variants={PIECE}>
      <dt className="deduit__nom">
        <span>{nom}</span>
        <button type="button" className="deduit__changer" aria-expanded={ouvert} onClick={onOuvrir}>{ouvert ? "Fermer" : "Changer"}</button>
      </dt>
      <dd className="deduit__corps">
        {visuel && <span className="deduit__visuel" aria-hidden="true">{visuel}</span>}
        <span className="deduit__texte">
          <strong className="deduit__valeur">{valeur}</strong>
          <span className="deduit__pourquoi">{pourquoi}</span>
        </span>
        {ouvert && (
          <span className="deduit__choix" role="radiogroup" aria-label={`Choisir : ${nom}`}>
            {choix.map((c) => (
              <button key={c.id} type="button" role="radio" aria-checked={c.id === actuel} className="ins-puce" onClick={() => onChoix(c.id)}>
                {c.illu && <Illu id={c.illu} taille={28} decoratif className="ins-puce__illu" />}
                {c.id === actuel && <CocheMini />}{c.libelle}
              </button>
            ))}
            <button type="button" className="lien" onClick={onQuestion}>Revoir la question posée à l&apos;enfant</button>
          </span>
        )}
      </dd>
    </motion.div>
  );
}

/* ---------------------------------------------------------------- briques */

/** Le titre de l'écran : reçoit le focus à l'arrivée de l'écran. */
function Q({ children, className = "ins-q", id }: { children: React.ReactNode; className?: string; id?: string }) {
  const ref = useContext(TitreCtx);
  return <h1 id={id} className={className} ref={ref} tabIndex={-1}>{children}</h1>;
}

/**
 * Le héros se construit sous les yeux de l'enfant : son portrait et une vignette par réponse,
 * qui arrive avec un petit ressort (une fois par réponse, donc rare).
 */
function HerosEnCours({ etat }: { etat: EtatFormulaire }) {
  const g = etat.gouts;
  const vignettes = [
    g.q1 && illuChoix("q1", g.q1), g.q2 && illuChoix("q2", g.q2),
    ...(g.caractere ?? []).map((c) => `caractere-${c}`),
    g.q4 && illuChoix("q4", g.q4), g.q5 && illuChoix("q5", g.q5), g.q6 && illuChoix("q6", g.q6),
    g.mission && `mission-${g.mission}`, ...(g.passions ?? []).map((p) => `passion-${p}`),
  ].filter(Boolean).slice(-3) as string[];
  if (!etat.prenom.trim()) return null;
  return (
    <span className="ins-heros-mini" aria-hidden="true">
      <span className="ins-heros-mini__avatar">
        <Avatar forme={etat.cheveux_forme} couleur={etat.cheveux_couleur} peau={etat.peau} signes={etat.signes} className="ins-heros-mini__svg" />
      </span>
      <span className="ins-heros-mini__nom">{etat.prenom.trim()}</span>
      <span className="ins-heros-mini__vignettes">
        <AnimatePresence initial={false} mode="popLayout">
          {vignettes.map((id) => (
            <motion.span key={id} layout initial={{ scale: 0, rotate: -25 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, transition: { duration: 0.1 } }} transition={POP}>
              <Illu id={id} taille={30} decoratif />
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </span>
  );
}

function BarreAction({ children }: { children: React.ReactNode }) {
  return <div className="ins-barre">{children}</div>;
}

/** Sur les écrans qui avancent seuls : continuer sans retoucher la réponse déjà donnée. */
function Garder({ visible, onClick, jaune }: { visible: boolean; onClick: () => void; jaune?: boolean }) {
  if (!visible) return null;
  return <BarreAction><button type="button" className={`btn btn--large${jaune ? " btn--jaune" : ""}`} onClick={onClick}>Garder ce choix</button></BarreAction>;
}

/** Petit lien de la carte du héros qui ramène à l'écran de la question. */
function Modifier({ onClick, quoi, libelle = "Modifier" }: { onClick: () => void; quoi: string; libelle?: string }) {
  return <button type="button" className="carte-id__modifier" onClick={onClick} aria-label={`Modifier ${quoi}`}>{libelle}</button>;
}

/** Coche ronde qui se dessine (choix fréquent : 120 ms, sans rebond). */
function Coche({ className }: { className?: string }) {
  return (
    <motion.span className={className} aria-hidden="true" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.08 } }} transition={SNAP}>
      <svg viewBox="0 0 28 28" width="100%" height="100%">
        <circle cx="14" cy="14" r="12" fill="#FCDB01" stroke="#04070A" strokeWidth="3" />
        <motion.path d="M8 14.5l4 4 8-9" fill="none" stroke="#04070A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.12, ease: "easeOut" }} />
      </svg>
    </motion.span>
  );
}

/** Coche en ligne dans les puces sélectionnées. */
function CocheMini() {
  return (
    <svg className="ins-coche-mini" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <motion.path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.12, ease: "easeOut" }} />
    </svg>
  );
}

/** Petit retour tactile sur mobile, coupé si l'utilisateur limite les animations. */
function vibrer() {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) navigator.vibrate(8);
  } catch { /* non pris en charge */ }
}

/** Groupe radio au clavier : une seule tabulation, les flèches changent le choix. */
function flechesRadio(ev: React.KeyboardEvent<HTMLElement>, ids: string[], valeur: string | null | undefined, onChoix: (v: string) => void) {
  const pas = ev.key === "ArrowRight" || ev.key === "ArrowDown" ? 1 : ev.key === "ArrowLeft" || ev.key === "ArrowUp" ? -1 : 0;
  if (!pas) return;
  ev.preventDefault();
  const k = Math.max(0, ids.indexOf(valeur ?? ""));
  const n = valeur ? (k + pas + ids.length) % ids.length : 0;
  onChoix(ids[n]);
  const boutons = ev.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]');
  boutons[n]?.focus();
}

function Puces({ legende, options, valeur, onChoix }: { legende: string; options: OptionIllu[]; valeur: string | null | undefined; onChoix: (v: string) => void }) {
  return (
    <fieldset className="ins-groupe">
      <legend className="ins-label">{legende}</legend>
      <div className="ins-puces" role="radiogroup" aria-label={legende} onKeyDown={(ev) => flechesRadio(ev, options.map((o) => o.id), valeur, onChoix)}>
        {options.map((o, k) => (
          <motion.button key={o.id} type="button" role="radio" aria-checked={valeur === o.id} className="ins-puce" onClick={() => { vibrer(); onChoix(o.id); }}
            whileTap={{ scale: 0.95 }} transition={SNAP}
            tabIndex={valeur ? (valeur === o.id ? 0 : -1) : k === 0 ? 0 : -1}>
            {o.illu && <Illu id={o.illu} taille={32} decoratif className="ins-puce__illu" />}
            {valeur === o.id && <CocheMini />}{o.libelle}
          </motion.button>
        ))}
      </div>
    </fieldset>
  );
}

function Pastilles({ legende, options, valeur, onChoix }: { legende: string; options: (Option & { hex: string })[]; valeur: string | null; onChoix: (v: string) => void }) {
  return (
    <fieldset className="ins-groupe">
      <legend className="ins-label">{legende}</legend>
      <div className="ins-pastilles" role="radiogroup" aria-label={legende} onKeyDown={(ev) => flechesRadio(ev, options.map((o) => o.id), valeur, onChoix)}>
        {options.map((o, k) => (
          <motion.button key={o.id} type="button" role="radio" aria-checked={valeur === o.id} className="ins-pastille" onClick={() => { vibrer(); onChoix(o.id); }}
            whileTap={{ scale: 0.92 }} transition={SNAP}
            tabIndex={valeur ? (valeur === o.id ? 0 : -1) : k === 0 ? 0 : -1}>
            <span className="ins-pastille__rond" style={{ background: o.hex }}>
              <AnimatePresence>{valeur === o.id && <Coche key="c" className="ins-pastille__coche" />}</AnimatePresence>
            </span>
            <span className="ins-pastille__nom">{o.libelle}</span>
          </motion.button>
        ))}
      </div>
    </fieldset>
  );
}

/** Grandes cartes à toucher, chacune avec son dessin. Raccourcis clavier : 1 à 9. */
type OptionIllu = Option & { illu?: string };

function Cartes(props: {
  options: OptionIllu[]; valeur?: string | null; onChoix?: (v: string) => void;
  multiple?: boolean; max?: number; valeurs?: string[]; onBascule?: (v: string) => void;
  enfant?: boolean; petites?: boolean; liste?: boolean; duo?: boolean; compactes?: boolean; "aria-labelledby"?: string;
}) {
  const { options, valeur, onChoix, multiple, valeurs = [], onBascule, enfant, petites, liste, duo, compactes } = props;
  const choisir = useCallback((id: string) => { vibrer(); return multiple ? onBascule?.(id) : onChoix?.(id); }, [multiple, onBascule, onChoix]);
  useEffect(() => {
    const touche = (ev: KeyboardEvent) => {
      const cible = ev.target as HTMLElement;
      if (cible.tagName === "INPUT" || cible.tagName === "TEXTAREA" || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (cible.closest?.(".ins-puces")) return; // le focus est sur une autre liste (ex. sujets à éviter)
      const n = Number(ev.key);
      if (n >= 1 && n <= options.length) choisir(options[n - 1].id);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [options, choisir]);
  const classes = ["ins-cartes", enfant && "ins-cartes--enfant", petites && "ins-cartes--petites", liste && "ins-cartes--liste", duo && "ins-cartes--duo", compactes && "ins-cartes--compactes"].filter(Boolean).join(" ");
  const taille = duo ? 96 : compactes ? 44 : liste ? 56 : petites ? 72 : 72;
  return (
    <div className={classes} role={multiple ? "group" : "radiogroup"} aria-labelledby={props["aria-labelledby"]}>
      {options.map((o, k) => {
        const actif = multiple ? valeurs.includes(o.id) : valeur === o.id;
        return (
          <motion.button key={o.id} type="button" className="ins-carte" onClick={() => choisir(o.id)}
            whileTap={{ scale: 0.97 }} transition={SNAP}
            {...(multiple ? { "aria-pressed": actif } : { role: "radio", "aria-checked": actif })}>
            {o.illu && <Illu id={o.illu} taille={taille} libelle={o.libelle} decoratif className="ins-carte__illu" />}
            <span className="ins-carte__texte">
              <span className="ins-carte__libelle">{fr(o.libelle)}</span>
              {o.aide && <span className="ins-carte__aide">{o.aide}</span>}
            </span>
            {k < 9 && <kbd className="ins-touche" aria-hidden="true">{k + 1}</kbd>}
            <AnimatePresence>{actif && <Coche key="c" className="ins-coche" />}</AnimatePresence>
          </motion.button>
        );
      })}
    </div>
  );
}
