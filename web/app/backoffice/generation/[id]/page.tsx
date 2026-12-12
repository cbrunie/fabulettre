import { notFound } from "next/navigation";
import { detail, generations } from "@/lib/donnees";
import SuiviGeneration from "./SuiviGeneration";

export function generateStaticParams() {
  return generations().map((g) => ({ id: g.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = detail(id);
  if (!d) notFound();
  return <SuiviGeneration d={d} />;
}
