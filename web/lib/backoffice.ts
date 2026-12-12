/** Modèle du backoffice : statuts, « ce qu'elle attend, de qui », agrégats de coûts. Pur, sans fs. */

export type Statut = "a_generer" | "a_relire" | "a_envoyer" | "attente_choix" | "a_relancer" | "en_pause" | "terminee";
export type Qui = "agents" | "gestionnaire" | "famille" | "rien";

export interface Histoire {
  id: string;
  prenom: string;
  univers: string;
  chapitre: number;
  chapitres_total: number;
  statut: Statut;
  derniere_lettre: string | null;
  relances: number;
  histoires_terminees: number;
  style_graphique?: string;
  age?: number;
  classe?: string;
}

export interface GenerationIndex {
  id: string;
  hero_id: string;
  prenom: string;
  univers: string;
  style_graphique: string;
  chapitre: number;
  chapitres_total: number;
  choix: string | null;
  avis: string | null;
  titre: string;
  statut: string; // pret_a_relire | a_arbitrer | en_cours
  score: number | null;
  iterations: number;
  cout_eur: number;
  cout_texte_eur: number;
  cout_images_eur: number;
  economie_cache_eur: number;
  images_reutilisees: number;
  duree_s: number;
  appels_ia: number;
  mock: boolean;
  planche_heros: string | null;
  exporte_le: string;
}

export interface LigneHistoire extends Histoire {
  generations: GenerationIndex[];
  /** Ajoutée depuis une génération, absente du brief (ex. un héros inscrit par le formulaire). */
  nouvelle: boolean;
}

export const STATUTS: Record<Statut, { libelle: string; qui: Qui; attente: (h: { chapitre: number }) => string }> = {
  a_generer: { libelle: "Lettre à générer", qui: "agents", attente: (h) => `Écrire et dessiner le chapitre ${h.chapitre}` },
  a_relire: { libelle: "Lettre à relire", qui: "gestionnaire", attente: (h) => `Relire le chapitre ${h.chapitre} et le valider` },
  a_envoyer: { libelle: "Lettre à envoyer", qui: "gestionnaire", attente: (h) => `Imprimer et poster la lettre ${h.chapitre}` },
  attente_choix: { libelle: "En attente du choix", qui: "famille", attente: () => "Renvoyer le choix de la suite et l'avis" },
  a_relancer: { libelle: "À relancer", qui: "famille", attente: () => "Répondre : le délai est dépassé, une relance part" },
  en_pause: { libelle: "En pause", qui: "famille", attente: () => "Revenir : plusieurs relances sans réponse" },
  terminee: { libelle: "Terminée", qui: "rien", attente: () => "Rien : la saison est finie" },
};
export const ORDRE_STATUTS: Statut[] = ["a_generer", "a_relire", "a_envoyer", "attente_choix", "a_relancer", "en_pause", "terminee"];
export const LIBELLE_QUI: Record<Qui, string> = { agents: "Les agents", gestionnaire: "Le gestionnaire", famille: "La famille", rien: "Personne" };

export const LIBELLE_UNIVERS_BO: Record<string, string> = {
  medieval: "Médiéval", espace: "Espace", ninja: "Ninja", aventure: "Aventure", vie_quotidienne: "Vie quotidienne",
};
export const LIBELLE_STYLE_BO: Record<string, string> = { bd_europeenne: "BD européenne", comic_us: "Comic US", manga: "Manga" };
export const LIBELLE_AGENT: Record<string, string> = {
  scenariste: "Scénariste", redacteur: "Rédacteur", adaptateur: "Adaptateur de niveau", dessinateur: "Dessinateur",
  relecteur: "Relecteur", gardien: "Gardien du héros", gardien_heros: "Gardien du héros", archiviste: "Archiviste",
  fiche_heros: "Planche du héros",
};
export const LIBELLE_CRITERE: Record<string, [string, number]> = {
  envie_de_lire: ["Envie de lire", 25], respect_du_choix: ["Respect du choix", 15], continuite: ["Continuité", 15],
  niveau_lecture: ["Niveau de lecture", 15], adequation_age: ["Adapté à l'âge", 10], ressemblance_heros: ["Ressemblance du héros", 10],
  style_graphique: ["Style graphique", 10],
};

/** Rattache les générations exportées aux histoires du brief ; ajoute les héros inconnus. */
export function construireLignes(histoires: Histoire[], generations: GenerationIndex[]): LigneHistoire[] {
  const lignes: LigneHistoire[] = histoires.map((h) => {
    const gens = generations.filter((g) => g.hero_id === h.id && g.chapitre === h.chapitre);
    return { ...h, generations: gens, statut: statutAvecGenerations(h.statut, gens), nouvelle: false };
  });
  const connus = new Set(histoires.map((h) => h.id));
  const nouveaux = new Map<string, GenerationIndex[]>();
  for (const g of generations) {
    if (connus.has(g.hero_id)) continue;
    nouveaux.set(g.hero_id, [...(nouveaux.get(g.hero_id) ?? []), g]);
  }
  for (const [id, gens] of nouveaux) {
    const g = gens[0];
    lignes.push({
      id, prenom: g.prenom, univers: g.univers, style_graphique: g.style_graphique, chapitre: g.chapitre,
      chapitres_total: g.chapitres_total, statut: statutAvecGenerations("a_generer", gens), derniere_lettre: null,
      relances: 0, histoires_terminees: 0, generations: gens, nouvelle: true,
    });
  }
  return lignes;
}

/** Une génération terminée fait passer une « lettre à générer » en « lettre à relire ». */
export function statutAvecGenerations(statut: Statut, gens: GenerationIndex[]): Statut {
  if (statut !== "a_generer") return statut;
  return gens.some((g) => g.statut === "pret_a_relire" || g.statut === "a_arbitrer") ? "a_relire" : statut;
}

export function euros(x: number | null | undefined, decimales = 2): string {
  if (x == null) return "–";
  return x.toLocaleString("fr-FR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales }) + " €";
}
export function duree(s: number | null | undefined): string {
  if (s == null) return "–";
  if (s < 60) return `${s.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} s`;
  return `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`;
}
export function dateCourte(iso: string | null): string {
  if (!iso) return "aucune";
  return new Date(iso + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
}

export interface CumulHistoire {
  id: string; prenom: string; chapitres: number; iterations: number; appels: number; duree_s: number;
  cout_eur: number; cout_texte_eur: number; cout_images_eur: number; economie_cache_eur: number;
}
export function cumulParHistoire(lignes: LigneHistoire[]): CumulHistoire[] {
  return lignes.filter((l) => l.generations.length).map((l) => {
    const s = (f: (g: GenerationIndex) => number) => l.generations.reduce((a, g) => a + f(g), 0);
    return {
      id: l.id, prenom: l.prenom, chapitres: l.generations.length, iterations: s((g) => g.iterations), appels: s((g) => g.appels_ia),
      duree_s: s((g) => g.duree_s), cout_eur: s((g) => g.cout_eur), cout_texte_eur: s((g) => g.cout_texte_eur),
      cout_images_eur: s((g) => g.cout_images_eur), economie_cache_eur: s((g) => g.economie_cache_eur),
    };
  });
}
