/**
 * Contenus partagés de la vitrine. Tous les enfants cités sont les personnages fictifs du brief.
 * Prix : docs/jury/dossier-jury.md, section 6 (hypothèse de prix recommandée par growth-cfo).
 * Licence MIT.
 */
import type { NomDessin } from "./Dessins";

export const LIENS = [
  { href: "/comment-ca-marche", libelle: "Comment ça marche" },
  { href: "/exemples", libelle: "Exemples" },
  { href: "/tarifs", libelle: "Tarifs" },
  { href: "/contact", libelle: "Contact" },
];

export const CTA = { href: "/inscription", libelle: "Créer le héros de mon enfant" };

export type Etape = { n: number; titre: string; texte: string; dessin: NomDessin; detail: string; src?: string; alt?: string };

export const ETAPES: Etape[] = [
  {
    n: 1,
    titre: "Vous créez le héros ensemble",
    texte: "Cinq minutes avec votre enfant : son prénom, son allure, ses proches, puis quelques questions-jeux pour trouver son univers.",
    detail:
      "Vous remplissez la fiche du héros : prénom, âge, niveau de lecture, cheveux, un signe distinctif, les proches qui entreront dans l'histoire. Ensuite, votre enfant répond à des questions-jeux (sa cachette rêvée, son compagnon, ce qui le fait rire) qui choisissent l'univers, le style de dessin et le ton.",
    dessin: "crayon",
    src: "/lettres/fiches/00_fiche_leo.webp",
    alt: "La fiche du héros Léo, dessiné de face, de trois quarts et de profil",
  },
  {
    n: 2,
    titre: "La lettre arrive par la poste",
    texte: "Chaque semaine, une enveloppe à son nom : un chapitre illustré en bande dessinée, imprimé sur trois ou quatre pages.",
    detail:
      "Une vraie enveloppe dans la boîte aux lettres, chaque semaine pendant trois mois. Le héros a son visage, ses lunettes ou sa dent en moins, et ses proches deviennent des personnages. Chaque lettre est relue par notre équipe avant de partir.",
    dessin: "boite",
  },
  {
    n: 3,
    titre: "Vous la lisez à deux voix",
    texte: "Vous lisez le récit, il lit les répliques de son héros, écrites en grand dans une police faite pour les jeunes lecteurs.",
    detail:
      "Le récit est pour le parent. Les répliques du héros, courtes et en gros caractères, sont pour l'enfant. Il ne lit pas seul un pavé : il fait parler son personnage. Un message codé l'occupe jusqu'à la lettre suivante.",
    dessin: "livre",
    src: "/lettres/leo-ch4/ill-c2.webp",
    alt: "Léo remonte ses lunettes et demande : C'est sûr, Tom ?",
  },
  {
    n: 4,
    titre: "Il choisit la suite",
    texte: "La lettre finit sur un suspense et deux choix. Il coche le sien, dit si c'était trop dur, et la lettre suivante en tient compte.",
    detail:
      "En bas de la dernière page, votre enfant coche la suite qu'il préfère, ou invente la sienne, et dit si la lettre était trop facile, parfaite ou trop dure. Vous nous transmettez sa réponse avec le code imprimé sur la lettre. La suivante suit son choix et ajuste la longueur, la taille des lettres et la part qu'il lit.",
    dessin: "panneau",
    src: "/lettres/leo-ch4/ill-c10.webp",
    alt: "Fin de lettre : Léo et Tom figés devant une petite porte ronde dont la poignée tourne",
  },
];

export type Univers = { id: string; nom: string; phrase: string; dessin: NomDessin; fond: string; src?: string };

export const UNIVERS: Univers[] = [
  { id: "medieval", nom: "Médiéval", phrase: "Châteaux, trappes secrètes et couronnes perdues.", dessin: "couronne", fond: "var(--jaune)", src: "/lettres/leo-ch4/ill-c4.webp" },
  { id: "espace", nom: "Espace", phrase: "Fusées, planètes inconnues et signaux mystérieux.", dessin: "fusee", fond: "var(--turquoise)" },
  { id: "ninja", nom: "Ninja", phrase: "Rouleaux secrets, toits la nuit et maîtres malicieux.", dessin: "ninja", fond: "#FFB27A" },
  { id: "aventure", nom: "Aventure", phrase: "Cartes au trésor, jungles et cailloux rares.", dessin: "boussole", fond: "var(--creme)" },
  { id: "vie_quotidienne", nom: "Vie quotidienne", phrase: "L'école, le quartier, et un mystère dans l'escalier.", dessin: "maison", fond: "var(--blanc)" },
  { id: "aucun", nom: "Un autre", phrase: "Dragons, dinosaures ou volcans : on part de ses idées.", dessin: "question", fond: "var(--jaune)" },
];

