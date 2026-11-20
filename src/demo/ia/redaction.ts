// « IA » de rédaction : message personnalisé (e-mail + SMS) à partir de l'acheteur, du bien et de l'analyse.
import type { Agent, Bien, Client } from "../../lib/types.ts";
import type { AnalyseCorrespondance } from "./correspondance.ts";
import { dansLeQuartier } from "../../data/biens.ts";
import { euros, loyerEstime, rendementBrut } from "./correspondance.ts";

const feminin = (prenom: string) => /^(Élise|Inès|Léa|Claire|Sarah|Marie|Sylvie|Gaëlle|Élodie|Camille|Nolwenn|Sophie|Hélène|Nathalie|Annick|Amandine)$/.test(prenom);

function hash(s: string): number {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

const choisir = <T,>(cle: string, options: T[]) => options[hash(cle) % options.length];

function typeCourt(b: Bien): string {
  if (b.type === "maison") return "une maison";
  if (b.pieces === 1) return "un studio";
  return `un T${b.pieces}`;
}

function lieuCourt(b: Bien): string {
  return dansLeQuartier(b.quartier);
}

export interface Brouillon {
  objet: string;
  corps: string;
  sms: string;
}

export function rediger(acheteur: Client, b: Bien, a: AnalyseCorrespondance, agent: Agent, lien: string, nouveau = false): Brouillon {
  const r = acheteur.recherche!;
  const cle = acheteur.id + b.id;
  const elle = b.type === "maison";
  const il = elle ? "elle" : "il";
  const Il = elle ? "Elle" : "Il";
  const ravi = feminin(agent.prenom) ? "ravie" : "ravi";
  const t = a.faits.trajet;
  const trajetTxt =
    t && t.minutes <= 15 && !a.faits.indispensablesKo.some((c) => /moins de/i.test(c))
      ? `à ${t.minutes} minutes ${t.mode} ${t.lieu.court.replace(/^le /, "du ").replace(/^la /, "de la ").replace(/^l'/, "de l'").replace(/^les /, "des ")}`
      : "";
  const investisseur = r.indispensables.some((x) => /rentabilit/i.test(x));

  // ── Objet ──
  const ext = a.faits.exterieur;
  const extObjet = ext ? ext.replace(/^un |^une /, "").replace(/ de \d[\d\s]* m²/, "") : "";
  let objet: string;
  if (investisseur) objet = `${typeCourt(b).replace(/^un /, "Un ").replace(/^une /, "Une ")} ${lieuCourt(b)}, rentabilité estimée à ${(rendementBrut(b) * 100).toFixed(1).replace(".", ",")} %`;
  else if (trajetTxt && t && /école|collège|lycée|travail|bureau/i.test(t.lieu.nom + t.lieu.role)) {
    objet = `${typeCourt(b).replace(/^un /, "Un ").replace(/^une /, "Une ")}${extObjet ? ` avec ${extObjet}` : ""}, à ${t.minutes} min ${t.lieu.court.replace(/^le /, "du ").replace(/^la /, "de la ").replace(/^l'/, "de l'")}`;
  } else {
    objet = `${typeCourt(b).replace(/^un /, "Un ").replace(/^une /, "Une ")}${extObjet ? ` avec ${extObjet}` : ""} ${lieuCourt(b)}, pensé pour vous`;
    if (elle) objet = objet.replace("pensé pour vous", "pensée pour vous");
  }

  // ── Corps ──
  const bonjour = `Bonjour ${acheteur.prenoms_message ?? acheteur.prenom},`;
  const accroche = nouveau
    ? choisir(cle, [
        `${Il === "Elle" ? "Une maison" : `${typeCourt(b).replace(/^un /, "Un ")}`} vient tout juste d'entrer en mandat ${lieuCourt(b)} et j'ai immédiatement pensé à vous.`,
        `${typeCourt(b).replace(/^un /, "Un ").replace(/^une /, "Une ")} vient d'arriver ${lieuCourt(b)}, avant même sa mise en ligne, et ${il} correspond très précisément à votre recherche.`,
      ])
    : b.origine === "annonce"
      ? `Nous venons de repérer ${typeCourt(b)} ${lieuCourt(b)} qui correspond très précisément à votre recherche.`
      : choisir(cle, [
          `En reprenant votre recherche, ${typeCourt(b)} de notre sélection m'a semblé fait${elle ? "e" : ""} pour vous.`,
          `J'ai pensé à vous en préparant la visite d'${b.type === "maison" ? "une maison" : "un appartement"} ${lieuCourt(b)}.`,
        ]);

  const atouts: string[] = [];
  if (investisseur) {
    atouts.push(`${b.surface} m² qui se loueraient autour de ${euros(loyerEstime(b))} par mois`);
    atouts.push(`soit une rentabilité brute estimée à ${(rendementBrut(b) * 100).toFixed(1).replace(".", ",")} %`);
  } else {
    if (b.chambres > 0) atouts.push(`${b.chambres} chambre${b.chambres > 1 ? "s" : ""}`);
    if (ext) atouts.push(ext);
    if (/garage/i.test(b.stationnement ?? "")) atouts.push("un garage");
    else if (/parking/i.test(b.stationnement ?? "")) atouts.push("une place de parking");
    if (b.ascenseur && b.type === "appartement" && (b.etage ?? 0) > 1) atouts.push("l'ascenseur");
  }
  const listeAtouts = atouts.length > 1 ? `${atouts.slice(0, -1).join(", ")} et ${atouts[atouts.length - 1]}` : atouts[0];
  const p2 = investisseur
    ? `${Il} offre ${listeAtouts}${trajetTxt ? `, ${trajetTxt}` : ""}.`
    : `${Il} coche vos essentiels : ${listeAtouts}${trajetTxt ? `, le tout ${trajetTxt}` : ""}.`;

  const premiereDescription = b.description.split(/(?<=\.)\s/)[0];
  const ecart = a.faits.ecartBudget;
  const prixTxt =
    ecart <= 0
      ? `${Il} est proposé${elle ? "e" : ""} à ${euros(b.prix)}, dans votre budget.`
      : ecart <= 0.06
        ? `${Il} est proposé${elle ? "e" : ""} à ${euros(b.prix)}, légèrement au-dessus de votre budget : nous pourrons en parler ensemble.`
        : `${Il} est proposé${elle ? "e" : ""} à ${euros(b.prix)}, au-delà de votre budget initial, mais ${il} mérite votre attention.`;
  const p3 = `${premiereDescription} ${prixTxt}`;

  const p4 = choisir(cle + "cta", [
    `Toutes les photos sont dans le lien ci-dessous, et vous pouvez y choisir directement un créneau de visite. Je serais ${ravi} de vous ${elle ? "la" : "le"} faire découvrir cette semaine.`,
    `Vous trouverez les photos et le plan du quartier dans le lien ci-dessous ; un clic suffit pour réserver une visite. Je me tiens à votre disposition pour en parler.`,
  ]);

  const corps = `${bonjour}\n\n${accroche}\n\n${p2}\n\n${p3}\n\n${p4}\n\nBien à vous,`;

  // ── SMS ──
  const smsAtouts = investisseur
    ? `rentabilité estimée ${(rendementBrut(b) * 100).toFixed(1).replace(".", ",")} %`
    : [b.chambres > 0 ? `${b.chambres} ch.` : "", ext ? ext.replace(/^un |^une /, "").replace(/ de (\d[\d\s]*) m²/, " $1 m²") : ""].filter(Boolean).join(", ");
  const sms = `Bonjour ${acheteur.prenom}, ${nouveau ? "nouveau" : "un bien pour vous"} : ${typeCourt(b).replace(/^un |^une /, "")} ${lieuCourt(b)}${smsAtouts ? `, ${smsAtouts}` : ""}${t && t.minutes <= 12 && trajetTxt ? `, à ${t.minutes} min ${t.lieu.court.replace(/^le /, "du ").replace(/^la /, "de la ").replace(/^l'/, "de l'")}` : ""}. Photos et visite : ${lien} — ${agent.prenom}, Maison Corvel`;

  return { objet, corps, sms };
}

export function signature(agent: Agent): string {
  return `${agent.prenom} ${agent.nom}\n${agent.role} · Maison Corvel Immobilier\n${agent.telephone}`;
}
