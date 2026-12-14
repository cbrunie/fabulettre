import catalogue from "../public/img/form/manifest.json";

export type EntreeManifeste = {
  fichier: string;
  alt?: string;
  ratio?: string;
  /** Position et dimensions de la pose dans la planche, en fractions de l'image. */
  recadre?: number[];
};
export type Manifeste = Record<string, EntreeManifeste>;

// Le serveur et le navigateur utilisent le même catalogue dès le premier rendu.
const manifeste: Manifeste = catalogue;

export function illustration(id: string) {
  const entree = manifeste[id];
  if (!entree?.fichier) return;
  const src = entree.fichier.startsWith("/") ? entree.fichier : `/img/form/${entree.fichier}`;
  return { ...entree, src };
}
