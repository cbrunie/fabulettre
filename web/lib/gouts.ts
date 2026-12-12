/**
 * Déduction des goûts : univers, style graphique et ton (fonction pure, sans dépendance).
 *
 * Source des règles : data/gouts.json (head-of-story), copié dans web/data/gouts.json par
 * scripts/export_web.py. Les questions du QCM du dossier jury que le parcours ajoute (caractère en
 * 2 traits, grand rêve) donnent aussi des points, avec les tables CARACTERE_POINTS et
 * MISSION_POINTS ci-dessous (arbitrage noté dans team/memory/decisions.md).
 */

export type Univers = "medieval" | "espace" | "ninja" | "aventure" | "vie_quotidienne";
export type Style = "bd_europeenne" | "comic_us" | "manga";
export type Ton = "humour" | "frisson" | "mystere" | "tendresse";
export type Intensite = "douce" | "aventure" | "frissons";

export interface ChoixGouts {
  id: string;
  libelle: string;
  points: Record<string, number>;
  frisson?: number;
}
export interface QuestionGouts {
  id: string;
  pour: string;
  question: string;
  type?: string;
  aide?: string;
  choix?: ChoixGouts[];
}
export interface GoutsData {
  axes: { univers: string[]; style: string[]; ton: string[] };
  questions: QuestionGouts[];
  regles: { style: { defaut_par_univers: Record<string, string> } };
}

/** Réponses de la partie « goûts ». Les clés qN reprennent les ids de data/gouts.json. */
export interface ReponsesGouts {
  q1?: string;
  q2?: string;
  q4?: string;
  q5?: string;
  q6?: string;
  q7?: string;
  caractere?: string[];
  mission?: string;
  passions?: string[];
  passion_libre?: string;
}

export interface ContexteGouts {
  prenom?: string;
  classe?: string;
  intensite?: Intensite;
}

export interface ResultatGouts {
  univers: Univers;
  style_graphique: Style;
  ton: { principal: Ton; secondaire: Ton; niveau_frisson: 0 | 1 | 2 };
  interets: string[];
  scores: { univers: Record<string, number>; style: Record<string, number>; ton: Record<string, number> };
  /** Phrases courtes « parce que… », par axe, sans le prénom (ex. « adore les dragons »). */
  raisons: { univers: string[]; style: string[]; ton: string[] };
  explication_parent: string;
}

export const UNIVERS: Univers[] = ["medieval", "espace", "ninja", "aventure", "vie_quotidienne"];
export const STYLES: Style[] = ["bd_europeenne", "comic_us", "manga"];
export const TONS: Ton[] = ["humour", "mystere", "frisson", "tendresse"];

export const LIBELLE_UNIVERS: Record<Univers, string> = {
  medieval: "Médiéval",
  espace: "Espace",
  ninja: "Ninjas",
  aventure: "Aventure",
  vie_quotidienne: "Vie quotidienne",
};
export const LIBELLE_STYLE: Record<Style, string> = {
  bd_europeenne: "BD européenne",
  comic_us: "Comic US",
  manga: "Manga",
};
export const LIBELLE_TON: Record<Ton, string> = {
  humour: "Humour",
  frisson: "Frisson",
  mystere: "Mystère",
  tendresse: "Tendresse",
};

/** QCM jury q5 (« Ton héros est… », 2 traits) : remplace q3 de gouts.json, mêmes points pour les 4 traits communs. */
export const CARACTERE_POINTS: Record<string, Record<string, number>> = {
  drole: { "ton.humour": 3 },
  courageux: { "ton.frisson": 2, "univers.aventure": 1 },
  malin: { "ton.mystere": 3 },
  gentil: { "ton.tendresse": 3 },
  curieux: { "ton.mystere": 1, "univers.aventure": 1 },
  prudent: { "ton.tendresse": 1, "ton.mystere": 1 },
  reveur: { "univers.espace": 1, "ton.tendresse": 1 },
  rapide: { "univers.ninja": 1, "style.manga": 1 },
};

/** QCM jury q10 (« le grand rêve de ton héros ») : remplace q8 et q9 de gouts.json. */
export const MISSION_POINTS: Record<string, Record<string, number>> = {
  tresor: { "univers.aventure": 2 },
  animal: { "ton.tendresse": 2 },
  mystere: { "ton.mystere": 2 },
  chevalier: { "univers.medieval": 2 },
  astronaute: { "univers.espace": 2 },
  ami: { "ton.tendresse": 1, "univers.vie_quotidienne": 1 },
  explorer: { "univers.aventure": 2 },
};

