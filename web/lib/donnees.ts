/** Lecture des JSON statiques (côté serveur, au build). Les générations viennent de scripts/export_web.py. */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { construireLignes, type GenerationIndex, type Histoire, type LigneHistoire } from "./backoffice";

const RACINE = process.cwd();
const GEN = path.join(RACINE, "public", "generations");
export const ID_VALIDE = /^[a-z0-9][a-z0-9-]{0,63}$/;

function lire<T>(f: string, defaut: T): T {
  try { return JSON.parse(readFileSync(f, "utf-8")) as T; } catch { return defaut; }
}

export function histoires(): Histoire[] {
  return lire<{ histoires: Histoire[] }>(path.join(RACINE, "data", "histoires.json"), { histoires: [] }).histoires;
}
export function generations(): GenerationIndex[] {
  return lire<{ generations: GenerationIndex[] }>(path.join(GEN, "index.json"), { generations: [] }).generations;
}
export function lignes(): LigneHistoire[] {
  return construireLignes(histoires(), generations());
}

export interface Case {
  id: string; scene?: string; cadrage?: string; personnages?: string[]; illustration_id?: string;
  cartouche?: string; onomatopee?: string;
  bulles?: { personnage: string; voix?: string; lecteur?: string | null; type?: string; texte: string }[];
}
export interface Remarque { critere: string; agent_cible: string; probleme: string; correction?: string }
export interface Iteration {
  n: number; score: number; criteres: Record<string, number>; remarques: Remarque[]; agents_relances: string[];
  cout_eur: number; cout_texte_eur?: number; cout_images_eur?: number; images_reutilisees?: number;
  economie_cache_eur?: number; duree_s: number; appels_ia: number; images?: number;
}
export interface Chapitre {
  titre: string; accroche: string;
  planches?: { page: number; gabarit?: string; cases: Case[] }[];
  blocs?: { voix: string; personnage?: string; texte: string }[];
  illustrations?: { id: string; scene?: string }[];
  options_suite?: string[];
  enigme?: { type?: string; consigne?: string; contenu?: string; solution?: string };
  evaluation?: { score: number; criteres: Record<string, number>; eliminatoire?: boolean; remarques: Remarque[] };
  generation?: { iterations: Iteration[]; iteration_retenue?: number; statut?: string; cout_eur?: number; duree_s?: number; appels_ia?: number };
}
export interface Appel { agent: string; modele?: string; type?: string; duree_s?: number; cout_eur?: number; images?: number }
export interface DetailGeneration {
  index: GenerationIndex;
  chapitre: Chapitre;
  appels: Appel[];
  reglages: { score_min: number; iterations_max: number };
  etat: Record<string, unknown> | null;
  /** hero.json exporté avec la génération ; `preferences` peut être absent ou null (héros du brief). */
  hero: HeroExporte | null;
}

export interface Preferences {
  ton?: { principal?: string; secondaire?: string; niveau_frisson?: number } | null;
  interets?: string[] | null;
  mission?: string | null;
  compagnon?: { espece?: string; nom?: string } | null;
  a_eviter?: string[] | null;
  intensite?: string | null;
  alerte_niveau?: boolean | null;
  niveau_lecture_code?: string | null;
}
export interface HeroExporte {
  prenom?: string; age?: number; classe?: string; niveau?: string; niveau_description?: string;
  proches?: { nom: string; role?: string; caractere?: string }[];
  preferences?: Preferences | null;
}

export function detail(id: string): DetailGeneration | null {
  if (!ID_VALIDE.test(id)) return null;
  const index = generations().find((g) => g.id === id);
  const dossier = path.join(GEN, id);
  if (!index || !existsSync(path.join(dossier, "chapter.json"))) return null;
  const it = lire<{ appels?: Appel[]; reglages?: { score_min: number; iterations_max: number } }>(path.join(dossier, "iterations.json"), {});
  return {
    index,
    chapitre: lire<Chapitre>(path.join(dossier, "chapter.json"), { titre: "", accroche: "" }),
    appels: it.appels ?? [],
    reglages: it.reglages ?? { score_min: 80, iterations_max: 3 },
    etat: lire<Record<string, unknown> | null>(path.join(dossier, "etat.json"), null),
    hero: lire<HeroExporte | null>(path.join(dossier, "hero.json"), null),
  };
}
