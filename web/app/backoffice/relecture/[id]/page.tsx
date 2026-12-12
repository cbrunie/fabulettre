import { notFound } from "next/navigation";
import { detail, generations, lignes } from "@/lib/donnees";
import Relecture from "./Relecture";

export function generateStaticParams() {
  return generations().map((g) => ({ id: g.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = detail(id);
  if (!d) notFound();
  const ligne = lignes().find((l) => l.generations.some((g) => g.id === id));
  const autres = (ligne?.generations ?? []).filter((g) => g.id !== id).map((g) => ({ id: g.id, choix: g.choix }));
  return <Relecture d={d} histoireId={ligne?.id ?? d.index.hero_id} statutInitial={ligne?.statut ?? "a_relire"} autres={autres} />;
}
