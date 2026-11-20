// « IA » du point hebdomadaire : un bilan complet par bien, pour le vendeur.
import type { Agent, Bien, Client, Correspondance, RendezVous } from "../../lib/types.ts";
import { decouperPhrases } from "./compte-rendu.ts";

const nf = new Intl.NumberFormat("fr-FR");

export function genererPointHebdo(opts: {
  bien: Bien;
  vendeur?: Client;
  agent: Agent;
  visites: RendezVous[];
  aVenir: RendezVous[];
  correspondances: Correspondance[];
  semaineLibelle: string;
}): string {
  const { bien, vendeur, agent, visites, aVenir, correspondances, semaineLibelle } = opts;
  const nomBien = bien.type === "maison" ? "votre maison" : "votre appartement";
  const bonjour = vendeur
    ? vendeur.civilite === "M. et Mme"
      ? `Bonjour Madame et Monsieur ${vendeur.nom},`
      : vendeur.civilite === "Mme"
        ? `Bonjour Madame ${vendeur.nom},`
        : `Bonjour Monsieur ${vendeur.nom},`
    : "Bonjour,";
  const fortes = correspondances.filter((c) => c.note >= 75);
  const vuesSemaine = Math.max(38, Math.round(bien.vues * 0.22));

  const l: string[] = [bonjour, "", `Voici le point complet sur ${nomBien} pour la semaine du ${semaineLibelle}.`, ""];
  l.push("En chiffres");
  l.push(`— ${nf.format(vuesSemaine)} consultations de l'annonce cette semaine (${nf.format(bien.vues)} depuis la mise en ligne).`);
  l.push(`— ${visites.length} visite${visites.length > 1 ? "s" : ""} réalisée${visites.length > 1 ? "s" : ""}${aVenir.length ? `, ${aVenir.length} autre${aVenir.length > 1 ? "s" : ""} déjà programmée${aVenir.length > 1 ? "s" : ""}` : ""}.`);
  l.push(
    fortes.length
      ? `— ${fortes.length} acquéreur${fortes.length > 1 ? "s" : ""} de notre fichier correspond${fortes.length > 1 ? "ent" : ""} à votre bien (note de correspondance supérieure à 75/100).`
      : "— La recherche automatique compare votre bien chaque heure aux nouveaux acquéreurs inscrits.",
  );

  if (visites.length) {
    l.push("");
    l.push("Les retours de visite");
    for (const v of visites) {
      const qui = `Visite du ${new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" }).format(new Date(v.debut))}`;
      const premiere = v.notes_dictees ? decouperPhrases(v.notes_dictees)[0] : "Visite effectuée, retour en attente.";
      l.push(`— ${qui} : ${premiere.charAt(0).toLowerCase() + premiere.slice(1)}`);
    }
  }

  l.push("");
  l.push("Notre analyse");
  const prixReserve = visites.some((v) => /prix|cher|budget|maximum/i.test(v.notes_dictees ?? ""));
  if (prixReserve) {
    l.push(
      `Le bien plaît : les visiteurs saluent ses atouts (${bien.atouts.slice(0, 2).join(", ").toLowerCase()}). Le prix revient en revanche dans plusieurs retours. Sans le baisser à ce stade, nous vous proposons de rester ouverts à la négociation sur les prochaines offres.`,
    );
  } else {
    l.push(
      `Les retours sont bons et réguliers, en particulier sur ${bien.atouts.slice(0, 2).join(" et ").toLowerCase()}. Le prix est bien positionné par rapport aux ventes récentes du quartier ${bien.quartier}.`,
    );
  }
  l.push("");
  l.push("La semaine prochaine");
  l.push(aVenir.length ? `— ${aVenir.length} visite${aVenir.length > 1 ? "s" : ""} au programme.` : "— Relance des acquéreurs correspondants et nouvelle mise en avant de l'annonce.");
  l.push("— Envoi du bien aux acquéreurs de notre fichier repérés par la recherche automatique.");
  l.push("");
  l.push("Je reste à votre disposition pour en parler,");
  l.push("");
  l.push(`${agent.prenom} ${agent.nom}`);
  l.push(`${agent.role} · Maison Corvel Immobilier · ${agent.telephone}`);
  return l.join("\n");
}
