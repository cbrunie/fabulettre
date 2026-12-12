import { lignes } from "@/lib/donnees";
import TableauHistoires from "./TableauHistoires";

export default function Page() {
  return <TableauHistoires lignes={lignes()} />;
}
