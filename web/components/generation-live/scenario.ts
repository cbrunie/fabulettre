/**
 * Déroulé de la génération en direct, construit à partir d'une génération enregistrée (iterations.json).
 * Fonction pure, testée (tests/generation.test.ts) : elle traduit les tours de relecture en instants
 * à rejouer, avec des libellés pour les parents (aucun nom d'outil ni détail technique). Licence MIT.
 */

export interface Remarque { critere?: string; agent_cible: string; probleme: string; correction?: string }
export interface IterationGen { n?: number; score: number; remarques: Remarque[]; agents_relances: string[] }
export interface DonneesGen {
  iterations: IterationGen[];
  reglages: { score_min: number; iterations_max?: number };
}

/** Les quatre étapes montrées au parent, dans l'ordre. */
export const ETAPES = [
  { id: "imaginer", libelle: "On imagine l'aventure" },
  { id: "ecrire", libelle: "On écrit les bulles" },
  { id: "dessiner", libelle: "On dessine les cases" },
  { id: "verifier", libelle: "On vérifie que tout est juste" },
] as const;
export type EtapeId = (typeof ETAPES)[number]["id"];
export type EtatEtape = "attente" | "actif" | "fait";

export interface EtatLive {
  tour: number;
  etapes: Record<EtapeId, EtatEtape>;
  /** Nombre de cases dessinées (de gauche à droite). */
  cases: number;
  /** Case en cours de retouche (index à partir de 0), sinon null. */
  retouche: number | null;
  /** Nombre de retouches faites par case (sert de clé pour rejouer l'animation). */
  versions: number[];
  scores: number[];
  /** Ce que la relecture demande, en mots simples. */
  remarque: string | null;
  /** Phrase courte qui dit ce qui se passe (lue par les lecteurs d'écran). */
  annonce: string;
  fini: boolean;
}

export interface Instant { t: number; etat: EtatLive }
export interface Deroule { instants: Instant[]; duree: number; scoreMin: number; final: EtatLive }

/** Qui reprend quoi : les rôles de la génération vers les étapes montrées au parent. */
const ETAPE_DU_ROLE: Record<string, EtapeId> = {
  scenariste: "imaginer", redacteur: "ecrire", adaptateur: "ecrire",
  dessinateur: "dessiner", gardien: "dessiner", gardien_heros: "dessiner", relecteur: "verifier",
};

/** Ce que la relecture demande, reformulé pour un parent. `encore` : le même point revient. */
export function remarqueHumaine(r: Remarque, encore = false): string {
  const c = /\bcase\s+c?(\d+)/i.exec(r.probleme);
  const kase = c ? `La case ${c[1]}` : "Une case";
  switch (r.critere) {
    case "niveau_lecture":
      return encore ? "Encore deux phrases trop longues : on les coupe en deux." : "Des phrases trop longues pour son âge : on les raccourcit.";
    case "style_graphique":
      return `${kase} est trop sombre : on la redessine.`;
    case "ressemblance_heros":
      return `${kase} ne ressemble pas assez au héros : on la redessine.`;
    case "envie_de_lire":
      return "Le début manque d'élan : on le relance.";
    case "respect_du_choix":
    case "continuite":
      return "L'histoire doit mieux suivre le choix de l'enfant : on la reprend.";
    case "adequation_age":
      return "Un passage trop impressionnant : on l'adoucit.";
    default:
      return "Un détail à reprendre : on le corrige.";
  }
}

const vide = (nbCases: number): EtatLive => ({
  tour: 1,
  etapes: { imaginer: "attente", ecrire: "attente", dessiner: "attente", verifier: "attente" },
  cases: 0, retouche: null, versions: Array(nbCases).fill(0), scores: [], remarque: null,
  annonce: "", fini: false,
});

/**
 * Construit le déroulé. Durées en ms, multipliées par `vitesse` (1 = environ 22 s pour 3 tours et 6 cases).
 * Le premier tour fait les quatre étapes ; les suivants ne refont que ce que la relecture a demandé.
 */