/** Le « pourquoi » montré au parent, une phrase par réponse (sujet : le prénom de l'enfant). */
export const RAISONS: Record<string, string> = {
  "q1:dragons": "adore les dragons",
  "q1:fusees": "préfère les fusées",
  "q1:aucun": "aime ses copains et sa maison",
  "q2:chateau": "veut un château fort pour cachette",
  "q2:lune": "rêve d'une base sur la Lune",
  "q2:toits": "se cache sur les toits d'un temple, la nuit",
  "q2:jungle": "veut une cabane au fond de la jungle",
  "q2:cabane": "aime la cabane du jardin",
  "q4:epee": "part avec une épée en bois et une cape",
  "q4:casque": "emporte un casque d'astronaute",
  "q4:bandeau": "emporte un bandeau pour marcher sans bruit",
  "q4:boussole": "emporte une boussole et une loupe",
  "q4:doudou": "n'oublie ni son doudou ni son goûter",
  "q5:mini_dragon": "veut un mini-dragon qui éternue des étincelles",
  "q5:robot_chien": "veut un chien-robot",
  "q5:renard": "veut un renard mystérieux",
  "q5:perroquet": "veut un perroquet bavard",
  "q5:chat": "emmène son chat dans l'aventure",
  "q6:rigolo": "fait des chatouilles aux monstres",
  "q6:frisson": "aime frissonner un peu",
  "q6:enquete": "mène l'enquête sur le monstre du lit",
  "q6:non_merci": "préfère les histoires sans monstre",
  "q7:grands_yeux": "aime les héros aux grands yeux qui courent vite",
  "q7:boum": "aime les couleurs qui claquent et les gros BOUM",
  "q7:details": "aime chercher les détails dans les grands décors",
  "caractere:drole": "veut un héros drôle",
  "caractere:courageux": "veut un héros courageux",
  "caractere:malin": "veut un héros malin",
  "caractere:gentil": "veut un héros gentil",
  "caractere:curieux": "veut un héros curieux",
  "caractere:prudent": "veut un héros prudent",
  "caractere:reveur": "veut un héros rêveur",
  "caractere:rapide": "veut un héros rapide",
  "mission:tresor": "rêve de trouver un trésor",
  "mission:animal": "rêve de sauver un animal",
  "mission:mystere": "rêve de résoudre un mystère",
  "mission:chevalier": "rêve de devenir chevalier",
  "mission:astronaute": "rêve de devenir astronaute",
  "mission:ami": "rêve d'aider un ami",
  "mission:explorer": "rêve d'explorer un endroit inconnu",
};

const HISTOIRE_UNIVERS: Record<Univers, string> = {
  medieval: "une aventure de chevaliers",
  espace: "une aventure dans l'espace",
  ninja: "une aventure de ninjas",
  aventure: "une grande expédition",
  vie_quotidienne: "une aventure près de chez soi",
};
const HISTOIRE_TON: Record<Ton, string> = {
  humour: "drôle",
  mystere: "pleine de mystère",
  frisson: "à petits frissons",
  tendresse: "tendre",
};

const PLAFOND_INTENSITE: Record<Intensite, 0 | 1 | 2> = { douce: 0, aventure: 1, frissons: 2 };

interface Contribution {
  cle: string; // "univers.ninja"
  points: number;
  raison: string;
  ordre: number;
}

function zeros(cles: readonly string[]): Record<string, number> {
  return Object.fromEntries(cles.map((c) => [c, 0]));
}

/** Prend la valeur qui a le plus de points ; égalité : l'ordre de préférence donné. */
function meilleur<T extends string>(scores: Record<string, number>, preference: readonly T[]): T {
  let best = preference[0];
  for (const v of preference) if ((scores[v] ?? 0) > (scores[best] ?? 0)) best = v;
  return best;
}

/** Nettoie le texte libre : pas de chiffres, d'adresse, de lien ; 3 intérêts au plus. */
export function nettoyerInterets(passions: string[] = [], libre = ""): string[] {
  const morceaux = libre
    .split(/[,;\n]|\set\s/i)
    .map((s) =>
      s
        .replace(/\S+@\S+/g, "")
        .replace(/https?:\/\/\S+/g, "")
        .replace(/[0-9]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 40),
    )
    .filter((s) => s.length >= 2);
  const tous = [...passions, ...morceaux];
  const vus = new Set<string>();
  return tous.filter((s) => {
    const k = s.toLowerCase();
    if (vus.has(k)) return false;
    vus.add(k);
    return true;
  }).slice(0, 3);
}

function joindre(phrases: string[]): string {
  if (phrases.length <= 1) return phrases[0] ?? "";
  return phrases.slice(0, -1).join(", ") + " et " + phrases[phrases.length - 1];
}

/**
 * Calcule univers, style et ton à partir des réponses, selon les règles de data/gouts.json.
 * Pure : mêmes entrées, même sortie ; ne lit ni fichier ni réseau.
 */
