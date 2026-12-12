import type { Metadata } from "next";
import Inscription from "./Inscription";
import "./inscription.css";

export const metadata: Metadata = {
  title: "Créer le héros · Fabulettre",
  description: "5 minutes, à deux : le parent remplit, l'enfant choisit son univers et son héros.",
};

export default function Page() {
  return <Inscription />;
}
