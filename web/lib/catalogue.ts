/** Choix proposés par le formulaire d'inscription (données pures, partagées par l'UI et la fiche). */

export type Classe = "CP" | "CE1" | "CE2" | "CM1" | "CM2";
export type NiveauCode = "N1" | "N2" | "N3" | "N4";

export interface Option {
  id: string;
  libelle: string;
  emoji?: string;
  aide?: string;
}

export const CLASSES: Classe[] = ["CP", "CE1", "CE2", "CM1", "CM2"];
export const AGES = [6, 7, 8, 9, 10, 11, 12];
export const CLASSE_PAR_AGE: Record<number, Classe> = { 6: "CP", 7: "CE1", 8: "CE2", 9: "CM1", 10: "CM2", 11: "CM2", 12: "CM2" };

/** Les 4 profils de lecture du dossier jury (QCM q2). */
export const NIVEAUX: (Option & { id: NiveauCode; description: string })[] = [
  { id: "N1", emoji: "🐢", libelle: "Déchiffre syllabe par syllabe", description: "Déchiffre des mots simples, syllabe par syllabe" },
  { id: "N2", emoji: "🚲", libelle: "Lit des phrases courtes, se fatigue vite", description: "Lit des phrases courtes seul, bute sur les mots longs, se fatigue après quelques lignes" },
  { id: "N3", emoji: "🛴", libelle: "Lit un petit paragraphe, évite les livres sans images", description: "Lit un petit paragraphe seul, évite les livres sans images" },
  { id: "N4", emoji: "🚀", libelle: "Lit bien, refuse dès que c'est long", description: "Lit couramment, mais refuse dès que le texte est long" },
];
/** Niveau de lecture → classe la plus haute qu'il peut suivre (règle : en cas de doute, le plus bas). */
export const CLASSE_MAX_PAR_NIVEAU: Record<NiveauCode, Classe> = { N1: "CE1", N2: "CE2", N3: "CM1", N4: "CM2" };
/** Niveau habituel pour une classe : sert de choix suggéré. */
export const NIVEAU_SUGGERE: Record<Classe, NiveauCode> = { CP: "N1", CE1: "N2", CE2: "N2", CM1: "N3", CM2: "N4" };

export const CHEVEUX_FORMES: Option[] = [
  { id: "courts", libelle: "courts" },
  { id: "longs", libelle: "longs" },
  { id: "boucles", libelle: "bouclés" },
  { id: "frises", libelle: "frisés" },
  { id: "raides", libelle: "raides" },
  { id: "en_epis", libelle: "en épis" },
  { id: "tresses", libelle: "en tresses" },
  { id: "rases", libelle: "rasés" },
];
export const CHEVEUX_COULEURS: (Option & { hex: string })[] = [
  { id: "noirs", libelle: "noirs", hex: "#1c1a1a" },
  { id: "bruns", libelle: "bruns", hex: "#5a3a22" },
  { id: "chatains", libelle: "châtains", hex: "#8a5a32" },
  { id: "blonds", libelle: "blonds", hex: "#e8c25a" },
  { id: "roux", libelle: "roux", hex: "#d4602a" },
];
export const PEAUX: (Option & { hex: string })[] = [
  { id: "tres_claire", libelle: "très claire", hex: "#f8dcc6" },
  { id: "claire", libelle: "claire", hex: "#eec19c" },
  { id: "mate", libelle: "mate", hex: "#c68e5e" },
  { id: "foncee", libelle: "foncée", hex: "#8d5a3b" },
  { id: "tres_foncee", libelle: "très foncée", hex: "#5b3a29" },
];
export const SIGNES: Option[] = [
  { id: "lunettes", emoji: "👓", libelle: "lunettes rondes" },
  { id: "taches", emoji: "✨", libelle: "taches de rousseur" },
  { id: "dent", emoji: "😁", libelle: "une dent en moins" },
  { id: "appareil", emoji: "🦷", libelle: "appareil dentaire" },
  { id: "pansement", emoji: "🩹", libelle: "pansement sur le nez" },
  { id: "capuche", emoji: "🧥", libelle: "sweat à capuche" },
  { id: "casquette", emoji: "🧢", libelle: "casquette" },
  { id: "bonnet", emoji: "🧶", libelle: "bonnet" },
  { id: "bandeau", emoji: "🎀", libelle: "bandeau sur le front" },
  { id: "sac", emoji: "🎒", libelle: "sac à dos trop grand" },
];