export function deduireGouts(reponses: ReponsesGouts, gouts: GoutsData, contexte: ContexteGouts = {}): ResultatGouts {
  const contributions: Contribution[] = [];
  let ordre = 0;
  const ajouter = (points: Record<string, number>, raisonCle: string, facteurStyle = 1) => {
    for (const [cle, p] of Object.entries(points)) {
      const pts = cle.startsWith("style.") ? p * facteurStyle : p;
      contributions.push({ cle, points: pts, raison: RAISONS[raisonCle] ?? "", ordre: ordre++ });
    }
  };

  const choixDe = (qid: string, cid?: string) =>
    cid ? gouts.questions.find((q) => q.id === qid)?.choix?.find((c) => c.id === cid) : undefined;

  for (const qid of ["q1", "q2", "q4", "q5", "q6", "q7"] as const) {
    const c = choixDe(qid, reponses[qid]);
    // Règle gouts.json : « q7 compte triple » pour le style.
    if (c) ajouter(c.points, `${qid}:${c.id}`, qid === "q7" ? 3 : 1);
  }
  for (const trait of reponses.caractere ?? []) {
    const pts = CARACTERE_POINTS[trait];
    if (pts) ajouter(pts, `caractere:${trait}`);
  }
  if (reponses.mission && MISSION_POINTS[reponses.mission]) {
    ajouter(MISSION_POINTS[reponses.mission], `mission:${reponses.mission}`);
  }

  const scores = {
    univers: zeros(gouts.axes.univers),
    style: zeros(gouts.axes.style),
    ton: zeros(gouts.axes.ton),
  };
  for (const c of contributions) {
    const [axe, valeur] = c.cle.split(".") as ["univers" | "style" | "ton", string];
    if (scores[axe] && valeur in scores[axe]) scores[axe][valeur] += c.points;
  }

  // Univers : le plus de points ; égalité, celui de q1, puis celui de q2, puis l'ordre des axes.
  const universDe = (qid: string) => {
    const c = choixDe(qid, reponses[qid as keyof ReponsesGouts] as string | undefined);
    const cle = c && Object.keys(c.points).find((k) => k.startsWith("univers."));
    return cle ? (cle.split(".")[1] as Univers) : undefined;
  };
  const prefUnivers = [universDe("q1"), universDe("q2"), ...UNIVERS].filter(
    (u, i, arr): u is Univers => !!u && arr.indexOf(u) === i,
  );
  const univers = meilleur(scores.univers, prefUnivers);

  // Style : le plus de points (q7 triple) ; égalité ou aucun point, style par défaut de l'univers.
  const maxStyle = Math.max(...STYLES.map((s) => scores.style[s] ?? 0));
  const enTete = STYLES.filter((s) => (scores.style[s] ?? 0) === maxStyle);
  const defaut = (gouts.regles.style.defaut_par_univers[univers] ?? "bd_europeenne") as Style;
  const style_graphique: Style = maxStyle > 0 && enTete.length === 1 ? enTete[0] : defaut;

  // Ton : principal et secondaire ; égalité, ordre humour, mystère, frisson, tendresse.
  const principal = meilleur(scores.ton, TONS);
  const secondaire = meilleur(scores.ton, TONS.filter((t) => t !== principal));

  // Frisson : valeur de q6, plafonnée par l'intensité choisie par le parent, et à 1 en CP.
  const q6 = choixDe("q6", reponses.q6);
  let frisson = (q6?.frisson ?? 1) as 0 | 1 | 2;
  if (contexte.intensite) frisson = Math.min(frisson, PLAFOND_INTENSITE[contexte.intensite]) as 0 | 1 | 2;
  if (contexte.classe === "CP") frisson = Math.min(frisson, 1) as 0 | 1 | 2;

  const raisonsPour = (cle: string) => {
    const vues = new Set<string>();
    return contributions
      .filter((c) => c.cle === cle && c.points > 0 && c.raison)
      .sort((a, b) => b.points - a.points || a.ordre - b.ordre)
      .map((c) => c.raison)
      .filter((r) => (vues.has(r) ? false : (vues.add(r), true)))
      .slice(0, 2);
  };
  const raisons = {
    univers: raisonsPour(`univers.${univers}`),
    style: raisonsPour(`style.${style_graphique}`),
    ton: raisonsPour(`ton.${principal}`),
  };

  const sujet = contexte.prenom?.trim() || "Votre enfant";
  const morceaux = [...raisons.univers, ...raisons.ton].filter((r, i, a) => a.indexOf(r) === i).slice(0, 3);
  const explication_parent =
    (morceaux.length ? `${sujet} ${joindre(morceaux)} : ` : "") +
    `nous proposons ${HISTOIRE_UNIVERS[univers]} ${HISTOIRE_TON[principal]}, dessinée en ${LIBELLE_STYLE[style_graphique]}. Vous pouvez tout changer.`;

  return {
    univers,
    style_graphique,
    ton: { principal, secondaire, niveau_frisson: frisson },
    interets: nettoyerInterets(reponses.passions, reponses.passion_libre),
    scores,
    raisons,
    explication_parent,
  };
}
