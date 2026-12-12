/**
 * État du formulaire d'inscription → Hero + ChapterRequest du chapitre 1 (docs/CONTRATS.md).
 * Fonctions pures, testées dans tests/fiche.test.ts.
 */
import {
  CHEVEUX_COULEURS, CHEVEUX_FORMES, CLASSE_MAX_PAR_NIVEAU, CLASSES, COMPAGNONS, LIBELLE_CARACTERE,
  MISSIONS, NIVEAUX, PEAUX, PLACES, SIGNES, TYPES_PROCHES,
  type Classe, type NiveauCode,
} from "./catalogue.ts";
import {
  deduireGouts, type GoutsData, type Intensite, type ReponsesGouts, type ResultatGouts,
  type Style, type Ton, type Univers,
} from "./gouts.ts";

export interface ProcheSaisi {
  type: string; // id de TYPES_PROCHES
  nom: string;
  place: "aide" | "rigolo" | "surprise";
  lit_aussi: boolean;
}

export interface EtatFormulaire {
  prenom: string;
  type_prenom: "prenom" | "surnom" | "invente";
  accord: "il" | "elle" | null;
  age: number | null;
  classe: Classe | null;
  niveau_code: NiveauCode | null;
  cheveux_forme: string | null;
  cheveux_couleur: string | null;
  peau: string | null;
  signes: string[];
  gouts: ReponsesGouts;
  compagnon_nom: string;
  proches: ProcheSaisi[];
  a_eviter: string[];
  intensite: Intensite;
  /** Vrai dès que le parent a choisi l'intensité lui-même : q6 ne la préremplit plus. */
  intensite_choisie: boolean;
  corrections: { univers?: Univers; style_graphique?: Style; ton?: Ton };
}

export const ETAT_VIDE: EtatFormulaire = {
  prenom: "",
  type_prenom: "prenom",
  accord: null,
  age: null,
  classe: null,
  niveau_code: null,
  cheveux_forme: null,
  cheveux_couleur: null,
  peau: null,
  signes: [],
  gouts: {},
  compagnon_nom: "",
  proches: [],
  a_eviter: [],
  intensite: "aventure",
  intensite_choisie: false,
  corrections: {},
};

/** Timéo, persona fictif du dossier jury (docs/jury/dossier-jury.md), pour la démo. */
export const EXEMPLE_TIMEO: EtatFormulaire = {
  prenom: "Timéo",
  type_prenom: "prenom",
  accord: "il",
  age: 8,
  classe: "CE2",
  niveau_code: "N2",
  cheveux_forme: "en_epis",
  cheveux_couleur: "bruns",
  peau: "mate",
  signes: ["pansement", "capuche"],
  gouts: {
    q1: "dragons", q2: "toits", q4: "bandeau", q5: "chat", q6: "rigolo", q7: "grands_yeux",
    caractere: ["drole", "courageux"], mission: "mystere",
    passions: ["les blagues", "les énigmes"], passion_libre: "les cartes à collectionner",
  },
  compagnon_nom: "Pistache",
  proches: [
    { type: "mamie", nom: "Mamie Lise", place: "aide", lit_aussi: false },
    { type: "soeur", nom: "Romane", place: "rigolo", lit_aussi: false },
    { type: "papa", nom: "Papa", place: "surprise", lit_aussi: false },
  ],
  a_eviter: ["fins tristes", "monstres effrayants"],
  intensite: "aventure",
  intensite_choisie: true,
  corrections: {},
};

/** Intensité après la réponse à q6 (monstre) : préremplie seulement si le parent ne l'a jamais choisie. */
export function intensiteApresQ6(e: Pick<EtatFormulaire, "intensite" | "intensite_choisie">, q6: string): Intensite {
  if (e.intensite_choisie) return e.intensite;
  return q6 === "non_merci" ? "douce" : q6 === "frisson" ? "frissons" : "aventure";
}

/** Vrai si le formulaire contient au moins une réponse (on demande alors confirmation avant d'effacer). */
export function aDesReponses(e: EtatFormulaire): boolean {
  return !!e.prenom.trim() || e.age != null || e.signes.length > 0 || Object.keys(e.gouts).length > 0
    || e.proches.length > 0 || e.a_eviter.length > 0 || !!e.cheveux_forme || !!e.cheveux_couleur;
}

const lib = <T extends { id: string; libelle: string }>(liste: T[], id: string | null | undefined) =>
  liste.find((o) => o.id === id)?.libelle ?? "";

export function slug(texte: string): string {
  const s = texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || "heros";
}

/** Niveau du contrat : la classe, sauf si la lecture est en dessous (on prend le plus bas). */
export function niveauContrat(classe: Classe, code: NiveauCode | null): { niveau: Classe; alerte: boolean } {
  if (!code) return { niveau: classe, alerte: false };
  const max = CLASSE_MAX_PAR_NIVEAU[code];
  const i = CLASSES.indexOf(classe);
  const j = CLASSES.indexOf(max);
  // CP qui lit couramment (N4) : on garde la classe et on signale au gestionnaire.
  const alerte = j < i || (classe === "CP" && code === "N4");
  return { niveau: j < i ? max : classe, alerte };
}