export const CARACTERES: Option[] = [
  { id: "courageux", emoji: "🦁", libelle: "Courageux" },
  { id: "curieux", emoji: "🔍", libelle: "Curieux" },
  { id: "drole", emoji: "🤪", libelle: "Drôle" },
  { id: "prudent", emoji: "🛡️", libelle: "Prudent" },
  { id: "malin", emoji: "🦊", libelle: "Malin" },
  { id: "gentil", emoji: "💛", libelle: "Gentil" },
  { id: "reveur", emoji: "☁️", libelle: "Rêveur" },
  { id: "rapide", emoji: "⚡", libelle: "Rapide" },
];
export const LIBELLE_CARACTERE: Record<string, string> = {
  courageux: "courageux", curieux: "curieux", drole: "drôle", prudent: "prudent",
  malin: "malin", gentil: "gentil", reveur: "rêveur", rapide: "rapide",
};

export const MISSIONS: (Option & { texte: string })[] = [
  { id: "tresor", emoji: "💎", libelle: "Trouver un trésor", texte: "trouver un trésor" },
  { id: "animal", emoji: "🐾", libelle: "Sauver un animal", texte: "sauver un animal" },
  { id: "mystere", emoji: "🕵️", libelle: "Résoudre un mystère", texte: "résoudre un mystère" },
  { id: "chevalier", emoji: "🏰", libelle: "Devenir chevalier", texte: "devenir chevalier" },
  { id: "astronaute", emoji: "👩‍🚀", libelle: "Devenir astronaute", texte: "devenir astronaute" },
  { id: "ami", emoji: "🤝", libelle: "Aider un ami", texte: "aider un ami" },
  { id: "explorer", emoji: "🗺️", libelle: "Explorer un endroit inconnu", texte: "explorer un endroit inconnu" },
];

export const PASSIONS: Option[] = [
  { id: "le foot", emoji: "⚽", libelle: "le foot" },
  { id: "les dinosaures", emoji: "🦖", libelle: "les dinosaures" },
  { id: "les blagues", emoji: "😂", libelle: "les blagues" },
  { id: "les énigmes", emoji: "🧩", libelle: "les énigmes" },
  { id: "les volcans", emoji: "🌋", libelle: "les volcans" },
  { id: "la danse", emoji: "💃", libelle: "la danse" },
  { id: "les crêpes", emoji: "🥞", libelle: "les crêpes" },
  { id: "les cartes à collectionner", emoji: "🃏", libelle: "les cartes à collectionner" },
  { id: "les jeux de construction", emoji: "🧱", libelle: "les jeux de construction" },
];

/** Compagnon (QCM q8 fusionné avec gouts q5) : espèce et nom proposé par défaut. */
export const COMPAGNONS: Record<string, { espece: string; nom: string; caractere: string; reel: boolean }> = {
  mini_dragon: { espece: "mini-dragon", nom: "Étincelle", caractere: "éternue des étincelles quand il est content", reel: false },
  robot_chien: { espece: "chien-robot", nom: "Bip", caractere: "fait bip quand il flaire une piste", reel: false },
  renard: { espece: "renard", nom: "Ombre", caractere: "mystérieux, apparaît quand on ne l'attend pas", reel: false },
  perroquet: { espece: "perroquet", nom: "Coco", caractere: "parle beaucoup trop, répète les secrets", reel: false },
  chat: { espece: "chat", nom: "Caramel", caractere: "flaire les pièges, adore les câlins", reel: true },
};
export const EMOJI_COMPAGNON: Record<string, string> = {
  mini_dragon: "🐉", robot_chien: "🤖", renard: "🦊", perroquet: "🦜", chat: "🐱", personne: "🦸",
};

