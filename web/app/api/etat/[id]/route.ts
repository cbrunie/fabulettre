/**
 * Suivi en direct d'une génération : lit out/<id>/etat.json, que le pipeline réécrit à chaque étape,
 * quand l'app tourne dans le dépôt (npm run dev ou npm start en local). Ailleurs (Vercel), 404 :
 * la page se rabat sur la copie exportée, /generations/<id>/etat.json.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";
const ID_VALIDE = /^[a-z0-9][a-z0-9-]{0,63}$/;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ID_VALIDE.test(id)) return Response.json({ erreur: "id invalide" }, { status: 400 });
  try {
    const fichier = path.join(/*turbopackIgnore: true*/ process.cwd(), "..", "out", id, "etat.json");
    const etat = JSON.parse(await readFile(/*turbopackIgnore: true*/ fichier, "utf-8"));
    return Response.json({ ...etat, source: "pipeline" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ erreur: "pas de pipeline local pour cette génération" }, { status: 404 });
  }
}
