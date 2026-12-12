"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { Avatar, Drapeau, VignetteStyle } from "@/components/Pictos";

const GOUTS = goutsJson as unknown as GoutsData;
const CLE = "fabulettre.inscription.v1";
const DELAI_AVANCE = 260;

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
/** Étape du bolide (1 à 6) : provisoire, en attendant etapeDepuisProgression de form-kit. */
const etapeBolide = (i: number) => (i > NB_QUESTIONS ? 6 : Math.max(1, Math.min(6, 1 + Math.floor(((i - 1) * 6) / NB_QUESTIONS))));

/**
 * EMPLACEMENT form-kit : remplacer par <Illu id={id} /> (images BD de creative-director, manifest.json).
 * En attendant, rien n'est affiché (pas d'emoji ni de faux visuel) ; l'id reste dans l'appel.
 */
function IlluSlot({ id, className }: { id: string; className?: string }) {
  // Rien tant que les images n'existent pas : mieux vaut une carte de texte nette qu'un faux visuel.
  void id; void className;
  return null;
}
/** Identifiant d'illustration d'un choix (ids de lib/catalogue.ts et data/gouts.json, non renommés). */
const ILLU_Q1: Record<string, string> = { dragons: "univers-medieval", fusees: "univers-espace", aucun: "univers-vie_quotidienne" };
const PREFIXE_ILLU: Record<string, string> = { q2: "cachette", q4: "accessoire", q5: "compagnon", q6: "monstre" };
const illuChoix = (q: string, id: string) => (q === "q1" ? ILLU_Q1[id] ?? `univers-${id}` : `${PREFIXE_ILLU[q]}-${id}`);

const BADGE: Record<Partie, string> = {
  parent: "Le parent répond",
  enfant: "Avec l'enfant",
  ensemble: "Ensemble",
  "parent-seul": "Parent seul",
};

/** Typographie française : espace insécable avant ! ? : ; */
const fr = (t: string) => t.replace(/ ([!?:;])/g, "\u00a0$1");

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

