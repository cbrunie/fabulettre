import Link from "next/link";
import { cumulParHistoire, duree, euros } from "@/lib/backoffice";
import { generations, lignes } from "@/lib/donnees";

export const metadata = { title: "Coûts · Backoffice Fabulettre" };

export default function Page() {
  const gens = generations();
  const ls = lignes();
  const cumuls = cumulParHistoire(ls);
  const total = gens.reduce((a, g) => a + g.cout_eur, 0);
  const moyenne = gens.length ? total / gens.length : 0;
  const parId = new Map(ls.flatMap((l) => l.generations.map((g) => [g.id, l] as const)));
  const nbMock = gens.filter((g) => g.mock).length;
  // Tant que des générations sont des mocks, les chiffres de tête ne sont pas des coûts constatés.
  const tagMock = nbMock > 0 ? <span className="bo-tag bo-tag--mock">{nbMock === gens.length ? "simulé (mock)" : `dont ${nbMock} simulé${nbMock > 1 ? "s" : ""} (mock)`}</span> : null;
  const sansGeneration = ls.filter((l) => !l.generations.length);

  return (
    <div className="bo-pile">
      <div className="bo-entete">
        <div>
          <h1 className="bo-h1">Coûts des générations</h1>
          <p className="bo-sous">Durée, itérations, appels d&apos;IA et euros, par chapitre et en cumul par histoire.</p>
        </div>
      </div>

      <section className="bo-grille-3" aria-label="Synthèse">
        <div className="bo-tuile bo-tuile--jaune">
          <p className="bo-tuile__l">Coût moyen d&apos;un chapitre {tagMock}</p>
          <p className="bo-tuile__v">{euros(moyenne)}</p>
          <p className="bo-meta">boucles comprises, sur {gens.length} génération{gens.length > 1 ? "s" : ""}</p>
        </div>
        <div className="bo-tuile">
          <p className="bo-tuile__l">Projection d&apos;une saison {tagMock}</p>
          <p className="bo-tuile__v">{euros(moyenne * 12)}</p>
          <p className="bo-meta">12 chapitres au coût moyen{nbMock ? " (simulé, pas encore constaté)" : " constaté"}</p>
        </div>
        <div className="bo-tuile">
          <p className="bo-tuile__l">Total dépensé {tagMock}</p>
          <p className="bo-tuile__v">{euros(total)}</p>
          <p className="bo-meta">{euros(gens.reduce((a, g) => a + g.economie_cache_eur, 0))} évités par le cache d&apos;images</p>
        </div>
      </section>

      <section className="bo-carte" aria-labelledby="t-chap">
        <h2 id="t-chap" className="bo-h2">Par chapitre</h2>
        <div className="bo-defile">
          <table className="bo-table bo-table--chiffres">
            <thead>
              <tr>
                <th scope="col">Histoire</th><th scope="col">Chapitre</th><th scope="col">Durée</th><th scope="col">Itérations</th>
                <th scope="col">Appels d&apos;IA</th><th scope="col">Texte</th><th scope="col">Images</th><th scope="col">Total</th><th scope="col">Score</th>
              </tr>
            </thead>
            <tbody>
              {gens.map((g) => (
                <tr key={g.id}>
                  <th scope="row" data-label="Histoire"><Link className="bo-lien" href={`/backoffice/generation/${g.id}`}>{parId.get(g.id)?.prenom ?? g.prenom}</Link>{g.mock && <span className="bo-tag">mock</span>}</th>
                  <td data-label="Chapitre">{g.chapitre}{g.choix ? <span className="bo-meta">{g.choix}</span> : null}</td>
                  <td data-label="Durée">{duree(g.duree_s)}</td>
                  <td data-label="Itérations">{g.iterations}</td>
                  <td data-label="Appels d'IA">{g.appels_ia}</td>
                  <td data-label="Texte">{euros(g.cout_texte_eur)}</td>
                  <td data-label="Images">{euros(g.cout_images_eur)}</td>
                  <td data-label="Total"><strong>{euros(g.cout_eur)}</strong></td>
                  <td data-label="Score">{g.score ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bo-carte" aria-labelledby="t-hist">
        <h2 id="t-hist" className="bo-h2">Cumul par histoire</h2>
        <div className="bo-defile">
          <table className="bo-table bo-table--chiffres">
            <thead>
              <tr>
                <th scope="col">Histoire</th><th scope="col">Chapitres générés</th><th scope="col">Durée</th><th scope="col">Itérations</th>
                <th scope="col">Appels d&apos;IA</th><th scope="col">Texte</th><th scope="col">Images</th><th scope="col">Total</th>
              </tr>
            </thead>
            <tbody>
              {cumuls.map((c) => (
                <tr key={c.id}>
                  <th scope="row" data-label="Histoire">{c.prenom}</th>
                  <td data-label="Chapitres">{c.chapitres}</td>
                  <td data-label="Durée">{duree(c.duree_s)}</td>
                  <td data-label="Itérations">{c.iterations}</td>
                  <td data-label="Appels d'IA">{c.appels}</td>
                  <td data-label="Texte">{euros(c.cout_texte_eur)}</td>
                  <td data-label="Images">{euros(c.cout_images_eur)}</td>
                  <td data-label="Total"><strong>{euros(c.cout_eur)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {cumuls.some((c) => c.chapitres > 1) && (
          <p className="bo-meta">Une histoire peut compter plusieurs générations du même chapitre : un autre choix de l&apos;enfant (démo) ou un renvoi par le gestionnaire.</p>
        )}
        {sansGeneration.length > 0 && (
          <p className="bo-meta">Sans génération exportée : {sansGeneration.map((l) => l.prenom).join(", ")}.</p>
        )}
      </section>
    </div>
  );
}