export type Heros = {
  id: string;
  prenom: string;
  age: string;
  univers: string;
  style: string;
  resume: string;
  lettre: string;
  image?: string;
  /** Portrait dessiné de repli (components/Pictos.tsx, Avatar), d'après la fiche du brief. */
  avatar?: { forme: string; couleur: string; peau: string; signes: string[] };
};

export const HEROS: Heros[] = [
  {
    id: "leo",
    prenom: "Léo",
    age: "6 ans, CP",
    univers: "Médiéval",
    style: "BD européenne",
    resume: "Le chevalier Léo, son écuyer Tom et le chat Moustache cherchent la couronne de la Reine Dupuis.",
    lettre: "leo-ch4",
    image: "/lettres/leo-ch4/ill-c7.webp",
  },
  {
    id: "nina",
    prenom: "Nina",
    age: "9 ans, CM1",
    univers: "Aventure",
    style: "BD européenne",
    resume: "Nina, son petit frère Malo et sa mamie Rose partent pour leur première expédition.",
    lettre: "nina-ch1",
    avatar: { forme: "longs", couleur: "roux", peau: "claire", signes: ["bandeau", "sac"] },
  },
  {
    id: "ines",
    prenom: "Inès",
    age: "7 ans, CE1",
    univers: "Espace",
    style: "Comic US",
    resume: "La capitaine Inès et sa copilote Lina retrouvent le vieux vaisseau de Papi Jo, vide.",
    lettre: "ines-ch7",
    avatar: { forme: "tresses", couleur: "noirs", peau: "mate", signes: ["taches"] },
  },
  {
    id: "sacha",
    prenom: "Sacha",
    age: "7 ans, CE1",
    univers: "Ninja",
    style: "Manga",
    resume: "Le jeune ninja Sacha, sa copine Zoé et son chien Biscuit protègent un rouleau secret.",
    lettre: "sacha-ch2",
    avatar: { forme: "courts", couleur: "blonds", peau: "tres_claire", signes: ["capuche", "pansement"] },
  },
  {
    id: "timeo",
    prenom: "Timéo",
    age: "8 ans, CE2",
    univers: "Ninja",
    style: "Manga",
    resume: "Timéo, ninja en sweat orange, commence sa toute première saison.",
    lettre: "timeo-ch1",
    avatar: { forme: "en_epis", couleur: "bruns", peau: "mate", signes: ["pansement"] },
  },
];

export const FICHES = [
  { src: "/lettres/fiches/00_fiche_leo.webp", nom: "Léo", role: "le chevalier", alt: "Léo dessiné sous quatre angles : cheveux bruns bouclés, lunettes rondes rouges, cape jaune et tunique bleue" },
  { src: "/lettres/fiches/02_fiche_tom.webp", nom: "Tom", role: "l'écuyer, son copain", alt: "Tom dessiné sous quatre angles : cheveux noirs au bol, tunique verte et bouclier rond en bois" },
  { src: "/lettres/fiches/03_fiche_moustache.webp", nom: "Moustache", role: "son chat", alt: "Moustache, chat roux tigré, dessiné sous quatre angles" },
  { src: "/lettres/fiches/01_fiche_mme-dupuis.webp", nom: "La Reine Dupuis", role: "sa maîtresse, devenue reine", alt: "La Reine Dupuis dessinée sous quatre angles : cheveux gris, couronne et robe violette" },
];

export const OFFRES = [
  {
    id: "papier",
    image: { src: "/lettres/leo-ch4/ill-c1.webp", alt: "Une case de la lettre de Léo : Tom ouvre la trappe sous le regard méfiant de Léo" },
    nom: "Saison papier",
    prix: 59,
    detail: "12 lettres envoyées par la poste, une par semaine pendant 3 mois.",
    plus: ["La première lettre à 1 € pour essayer", "Enveloppe au nom de votre enfant", "Impression couleur, lisible en noir et blanc"],
    principal: true,
  },
  {
    id: "imprimer",
    image: { src: "/lettres/leo-ch4/ill-c3.webp", alt: "Une case de la lettre de Léo : Tom tombé en bas de l'escalier, son bouclier sur la tête" },
    nom: "Saison à imprimer",
    prix: 29,
    detail: "12 lettres envoyées par e-mail au parent, en PDF, à imprimer à la maison.",
    plus: ["Pensée pour une imprimante de maison", "Économe en encre", "Même histoire, même héros, mêmes choix"],
    principal: false,
  },
  {
    id: "cadeau",
    image: { src: "/lettres/fiches/03_fiche_moustache.webp", alt: "Moustache, le chat roux de Léo, dessiné sous quatre angles" },
    nom: "Coffret cadeau",
    prix: 59,
    detail: "Une carte cadeau pour offrir une saison papier. Le parent crée ensuite le héros avec l'enfant.",
    plus: ["Pour un anniversaire ou une fête", "Les grands-parents peuvent devenir personnages", "Le héros se crée ensuite en famille"],
    principal: false,
  },
];