export default function Inscription() {
  const [etat, setEtat] = useState<EtatFormulaire>(ETAT_VIDE);
  const [i, setI] = useState(0);
  const [sauvegarde, setSauvegarde] = useState<{ i: number; prenom: string } | null>(null);
  const [charge, setCharge] = useState(false);
  const [cree, setCree] = useState(false);
  const titreRef = useRef<HTMLHeadingElement>(null);
  const minuteur = useRef<number | null>(null);
  const premierRendu = useRef(true);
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

  // À chaque écran, le focus va sur la question (lecteurs d'écran et clavier).
  useEffect(() => {
    if (premierRendu.current) { premierRendu.current = false; return; }
    titreRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [i]);

  const aller = useCallback((n: number) => {
    if (minuteur.current) window.clearTimeout(minuteur.current);
    setI(Math.max(0, Math.min(ETAPES.length - 1, n)));
  }, []);
  const suivant = useCallback(() => {
    if (depuisCarte) { setDepuisCarte(false); aller(INDEX_FIN); } else aller(i + 1);
  }, [aller, i, depuisCarte]);
  const corrigerDepuisCarte = useCallback((id: string) => { setDepuisCarte(true); aller(idx(id)); }, [aller]);
  const precedent = useCallback(() => { setCree(false); aller(i - 1); }, [aller, i]);
  const avancerBientot = useCallback(() => {
    if (minuteur.current) window.clearTimeout(minuteur.current);
    minuteur.current = window.setTimeout(() => {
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
  };
  const remplirTimeo = () => { if (!confirmerEffacement()) return; setEtat(EXEMPLE_TIMEO); setCree(false); aller(INDEX_FIN); };
  const recommencer = () => { if (!confirmerEffacement()) return; effacer(); aller(1); };
  const effacerReponses = () => { if (!confirmerEffacement()) return; effacer(); };

  // Qui répond, par la couleur : parent en bleu, enfant en orange, ensemble en crème.
  const theme = etape.partie === "enfant" ? "fond-orange" : etape.partie === "ensemble" ? "fond-creme" : "fond-bleu";

  return (
    <div className={`ins ${theme}`} data-etape={etape.id}>
      {etape.id !== "accueil" && (
        <header className="ins-tete">
          <div className="ins-tete__ligne">
            <button type="button" className="ins-retour" onClick={precedent} aria-label="Question précédente">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span>Retour</span>
            </button>
            <span className="ins-compteur" aria-live="polite">
              {etape.id === "fin" ? "Terminé" : `${i} / ${NB_QUESTIONS}`}
            </span>
          </div>
          <Progression i={i} />
          {/* EMPLACEMENT form-kit : <Bolide etape={etapeDepuisProgression(i, NB_QUESTIONS)} /> (bolide-1 à bolide-6). */}
          <span className="ins-slot-bolide" data-slot="bolide" data-etape-bolide={etapeBolide(i)} aria-hidden="true" />
        </header>
      )}

      <main className={`ins-ecran${etape.id === "accueil" ? " ins-ecran--plein" : ""}`} key={etape.id}>
        {etape.id !== "accueil" && etape.id !== "relais" && etape.id !== "fin" && (
          <p className={`ins-badge ins-badge--${etape.partie}`}>{BADGE[etape.partie]}</p>
        )}

        {etape.id === "accueil" && (
          <Accueil sauvegarde={sauvegarde} onReprendre={() => sauvegarde && aller(sauvegarde.i)} onCommencer={sauvegarde ? recommencer : () => aller(1)}
            onTimeo={remplirTimeo} onEffacer={aDesReponses(etat) ? effacerReponses : undefined} titreRef={titreRef} />
        )}

        {etape.id === "prenom" && (
          <form className="ins-pile" onSubmit={(ev) => { ev.preventDefault(); if (etat.prenom.trim()) suivant(); }}>
            <h1 className="ins-q" ref={titreRef} tabIndex={-1}>Comment s&apos;appelle le héros ?</h1>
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
            <h1 className="ins-q" ref={titreRef} tabIndex={-1}>Quel âge a {prenom} ?</h1>
            <div className="ins-ages" role="radiogroup" aria-label="Âge">
              {AGES.map((a) => (
                <button key={a} type="button" role="radio" aria-checked={etat.age === a} className="ins-age"
                  onClick={() => { maj({ age: a, classe: CLASSE_PAR_AGE[a], niveau_code: etat.niveau_code ?? null }); avancerBientot(); }}>
                  <span className="ins-age__n">{a}</span><span>ans</span>
                </button>
              ))}
            </div>
            <p className="ins-aide">La classe est proposée à l&apos;écran suivant, vous pourrez la corriger.</p>
            <Garder visible={etat.age != null} onClick={suivant} />
          </div>
        )}

        {etape.id === "niveau" && (
          <div className="ins-pile">
            <h1 className="ins-q" ref={titreRef} tabIndex={-1}>Quand {prenom} lit sans aide, ça donne quoi ?</h1>
            <Puces legende="Classe" options={CLASSES.map((c) => ({ id: c, libelle: c }))} valeur={etat.classe}
              onChoix={(v) => maj({ classe: v as EtatFormulaire["classe"] })} />
            <p className="ins-aide">Vous hésitez entre deux ? Prenez le plus simple : la première lettre doit être une réussite.</p>
            <Cartes
              options={NIVEAUX.map((n) => ({ ...n, aide: etat.classe && NIVEAU_SUGGERE[etat.classe] === n.id ? `Le plus courant en ${etat.classe}` : undefined }))}
              valeur={etat.niveau_code} onChoix={(v) => { maj({ niveau_code: v as EtatFormulaire["niveau_code"] }); avancerBientot(); }} liste />
            <Garder visible={!!etat.niveau_code} onClick={suivant} />
          </div>
        )}

        {etape.id === "cheveux" && (
          <div className="ins-pile">
            <h1 className="ins-q" ref={titreRef} tabIndex={-1}>Comment sont ses cheveux ?</h1>
            <p className="ins-aide">Le héros ressemble à {prenom}, sans photo : une description suffit.</p>
            <div className="ins-apercu"><Avatar forme={etat.cheveux_forme} couleur={etat.cheveux_couleur} peau={etat.peau} signes={etat.signes} className="ins-apercu__svg" /></div>
            {/* EMPLACEMENT form-kit : <PhotoReference label="Ajouter une photo (facultatif)" onChange={...} />
                aperçu local seulement, jamais envoyé ; mention « La photo sert seulement à dessiner le héros, elle n'est jamais publiée. » */}
            <div className="ins-slot-photo" data-slot="photo-heros" />
            <Puces legende="Forme" options={CHEVEUX_FORMES} valeur={etat.cheveux_forme} onChoix={(v) => maj({ cheveux_forme: v })} />
            <Pastilles legende="Couleur" options={CHEVEUX_COULEURS} valeur={etat.cheveux_couleur} onChoix={(v) => maj({ cheveux_couleur: v })} />
            <Pastilles legende="Peau (facultatif)" options={PEAUX} valeur={etat.peau} onChoix={(v) => maj({ peau: etat.peau === v ? null : v })} />
            <BarreAction><button type="button" className="btn btn--large" onClick={suivant}>{etat.cheveux_forme || etat.cheveux_couleur ? "Continuer" : "Passer"}</button></BarreAction>
          </div>
        )}

        {etape.id === "signes" && (
          <div className="ins-pile">
            <h1 className="ins-q" ref={titreRef} tabIndex={-1}>À quoi le reconnaît-on tout de suite ?</h1>
            <p className="ins-aide">Choisissez 1 ou 2 détails : ils seront sur chaque dessin.</p>
            <Cartes options={SIGNES} multiple max={2} valeurs={etat.signes} compactes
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
            <span className="etoile-cadre ins-relais__etoile" aria-hidden="true"><span className="etoile">9</span></span>
            <h1 className="titre titre--contour ins-relais__titre" ref={titreRef} tabIndex={-1}>À toi de jouer, {etat.prenom.trim() || "héros"} !</h1>
            <p className="ins-relais__texte">9 questions pour inventer ton histoire. Il n&apos;y a pas de bonne réponse.</p>
            <p className="ins-relais__parent">Parent : lisez chaque question à voix haute, et touchez la réponse choisie.</p>
            <button type="button" className="btn btn--jaune btn--large" onClick={suivant}>On y va</button>
          </div>
        )}

        {["q1", "q2", "q4", "q5", "q6"].includes(etape.id) && (
          <QuestionEnfant id={etape.id} titreRef={titreRef} valeur={etat.gouts[etape.id as "q1"]} onGarder={suivant}
            onChoix={(v) => {
              majGouts({ [etape.id]: v });
              // Préremplit l'intensité seulement si le parent ne l'a jamais choisie lui-même.
              if (etape.id === "q6") maj({ intensite: intensiteApresQ6(etat, v) });
              avancerBientot();
            }} />
        )}

        {etape.id === "q7" && (
          <div className="ins-pile">
            <h1 className="ins-q ins-q--enfant" ref={titreRef} tabIndex={-1}>{fr(TITRES_ENFANT.q7)}</h1>
            <div className="ins-cartes ins-cartes--styles" role="radiogroup" aria-label="Style de dessin">
              {questionGouts("q7")?.choix?.map((c, k) => (
                <button key={c.id} type="button" role="radio" aria-checked={etat.gouts.q7 === c.id} className="ins-carte ins-carte--vignette"
                  onClick={() => { majGouts({ q7: c.id }); avancerBientot(); }}>
                  <VignetteStyle style={c.id} className="ins-vignette" />
                  <span className="ins-carte__libelle">{fr(c.libelle)}</span>
                  <kbd className="ins-touche" aria-hidden="true">{k + 1}</kbd>
                </button>
              ))}
            </div>
            <Garder visible={!!etat.gouts.q7} onClick={suivant} jaune />
          </div>
        )}

        {etape.id === "caractere" && (
          <div className="ins-pile">
            <h1 className="ins-q ins-q--enfant" ref={titreRef} tabIndex={-1}>Ton héros est… (choisis 2)</h1>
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
            <h1 className="ins-q ins-q--enfant" ref={titreRef} tabIndex={-1}>Le grand rêve de ton héros ?</h1>
            <Cartes options={MISSIONS} valeur={etat.gouts.mission} enfant petites onChoix={(v) => { majGouts({ mission: v }); avancerBientot(); }} />
            <Garder visible={!!etat.gouts.mission} onClick={suivant} jaune />
          </div>
        )}

        {etape.id === "passions" && (
          <div className="ins-pile">
            <h1 className="ins-q ins-q--enfant" ref={titreRef} tabIndex={-1}>Et en ce moment, tu adores…</h1>
            <Cartes options={PASSIONS} multiple max={3} valeurs={etat.gouts.passions ?? []} enfant compactes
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

        {etape.id === "proches" && <Proches etat={etat} maj={maj} prenom={prenom} titreRef={titreRef} suivant={suivant} />}

        {etape.id === "eviter" && (
          <div className="ins-pile">
            <h1 className="ins-q" ref={titreRef} tabIndex={-1}>Ce que l&apos;histoire doit éviter</h1>
            <p className="ins-aide">Cette question est pour vous seul. Rien ici n&apos;est montré à {prenom}.</p>
            <p className="ins-label" id="intensite-titre">Intensité des aventures{etat.intensite_choisie ? "" : " (proposée d'après le monstre, à vous de confirmer)"}</p>
            <Cartes options={INTENSITES} valeur={etat.intensite} liste aria-labelledby="intensite-titre"
              onChoix={(v) => maj({ intensite: v as EtatFormulaire["intensite"], intensite_choisie: true })} />
            <p className="ins-label" id="eviter-titre">Sujets à éviter : cochez ce qui pourrait toucher {prenom} en ce moment</p>
            <div className="ins-puces ins-puces--eviter" role="group" aria-labelledby="eviter-titre">
              {SUJETS_A_EVITER.map((s) => (
                <button key={s.id} type="button" aria-pressed={etat.a_eviter.includes(s.id)} className="ins-puce"
                  onClick={() => maj({ a_eviter: etat.a_eviter.includes(s.id) ? etat.a_eviter.filter((x) => x !== s.id) : [...etat.a_eviter, s.id] })}>
                  {s.libelle}
                </button>
              ))}
            </div>
            <BarreAction><button type="button" className="btn btn--large" onClick={() => { maj({ intensite_choisie: true }); suivant(); }}>{depuisCarte ? "Revenir à la carte" : "Voir sa carte de héros"}</button></BarreAction>
          </div>
        )}

        {etape.id === "fin" && (
          <Fin etat={etat} maj={maj} fiche={fiche} titreRef={titreRef} cree={cree} setCree={setCree} recommencer={recommencer} corriger={corrigerDepuisCarte} />
        )}
      </main>
    </div>
  );
}

/* ---------------------------------------------------------------- écrans */

function Accueil({ sauvegarde, onReprendre, onCommencer, onTimeo, onEffacer, titreRef }: {
  sauvegarde: { i: number; prenom: string } | null; onReprendre: () => void; onCommencer: () => void; onTimeo: () => void;
  onEffacer?: () => void;
  titreRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <div className="ins-accueil">
      <div className="damier" aria-hidden="true" />
      <div className="ins-accueil__corps">
        <p className="ins-marque">Fabulettre</p>
        <IlluSlot id="accueil-hero" className="ins-accueil__illu" />
        <h1 className="titre titre--contour ins-accueil__titre" ref={titreRef} tabIndex={-1}>Un héros va naître… et c&apos;est votre enfant</h1>
        <p className="ins-accueil__texte">
          Chaque semaine, une lettre illustrée arrive à son nom. Pour l&apos;écrire, il nous faut son héros&nbsp;: 5 minutes, à faire à deux, lui à côté de vous.
        </p>
        <ul className="ins-accueil__points">
          <li><span className="etoile" aria-hidden="true">5′</span>Une question par écran, presque toutes à toucher.</li>
          <li><span className="etoile" aria-hidden="true">0</span>Ni compte ni e-mail. Photo facultative, jamais publiée. Les réponses restent sur cet appareil.</li>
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
            <li><strong>Pourquoi :</strong> uniquement pour écrire et dessiner ses lettres. Jamais de nom de famille, d&apos;adresse ni d&apos;école. La photo sert seulement à dessiner le héros, elle n&apos;est jamais publiée.</li>
            <li><strong>Qui les lit :</strong> dans le service, des modèles d&apos;IA écrivent et dessinent la lettre, puis une personne de l&apos;équipe la relit. Les sujets à éviter sont transmis sans explication.</li>
            <li><strong>Où elles sont :</strong> dans cette version de démonstration, rien n&apos;est envoyé. Tout reste dans ce navigateur jusqu&apos;à ce que vous l&apos;effaciez.</li>
          </ul>
          {onEffacer && <button type="button" className="btn btn--petit btn--clair" onClick={onEffacer}>Effacer mes réponses</button>}
        </section>
        <button type="button" className="lien ins-timeo" onClick={onTimeo}>Remplir avec Timéo (exemple pour la démo)</button>
      </div>
      <div className="damier" aria-hidden="true" />
    </div>
  );
}

function QuestionEnfant({ id, valeur, onChoix, onGarder, titreRef }: {
  id: string; valeur?: string; onChoix: (v: string) => void; onGarder: () => void; titreRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const q = questionGouts(id);
  const options: OptionIllu[] = (q?.choix ?? []).map((c) => ({ id: c.id, libelle: c.libelle, illu: illuChoix(id, c.id) }));
  if (id === "q5") options.push({ id: "personne", libelle: "Personne : je pars en solo", illu: "compagnon-personne" });
  return (
    <div className="ins-pile">
      <h1 className="ins-q ins-q--enfant" ref={titreRef} tabIndex={-1}>{fr(TITRES_ENFANT[id] ?? q?.question ?? "")}</h1>
      <Cartes options={options} valeur={valeur} onChoix={onChoix} enfant duo={options.length <= 3} />
      <Garder visible={!!valeur} onClick={onGarder} jaune />
    </div>
  );
}

function Proches({ etat, maj, prenom, titreRef, suivant }: {
  etat: EtatFormulaire; maj: (p: Partial<EtatFormulaire>) => void; prenom: string;
  titreRef: React.RefObject<HTMLHeadingElement | null>; suivant: () => void;
}) {
  const plein = etat.proches.length >= 3;
  // Un même proche nommé (Mamie, Papa…) ne s'ajoute qu'une fois ; frère, sœur, copain ou maître peuvent être plusieurs.
  const generiques = ["copain", "soeur", "frere", "maitre"];
  const dejaAjoute = (type: string) => !generiques.includes(type) && etat.proches.some((p) => p.type === type);
  const ajouter = (type: string) => {
    if (plein || dejaAjoute(type)) return;
    const t = TYPES_PROCHES.find((x) => x.id === type)!;
    const places: ProcheSaisi["place"][] = ["aide", "rigolo", "surprise"];
    const nom = generiques.includes(type) ? "" : t.libelle;
    maj({ proches: [...etat.proches, { type, nom, place: places[etat.proches.length % 3], lit_aussi: false }] });
  };
  const changer = (k: number, p: Partial<ProcheSaisi>) => maj({ proches: etat.proches.map((x, j) => (j === k ? { ...x, ...p } : x)) });
  return (
    <div className="ins-pile">
      <h1 className="ins-q" ref={titreRef} tabIndex={-1}>Qui peut apparaître dans l&apos;histoire ?</h1>
      <p className="ins-aide">Jusqu&apos;à 3 proches. « Mamie » suffit, pas besoin de nom complet.</p>
      <div className="ins-puces" role="group" aria-label="Ajouter un proche">
        {TYPES_PROCHES.map((t) => (
          <button key={t.id} type="button" className="ins-puce ins-puce--ajout" disabled={plein || dejaAjoute(t.id)} onClick={() => ajouter(t.id)}
            aria-label={dejaAjoute(t.id) ? `${t.libelle} (déjà ajouté)` : undefined}>
            {dejaAjoute(t.id) && <span aria-hidden="true">✓ </span>}{t.libelle}
          </button>
        ))}
      </div>
      {etat.proches.length > 0 && (
        <ul className="ins-proches">
          {etat.proches.map((p, k) => {
            const t = TYPES_PROCHES.find((x) => x.id === p.type)!;
            return (
              <li key={k} className="ins-proche">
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
                  {/* EMPLACEMENT form-kit : <PhotoReference label="Ajouter une photo (facultatif)" onChange={...} /> */}
                  <div className="ins-slot-photo" data-slot={`photo-proche-${k}`} />
                  {t.enfant && (
                    <label className="ins-case">
                      <input type="checkbox" checked={p.lit_aussi} onChange={(ev) => changer(k, { lit_aussi: ev.target.checked })} />
                      lit aussi ses répliques avec {prenom}
                    </label>
                  )}
                </div>
                <button type="button" className="ins-retirer" aria-label={`Retirer ${p.nom || t.libelle}`}
                  onClick={() => maj({ proches: etat.proches.filter((_, j) => j !== k) })}>×</button>
              </li>
            );
          })}
        </ul>
      )}
      <BarreAction><button type="button" className="btn btn--large" onClick={suivant}>{etat.proches.length ? "Continuer" : "Passer"}</button></BarreAction>
    </div>
  );
}

function Fin({ etat, maj, fiche, titreRef, cree, setCree, recommencer, corriger }: {
  etat: EtatFormulaire; maj: (p: Partial<EtatFormulaire>) => void; fiche: ReturnType<typeof construireFiche>;
  titreRef: React.RefObject<HTMLHeadingElement | null>; cree: boolean; setCree: (b: boolean) => void;
  recommencer: () => void; corriger: (id: string) => void;
}) {
  const [ouvert, setOuvert] = useState<"univers" | "style" | "ton" | null>(null);
  const [accord, setAccord] = useState(false);
  const [rejeu, setRejeu] = useState(false);
  const [copie, setCopie] = useState<string | null>(null);
  const resultatRef = useRef<HTMLHeadingElement>(null);
  const prenom = etat.prenom.trim() || "Le héros";
  const g = fiche.gouts;
  const corrige = (p: EtatFormulaire["corrections"]) => { maj({ corrections: { ...etat.corrections, ...p } }); setOuvert(null); };
  const compagnon = etat.gouts.q5 ? COMPAGNONS[etat.gouts.q5] : undefined;
  const niveau = NIVEAUX.find((n) => n.id === etat.niveau_code);
  const json = JSON.stringify(fiche.requete, null, 2);
  const commande = `python -m fabulettre generate --situation ${fiche.situation_id}`;
  const commandeMock = `${commande} --mock`;
  const pourquoi = (r: string[], corrige?: boolean) =>
    corrige ? "Choisi par vous." : r.length ? `Parce que ${prenom} ${r.join(" et ")}.` : "Proposé par défaut : changez-le si besoin.";

  useEffect(() => { if (cree) resultatRef.current?.focus(); }, [cree]);

  const telecharger = (nom: string, contenu: string) => {
    const url = URL.createObjectURL(new Blob([contenu + "\n"], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = nom; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const copier = async (quoi: string, texte: string) => {
    try { await navigator.clipboard.writeText(texte); setCopie(quoi); window.setTimeout(() => setCopie(null), 1800); } catch { setCopie("erreur"); }
  };

  return (
    <div className="ins-fin">
      <article className="carte-id" aria-labelledby="carte-titre">
        <div className="damier" aria-hidden="true" />
        <div className="carte-id__tete">
          <p className="carte-id__surtitre">Carte d&apos;identité du héros</p>
          <h1 id="carte-titre" className="titre titre--contour carte-id__nom" ref={titreRef} tabIndex={-1}>{prenom}</h1>
          <p className="carte-id__sous">{etat.age ?? 8} ans · {etat.classe ?? "CE2"}{niveau ? ` · ${niveau.libelle.toLowerCase()}` : ""}
            <Modifier onClick={() => corriger("age")} quoi="l'âge et le niveau" /></p>
        </div>
        <div className="carte-id__portrait">
          {/* EMPLACEMENT form-kit : <Illu id={`heros-${fiche.hero_id}`} /> (portrait illustré, ex. heros-timeo), repli : ce portrait SVG. */}
          <span className="carte-id__portrait-slot" data-illu={`heros-${fiche.hero_id}`}>
            <Avatar forme={etat.cheveux_forme} couleur={etat.cheveux_couleur} peau={etat.peau} signes={etat.signes} className="carte-id__avatar" />
          </span>
          <div className="carte-id__traits">
            {(etat.gouts.caractere ?? []).map((c) => <span key={c} className="pastille pastille--jaune">{CARACTERES.find((x) => x.id === c)?.libelle}</span>)}
            {etat.signes.map((s) => <span key={s} className="pastille">{SIGNES.find((x) => x.id === s)?.libelle}</span>)}
          </div>
          <span className="carte-id__liens">
            <Modifier onClick={() => corriger("cheveux")} quoi="l'apparence" libelle="Modifier l'apparence" />
            <Modifier onClick={() => corriger("signes")} quoi="les signes distinctifs" libelle="Les signes" />
            <Modifier onClick={() => corriger("caractere")} quoi="le caractère" libelle="Le caractère" />
          </span>
        </div>

        <dl className="carte-id__deduits">
          <Deduit nom="Univers" visuel={<IlluSlot id={`univers-${fiche.univers}`} className="carte-id__illu" />} valeur={LIBELLE_UNIVERS[fiche.univers]}
            pourquoi={pourquoi(g.raisons.univers, !!etat.corrections.univers)} ouvert={ouvert === "univers"} onOuvrir={() => setOuvert(ouvert === "univers" ? null : "univers")}
            choix={UNIVERS.map((u) => ({ id: u, libelle: LIBELLE_UNIVERS[u] }))} actuel={fiche.univers}
            onChoix={(v) => corrige({ univers: v as Univers })} onQuestion={() => corriger("q1")} />
          <Deduit nom="Dessin" visuel={<VignetteStyle style={fiche.style_graphique} className="carte-id__vignette" />} valeur={LIBELLE_STYLE[fiche.style_graphique]}
            pourquoi={pourquoi(g.raisons.style, !!etat.corrections.style_graphique)} ouvert={ouvert === "style"} onOuvrir={() => setOuvert(ouvert === "style" ? null : "style")}
            choix={STYLES.map((s) => ({ id: s, libelle: LIBELLE_STYLE[s] }))} actuel={fiche.style_graphique}
            onChoix={(v) => corrige({ style_graphique: v as Style })} onQuestion={() => corriger("q7")} />
          <Deduit nom="Ton" valeur={`${LIBELLE_TON[fiche.ton]}${!etat.corrections.ton ? `, un peu de ${LIBELLE_TON[g.ton.secondaire].toLowerCase()}` : ""}`}
            pourquoi={pourquoi(g.raisons.ton, !!etat.corrections.ton)} ouvert={ouvert === "ton"} onOuvrir={() => setOuvert(ouvert === "ton" ? null : "ton")}
            choix={TONS.map((t) => ({ id: t, libelle: LIBELLE_TON[t] }))} actuel={fiche.ton}
            onChoix={(v) => corrige({ ton: v as Ton })} onQuestion={() => corriger("q6")} />
        </dl>

        <div className="carte-id__equipe">
          {compagnon && (
            <div className="carte-id__compagnon">
              <IlluSlot id={`compagnon-${etat.gouts.q5}`} className="carte-id__illu" />
              <span className="carte-id__petit"><label htmlFor="compagnon">Compagnon : {compagnon.espece}</label> <Modifier onClick={() => corriger("q5")} quoi="le compagnon" /></span>
              <input id="compagnon" className="ins-champ ins-champ--ligne" value={etat.compagnon_nom} placeholder={compagnon.nom} maxLength={20}
                onChange={(ev) => maj({ compagnon_nom: ev.target.value.replace(/[0-9@<>]/g, "") })} />
            </div>
          )}
          <p className="carte-id__petit">{etat.proches.length > 0
            ? `Avec ${etat.proches.map((p) => p.nom || TYPES_PROCHES.find((t) => t.id === p.type)?.libelle).join(", ")}.`
            : "Aucun proche dans l'histoire."} <Modifier onClick={() => corriger("proches")} quoi="les proches" /></p>
          <p className="carte-id__petit">Son grand rêve : {etat.gouts.mission ? `${MISSIONS.find((m) => m.id === etat.gouts.mission)?.texte}.` : "non choisi."} <Modifier onClick={() => corriger("mission")} quoi="le grand rêve" /></p>
          <p className="carte-id__petit">À éviter : {etat.a_eviter.length ? etat.a_eviter.join(", ") : "rien de coché"} · intensité {INTENSITES.find((x) => x.id === etat.intensite)?.libelle.toLowerCase()}. <Modifier onClick={() => corriger("eviter")} quoi="les sujets à éviter et l'intensité" /></p>
          <p className="carte-id__note">Le ton, le grand rêve et les sujets à éviter sont relus par une personne de l&apos;équipe avant chaque envoi.</p>
          {fiche.alerte_niveau && <p className="carte-id__alerte">Le niveau de lecture et la classe ne collent pas : la première lettre suivra le niveau le plus simple, et la personne qui la relit le vérifiera.</p>}
        </div>
        <div className="damier" aria-hidden="true" />
      </article>

      {!cree ? (
        <div className="ins-fin__envoi">
          <label className="ins-case ins-case--accord">
            <input type="checkbox" checked={accord} onChange={(ev) => setAccord(ev.target.checked)} />
            <span>Je suis le parent de {prenom} (ou j&apos;exerce l&apos;autorité parentale) et j&apos;accepte que ces réponses, et la photo si j&apos;en ai ajouté une, servent seulement à écrire et dessiner ses lettres.</span>
          </label>
          <div className="ins-fin__actions">
            <button type="button" className="btn btn--large" disabled={!accord} onClick={() => setCree(true)}>Terminer la fiche du héros</button>
            <button type="button" className="lien" onClick={() => corriger("prenom")}>Modifier le prénom</button>
          </div>
        </div>
      ) : (
        <section className="ins-resultat" aria-labelledby="resultat-titre">
          <IlluSlot id="fin-hero" className="ins-resultat__illu" />
          <h2 id="resultat-titre" className="titre ins-resultat__titre" ref={resultatRef} tabIndex={-1}>Votre héros est prêt&nbsp;!</h2>
          <p className="ins-resultat__promesse">Pour recevoir la première lettre de {prenom}, contactez-nous.</p>
          <p>Nous vous répondons pour l&apos;envoi. Chaque lettre est relue par une personne de l&apos;équipe avant de partir.</p>
          <a className="btn btn--large" href={`mailto:bonjour@fabulettre.example?subject=${encodeURIComponent(`Première lettre de ${prenom}`)}`}>Nous contacter</a>

          <section className="ins-rejeu" aria-labelledby="rejeu-titre">
            <p id="rejeu-titre" className="ins-rejeu__titre">Démo</p>
            {!rejeu ? (
              <button type="button" className="btn btn--large btn--jaune" onClick={() => setRejeu(true)}>Voir la première lettre s&apos;écrire</button>
            ) : (
              /* EMPLACEMENT generation-live : <GenerationLive id="timeo-ch1" onFini={...} />
                 (rejoue public/generations/timeo-ch1/iterations.json, aboutit à la lettre). */
              <div className="ins-slot-generation" data-slot="generation-live" data-generation="timeo-ch1">
                <p>La génération de la lettre de Timéo (exemple) se rejoue ici.</p>
                <a className="btn btn--petit btn--clair" href="/backoffice/generation/timeo-ch1">Ouvrir le suivi de génération</a>
              </div>
            )}
          </section>

          <div className="ins-fin__actions">
            <button type="button" className="lien" onClick={recommencer}>Inscrire un autre enfant</button>
          </div>

          <details className="ins-demo">
            <summary>Pour la démo</summary>
            <div className="ins-demo__corps">
              <p>La fiche contient le héros et la demande du chapitre 1, au format du pipeline. Rien n&apos;a quitté ce navigateur.</p>
              <div className="ins-resultat__boutons">
                <button type="button" className="btn btn--petit" onClick={() => telecharger(`${fiche.situation_id}.json`, json)}>Télécharger la fiche</button>
                <button type="button" className="btn btn--petit btn--clair" onClick={() => copier("json", json)}>{copie === "json" ? "Copiée" : "Copier le JSON"}</button>
                <button type="button" className="btn btn--petit btn--clair" onClick={() => telecharger(`${fiche.hero_id}.json`, JSON.stringify(fiche.hero, null, 2))}>Télécharger le héros seul</button>
              </div>
              <ol className="ins-resultat__etapes">
                <li>Enregistrez le fichier dans <code>data/situations/{fiche.situation_id}.json</code>.</li>
                <li>Lancez la génération. Sans clés d&apos;API, ajoutez <code>--mock</code> (textes et images de démonstration)&nbsp;:
                  <div className="ins-commande">
                    <code>{commandeMock}</code>
                    <button type="button" className="btn btn--petit btn--clair" onClick={() => copier("cmd", commandeMock)}>{copie === "cmd" ? "Copiée" : "Copier"}</button>
                  </div>
                  Avec les clés d&apos;API dans <code>.env</code>, la même commande sans <code>--mock</code>&nbsp;:
                  <div className="ins-commande">
                    <code>{commande}</code>
                    <button type="button" className="btn btn--petit btn--clair" onClick={() => copier("reel", commande)}>{copie === "reel" ? "Copiée" : "Copier"}</button>
                  </div>
                </li>
                <li>Suivez-la et relisez-la dans le backoffice&nbsp;: <a className="btn btn--petit btn--clair" href="/backoffice">Ouvrir le backoffice</a></li>
              </ol>
              <details className="ins-json">
                <summary>Voir le JSON ({fiche.situation_id})</summary>
                <pre>{json}</pre>
              </details>
            </div>
          </details>
          <p className="ins-copie" role="status">{copie === "erreur" ? "La copie a échoué : sélectionnez le texte à la main." : ""}</p>
        </section>
      )}
    </div>
  );
}

function Deduit({ nom, visuel, valeur, pourquoi, ouvert, onOuvrir, choix, actuel, onChoix, onQuestion }: {
  nom: string; visuel?: React.ReactNode; valeur: string; pourquoi: string; ouvert: boolean; onOuvrir: () => void;
  choix: Option[]; actuel: string; onChoix: (v: string) => void; onQuestion: () => void;
}) {
  return (
    <div className={`deduit${ouvert ? " deduit--ouvert" : ""}`}>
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
                {c.libelle}
              </button>
            ))}
            <button type="button" className="lien" onClick={onQuestion}>Revoir la question posée à l&apos;enfant</button>
          </span>
        )}
      </dd>
    </div>
  );
}

/* ---------------------------------------------------------------- briques */

function Progression({ i }: { i: number }) {
  return (
    <div className="prog" role="progressbar" aria-label="Progression" aria-valuemin={0} aria-valuemax={NB_QUESTIONS} aria-valuenow={Math.min(i, NB_QUESTIONS)}>
      <div className="prog__piste">
        {ETAPES.slice(1).map((e, k) => (
          <span key={e.id} className={`prog__case prog__case--${e.partie}${k + 1 < i ? " prog__case--fait" : ""}${k + 1 === i ? " prog__case--ici" : ""}`} />
        ))}
      </div>
      <Drapeau className="prog__drapeau" />
      <span className="sr-only">{i > NB_QUESTIONS ? "Terminé" : `Étape ${i} sur ${NB_QUESTIONS}`}</span>
    </div>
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

function Puces({ legende, options, valeur, onChoix }: { legende: string; options: Option[]; valeur: string | null | undefined; onChoix: (v: string) => void }) {
  return (
    <fieldset className="ins-groupe">
      <legend className="ins-label">{legende}</legend>
      <div className="ins-puces" role="radiogroup" aria-label={legende} onKeyDown={(ev) => flechesRadio(ev, options.map((o) => o.id), valeur, onChoix)}>
        {options.map((o, k) => (
          <button key={o.id} type="button" role="radio" aria-checked={valeur === o.id} className="ins-puce" onClick={() => onChoix(o.id)}
            tabIndex={valeur ? (valeur === o.id ? 0 : -1) : k === 0 ? 0 : -1}>{o.libelle}</button>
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
          <button key={o.id} type="button" role="radio" aria-checked={valeur === o.id} className="ins-pastille" onClick={() => onChoix(o.id)}
            tabIndex={valeur ? (valeur === o.id ? 0 : -1) : k === 0 ? 0 : -1}>
            <span className="ins-pastille__rond" style={{ background: o.hex }} />
            <span className="ins-pastille__nom">{o.libelle}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Grandes cartes à toucher. Raccourcis clavier : 1 à 9. */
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
  return (
    <div className={classes} role={multiple ? "group" : "radiogroup"} aria-labelledby={props["aria-labelledby"]}>
      {options.map((o, k) => {
        const actif = multiple ? valeurs.includes(o.id) : valeur === o.id;
        return (
          <button key={o.id} type="button" className="ins-carte" onClick={() => choisir(o.id)}
            {...(multiple ? { "aria-pressed": actif } : { role: "radio", "aria-checked": actif })}>
            {o.illu && <IlluSlot id={o.illu} className="ins-carte__illu" />}
            <span className="ins-carte__texte">
              <span className="ins-carte__libelle">{fr(o.libelle)}</span>
              {o.aide && <span className="ins-carte__aide">{o.aide}</span>}
            </span>
            {k < 9 && <kbd className="ins-touche" aria-hidden="true">{k + 1}</kbd>}
          </button>
        );
      })}
    </div>
  );
}
