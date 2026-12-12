/**
 * Suivi en direct d'une génération : lit out/<id>/etat.json (écrit par le pipeline pendant la boucle)
 * quand l'app tourne dans le dépôt (npm run dev ou npm start en local) ; sinon, la copie exportée.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";
const ID_VALIDE = /^[a-z0-9][a-z0-9-]{0,63}$/;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ID_VALIDE.test(id)) return Response.json({ erreur: "id invalide" }, { status: 400 });
  const sources = [
    { fichier: path.join(process.cwd(), "..", "out", id, "etat.json"), source: "pipeline" },
    { fichier: path.join(process.cwd(), "public", "generations", id, "etat.json"), source: "export" },
  ];
  for (const s of sources) {
    try {
      const etat = JSON.parse(await readFile(s.fichier, "utf-8"));
      return Response.json({ ...etat, source: s.source }, { headers: { "Cache-Control": "no-store" } });
    } catch { /* source suivante */ }
  }
  return Response.json({ erreur: "génération inconnue" }, { status: 404 });
}
