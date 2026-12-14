// Kit du formulaire d'inscription : vignettes BD et leurs dessins de repli, bolide de progression, photo de référence. Licence MIT.
export { Illu, ReplIllu, rapport } from "./Illu";
export type { IlluProps } from "./Illu";
export type { Manifeste, EntreeManifeste } from "@/lib/illustrations";
export { DessinSvg, dessinPour, fondDe, DESSINS, IDS_AVEC_DESSIN, FOND_HEX } from "./dessins";
export { Bolide, BolideSvg, etapeDepuisProgression, ETAPES_BOLIDE } from "./Bolide";
export type { BolideProps } from "./Bolide";
export { PhotoReference, redimensionnerImage, PHOTO_COTE_MAX } from "./PhotoReference";
export type { PhotoReferenceProps } from "./PhotoReference";
export { TelechargerLettre, LETTRE_PDF, LETTRE_NOM } from "./Telecharger";