export function construireDeroule(d: DonneesGen, nbCases: number, vitesse = 1): Deroule {
  const its = d.iterations;
  const min = d.reglages.score_min;
  const instants: Instant[] = [];
  let e = vide(nbCases);
  let t = 400 * vitesse;
  const pose = (p: Partial<EtatLive>, apres: number) => {
    e = { ...e, ...p, etapes: { ...e.etapes, ...(p.etapes ?? {}) } };
    instants.push({ t: Math.round(t), etat: e });
    t += apres * vitesse;
  };
  const etape = (id: EtapeId, s: EtatEtape) => ({ etapes: { ...e.etapes, [id]: s } });

  its.forEach((it, i) => {
    const premier = i === 0;
    const tour = it.n ?? i + 1;
    const avant = its[i - 1];
    const aRefaire = new Set<EtapeId>(
      premier ? ETAPES.map((x) => x.id) : avant.agents_relances.map((a) => ETAPE_DU_ROLE[a]).filter(Boolean),
    );
    aRefaire.add("verifier");

    if (!premier) {
      pose({
        tour, remarque: e.remarque, retouche: null,
        etapes: Object.fromEntries(ETAPES.map((x) => [x.id, aRefaire.has(x.id) ? "attente" : "fait"])) as EtatLive["etapes"],
        annonce: `${tour === 2 ? "Deuxième" : tour === 3 ? "Troisième" : `${tour}e`} passage : on corrige seulement ce qui a été relevé.`,
      }, 500);
    }

    if (aRefaire.has("imaginer")) {
      pose({ ...etape("imaginer", "actif"), annonce: "On imagine l'aventure." }, 2000);
      pose(etape("imaginer", "fait"), 150);
    }
    if (aRefaire.has("ecrire")) {
      pose({ ...etape("ecrire", "actif"), annonce: premier ? "On écrit les bulles." : "On réécrit les phrases." }, premier ? 2000 : 1300);
      pose(etape("ecrire", "fait"), 150);
    }
    if (aRefaire.has("dessiner")) {
      pose({ ...etape("dessiner", "actif"), annonce: premier ? "On dessine les cases." : "On redessine une case." }, 250);
      if (premier) {
        for (let k = 1; k <= nbCases; k++) pose({ cases: k }, 560);
      } else {
        const cible = avant.remarques
          .map((r) => /\bcase\s+c?(\d+)/i.exec(r.probleme)?.[1])
          .filter(Boolean)
          .map((n) => Number(n) - 1)
          .filter((k) => k >= 0 && k < nbCases);
        for (const k of cible.length ? cible : [0]) {
          pose({ retouche: k, versions: e.versions.map((v, j) => (j === k ? v + 1 : v)) }, 1100);
        }
      }
      pose({ ...etape("dessiner", "fait"), retouche: null }, 150);
    }

    pose({ ...etape("verifier", "actif"), annonce: "On vérifie que tout est juste." }, 1400);
    const passe = it.score >= min;
    const deja = new Set(its.slice(0, i).flatMap((x) => x.remarques.map((r) => r.critere)));
    const remarque = passe ? null : it.remarques[0] ? remarqueHumaine(it.remarques[0], deja.has(it.remarques[0].critere)) : null;
    pose({
      ...etape("verifier", "fait"), scores: [...e.scores, it.score], remarque,
      annonce: passe ? `Qualité ${it.score} sur 100 : la lettre est prête.` : `Qualité ${it.score} sur 100 : pas encore assez bien.`,
    }, i === its.length - 1 ? 600 : 1700);
  });

  pose({ fini: true, remarque: null, annonce: "La lettre est prête à relire." }, 0);
  return { instants, duree: instants[instants.length - 1].t, scoreMin: min, final: e };
}

export const ETAT_INITIAL = vide;