export function phraseApparence(e: EtatFormulaire): string {
  const morceaux: string[] = [];
  const forme = lib(CHEVEUX_FORMES, e.cheveux_forme);
  const couleur = lib(CHEVEUX_COULEURS, e.cheveux_couleur);
  if (forme || couleur) morceaux.push(`cheveux ${[couleur, forme].filter(Boolean).join(" ")}`);
  const peau = lib(PEAUX, e.peau);
  if (peau) morceaux.push(`peau ${peau}`);
  morceaux.push(...e.signes.map((s) => lib(SIGNES, s)).filter(Boolean));
  const qui = e.accord === "elle" ? "Fille" : e.accord === "il" ? "Garçon" : "Enfant";
  return `${qui} de ${e.age ?? 8} ans` + (morceaux.length ? `, ${morceaux.join(", ")}` : "");
}

export interface Fiche {
  hero_id: string;
  situation_id: string;
  gouts: ResultatGouts;
  univers: Univers;
  style_graphique: Style;
  ton: Ton;
  alerte_niveau: boolean;
  hero: Record<string, unknown>;
  requete: Record<string, unknown>;
}

export function construireFiche(e: EtatFormulaire, goutsData: GoutsData): Fiche {
  const classe: Classe = e.classe ?? "CE2";
  const prenom = e.prenom.trim() || "Héros";
  const gouts = deduireGouts(e.gouts, goutsData, { prenom, classe, intensite: e.intensite });
  const univers = e.corrections.univers ?? gouts.univers;
  const style_graphique = e.corrections.style_graphique ?? gouts.style_graphique;
  const ton = e.corrections.ton ?? gouts.ton.principal;
  const { niveau, alerte } = niveauContrat(classe, e.niveau_code);
  const hero_id = slug(prenom);

  const signes = [
    ...e.signes.map((s) => lib(SIGNES, s)).filter(Boolean),
    e.cheveux_forme || e.cheveux_couleur
      ? `cheveux ${[lib(CHEVEUX_COULEURS, e.cheveux_couleur), lib(CHEVEUX_FORMES, e.cheveux_forme)].filter(Boolean).join(" ")}`
      : "",
  ].filter(Boolean).slice(0, 3);

  const placeTexte = (p: string) => lib(PLACES, p);
  const proches: Record<string, unknown>[] = e.proches.map((p) => {
    const t = TYPES_PROCHES.find((x) => x.id === p.type);
    return {
      nom: p.nom.trim() || t?.libelle || "Un proche",
      role: t?.role ?? "proche",
      caractere: placeTexte(p.place),
    };
  });
  const comp = e.gouts.q5 ? COMPAGNONS[e.gouts.q5] : undefined;
  if (comp) {
    proches.push({
      nom: e.compagnon_nom.trim() || comp.nom,
      role: `${comp.espece}, compagnon du héros`,
      caractere: comp.caractere,
    });
  }

  const traits = (e.gouts.caractere ?? []).map((c) => LIBELLE_CARACTERE[c]).filter(Boolean);
  const caractere = traits.length
    ? traits.map((t, i) => (i === 0 ? t[0].toUpperCase() + t.slice(1) : t)).join(", ")
    : "";

  const hero = {
    id: hero_id,
    prenom,
    age: e.age ?? 8,
    classe,
    niveau,
    niveau_description: NIVEAUX.find((n) => n.id === e.niveau_code)?.description ?? "",
    apparence: phraseApparence(e),
    signes_distinctifs: signes,
    caractere,
    proches,
    univers,
    style_graphique,
    co_lecteurs: e.proches.filter((p) => p.lit_aussi && p.nom.trim()).map((p) => p.nom.trim()),
    // Champs hors contrat v1 (ignorés par le pipeline pour l'instant, voir team/memory/decisions.md).
    preferences: {
      type_prenom: e.type_prenom,
      accord: e.accord,
      niveau_lecture_code: e.niveau_code,
      ton: { principal: ton, secondaire: gouts.ton.secondaire, niveau_frisson: gouts.ton.niveau_frisson },
      interets: gouts.interets,
      mission: MISSIONS.find((m) => m.id === e.gouts.mission)?.texte ?? null,
      compagnon: comp ? { espece: comp.espece, nom: e.compagnon_nom.trim() || comp.nom, est_reel: comp.reel } : null,
      a_eviter: e.a_eviter,
      intensite: e.intensite,
      explication_parent: gouts.explication_parent,
      alerte_niveau: alerte,
      reponses_gouts: e.gouts,
    },
  };

  const requete = {
    hero,
    chapitre_numero: 1,
    chapitres_total: 12,
    memoire: null,
    options_proposees: [],
    choix: null,
    avis: null,
    reglages: { score_min: 80, iterations_max: 3 },
  };

  return { hero_id, situation_id: `${hero_id}-ch1`, gouts, univers, style_graphique, ton, alerte_niveau: alerte, hero, requete };
}