/** Proches (QCM q9) : un tap ajoute la personne avec un nom par défaut, modifiable. */
export const TYPES_PROCHES: (Option & { role: string; enfant: boolean })[] = [
  { id: "maman", emoji: "👩", libelle: "Maman", role: "maman", enfant: false },
  { id: "papa", emoji: "👨", libelle: "Papa", role: "papa", enfant: false },
  { id: "mamie", emoji: "👵", libelle: "Mamie", role: "grand-mère", enfant: false },
  { id: "papi", emoji: "👴", libelle: "Papi", role: "grand-père", enfant: false },
  { id: "soeur", emoji: "👧", libelle: "Sa sœur", role: "sœur", enfant: true },
  { id: "frere", emoji: "👦", libelle: "Son frère", role: "frère", enfant: true },
  { id: "copain", emoji: "🧒", libelle: "Un copain ou une copine", role: "copain ou copine", enfant: true },
  { id: "maitre", emoji: "🧑‍🏫", libelle: "Sa maîtresse ou son maître", role: "maîtresse ou maître", enfant: false },
];
export const PLACES: Option[] = [
  { id: "aide", libelle: "aide le héros" },
  { id: "rigolo", libelle: "personnage rigolo" },
  { id: "surprise", libelle: "apparition surprise" },
];

/** QCM q12, rabat parent : jamais montré comme une question à l'enfant. */
export const SUJETS_A_EVITER: Option[] = [
  { id: "séparation des parents", libelle: "Séparation" },
  { id: "deuil", libelle: "Deuil" },
  { id: "animal qui meurt", libelle: "Animal qui meurt" },
  { id: "maladie", libelle: "Maladie" },
  { id: "déménagement", libelle: "Déménagement" },
  { id: "moqueries", libelle: "Moqueries" },
  { id: "le noir", libelle: "Le noir" },
  { id: "araignées", libelle: "Araignées" },
  { id: "monstres effrayants", libelle: "Monstres effrayants" },
  { id: "fins tristes", libelle: "Fins tristes" },
];
export const INTENSITES: Option[] = [
  { id: "douce", emoji: "🌙", libelle: "Douce", aide: "Pas de méchant inquiétant" },
  { id: "aventure", emoji: "⛰️", libelle: "Aventure", aide: "Du suspense, jamais de peur" },
  { id: "frissons", emoji: "⚡", libelle: "Frissons légers", aide: "Un vrai suspense, sans violence" },
];

/** Pictos des choix de data/gouts.json (les libellés viennent du fichier). */
export const EMOJI_GOUTS: Record<string, string> = {
  "q1:dragons": "🐉", "q1:fusees": "🚀", "q1:aucun": "🏡",
  "q2:chateau": "🏰", "q2:lune": "🌙", "q2:toits": "🏯", "q2:jungle": "🌴", "q2:cabane": "🛖",
  "q4:epee": "🗡️", "q4:casque": "👨‍🚀", "q4:bandeau": "🥷", "q4:boussole": "🧭", "q4:doudou": "🧸",
  "q5:mini_dragon": "🐉", "q5:robot_chien": "🤖", "q5:renard": "🦊", "q5:perroquet": "🦜", "q5:chat": "🐱",
  "q6:rigolo": "🤭", "q6:frisson": "😱", "q6:enquete": "🔦", "q6:non_merci": "🙅",
};
export const EMOJI_UNIVERS: Record<string, string> = {
  medieval: "🏰", espace: "🚀", ninja: "🥷", aventure: "🧭", vie_quotidienne: "🏡",
};
export const EMOJI_TON: Record<string, string> = { humour: "😂", mystere: "🔍", frisson: "⚡", tendresse: "💛" };
