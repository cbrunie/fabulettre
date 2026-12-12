"use client";
/**
 * Formulaire de contact de démonstration : rien n'est envoyé, un message confirme la saisie.
 * Erreurs écrites sous chaque champ, focus sur le premier champ en erreur, état « envoi » puis succès.
 * Licence MIT.
 */
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type FormEvent } from "react";
import { Enveloppe } from "./Dessins";

type Champs = { nom: string; email: string; sujet: string; message: string };
type Erreurs = Partial<Record<keyof Champs, string>>;

const VIDE: Champs = { nom: "", email: "", sujet: "question", message: "" };
const SUJETS = [
  { id: "question", libelle: "Une question sur le feuilleton" },
  { id: "cadeau", libelle: "Offrir une saison" },
  { id: "ecole", libelle: "Une école ou une médiathèque" },
  { id: "lettre", libelle: "Une lettre déjà reçue" },
];

function verifier(c: Champs): Erreurs {
  const e: Erreurs = {};
  if (!c.nom.trim()) e.nom = "Indiquez votre prénom, pour savoir comment vous répondre.";
  if (!c.email.trim()) e.email = "Indiquez votre adresse e-mail : c'est là que la réponse arrivera.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email.trim())) e.email = "Cette adresse semble incomplète, par exemple : prenom@exemple.fr.";
  if (c.message.trim().length < 10) e.message = "Écrivez quelques mots de plus (10 caractères au moins).";
  return e;
}

export function FormulaireContact() {
  const [c, setC] = useState<Champs>(VIDE);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [etat, setEtat] = useState<"saisie" | "envoi" | "ok">("saisie");
  const form = useRef<HTMLFormElement>(null);
  const reduit = useReducedMotion();

  const maj = (k: keyof Champs) => (ev: { target: { value: string } }) => {
    setC((x) => ({ ...x, [k]: ev.target.value }));
    if (erreurs[k]) setErreurs((e) => ({ ...e, [k]: undefined }));
  };

  const envoyer = (ev: FormEvent) => {
    ev.preventDefault();
    const e = verifier(c);
    setErreurs(e);
    const premier = (Object.keys(e) as (keyof Champs)[])[0];
    if (premier) {
      form.current?.querySelector<HTMLElement>(`[name="${premier}"]`)?.focus();
      return;
    }
    setEtat("envoi");
    setTimeout(() => setEtat("ok"), reduit ? 0 : 600);
  };

  if (etat === "ok") {
    return (
      <motion.div
        className="vt-confirme"
        role="status"
        initial={reduit ? false : { opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
      >
        <Enveloppe />
        <h2 className="vt-h3">Merci {c.nom.trim()}, votre message est prêt</h2>
        <p>
          Ce site est une démonstration : le message n&apos;est pas réellement envoyé. Dans la version en service, la
          réponse arriverait à {c.email.trim()}.
        </p>
        <button
          type="button"
          className="btn btn--clair btn--petit"
          onClick={() => {
            setC(VIDE);
            setEtat("saisie");
          }}
        >
          Écrire un autre message
        </button>
      </motion.div>
    );
  }

  const champ = (k: keyof Champs) => ({
    id: `ct-${k}`,
    name: k,
    value: c[k],
    onChange: maj(k),
    "aria-invalid": erreurs[k] ? true : undefined,
    "aria-describedby": erreurs[k] ? `ct-${k}-err` : undefined,
  });

  return (
    <form ref={form} className="vt-form" onSubmit={envoyer} noValidate>
      <div className="ct-ligne">
        <div className="vt-champ">
          <label htmlFor="ct-nom">Votre prénom</label>
          <input {...champ("nom")} autoComplete="given-name" />
          {erreurs.nom && <p id="ct-nom-err" className="vt-erreur">{erreurs.nom}</p>}
        </div>
        <div className="vt-champ">
          <label htmlFor="ct-email">Votre e-mail</label>
          <input {...champ("email")} type="email" autoComplete="email" inputMode="email" />
          {erreurs.email && <p id="ct-email-err" className="vt-erreur">{erreurs.email}</p>}
        </div>
      </div>
      <div className="vt-champ">
        <label htmlFor="ct-sujet">C&apos;est à propos de</label>
        <select {...champ("sujet")}>
          {SUJETS.map((s) => (
            <option key={s.id} value={s.id}>{s.libelle}</option>
          ))}
        </select>
      </div>
      <div className="vt-champ">
        <label htmlFor="ct-message">Votre message</label>
        <span className="vt-aide" id="ct-message-aide">N&apos;écrivez pas d&apos;informations sur votre enfant ici.</span>
        <textarea {...champ("message")} aria-describedby={erreurs.message ? "ct-message-err" : "ct-message-aide"} />
        {erreurs.message && <p id="ct-message-err" className="vt-erreur">{erreurs.message}</p>}
      </div>
      <div>
        <button type="submit" className="btn" disabled={etat === "envoi"} aria-busy={etat === "envoi" || undefined}>
          {etat === "envoi" ? "Envoi…" : "Envoyer le message"}
        </button>
      </div>
    </form>
  );
}

export default FormulaireContact;
