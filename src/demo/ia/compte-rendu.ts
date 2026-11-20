// « IA » des comptes rendus : à partir des 3 phrases dictées par l'agent, un compte rendu soigné pour le vendeur.
import type { Agent, Bien, Client, RendezVous } from "../../lib/types.ts";

const POSITIF = /ador|aim|coup de c|séduit|bluff|superbe|parfait|plu\b|pla[iî]t|appréci|lumi|charme|enthousias|ravi|très bien|beau|belle/i;
const RESERVE = /mais|inquiè|inquiet|hésit|trop|petit|sombre|cher|prix|refaire|absence|manque|bémol|bruit|vis-à-vis|travaux|budget.*max|maximum|loin/i;
const SUITE = /offre|revenir|revoir|deuxième|2e|seconde|rappel|recommand|réfléchi|attend|banque|artisan|rendez-vous|visite.*(avec|samedi|lundi)|semaine|lundi|samedi/i;

export function decouperPhrases(texte: string): string[] {
  const propre = texte.replace(/\s+/g, " ").trim();
  let morceaux = propre.split(/(?<=[.!?;])\s+/).map((s) => s.trim()).filter(Boolean);
  if (morceaux.length <= 1) {
    // dictée sans ponctuation : on coupe sur les articulations naturelles
    morceaux = propre
      .split(/\s+(?=(?:mais|par contre|en revanche|cependant|ils veulent|elle veut|il veut|ils pensent|elle pense|il pense|ils souhaitent|ils aimeraient|ils vont|elle va|il va)\b)/i)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return morceaux.map((s) => {
    let p = s.replace(/(\d)\s?000 euros/gi, "$1 000 €").replace(/euros/gi, "€");
    p = p.charAt(0).toUpperCase() + p.slice(1);
    if (!/[.!?]$/.test(p)) p += ".";
    return p.replace(/;$/, ".");
  });
}

function salutation(vendeur?: Client): string {
  if (!vendeur) return "Bonjour,";
  if (vendeur.civilite === "M. et Mme") return `Bonjour Madame et Monsieur ${vendeur.nom},`;
  if (vendeur.civilite === "Mme") return `Bonjour Madame ${vendeur.nom},`;
  if (vendeur.civilite === "M.") return `Bonjour Monsieur ${vendeur.nom},`;
  return `Bonjour ${vendeur.prenom},`;
}

function quandVisite(rdv: RendezVous): string {
  const d = new Date(rdv.debut);
  const jours = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
  const h = new Intl.DateTimeFormat("fr-FR", { hour: "numeric", minute: "2-digit", timeZone: "Europe/Paris" }).format(d).replace(":", " h ").replace(/ h 00$/, " h");
  if (jours === 0) return `aujourd'hui à ${h}`;
  if (jours === 1) return `hier à ${h}`;
  return `${new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" }).format(d)} à ${h}`;
}

/** Comment présenter les visiteurs au vendeur, sans dévoiler l'identité d'un acquéreur suivi par l'agence. */
export function visiteursPour(rdv: RendezVous, client?: Client): string {
  if (client) {
    if (client.civilite === "M.") return "un acquéreur que nous accompagnons";
    if (client.civilite === "Mme") return "une acquéreuse que nous accompagnons";
    return "des acquéreurs que nous accompagnons";
  }
  return rdv.contact_nom ?? "des acquéreurs";
}

export function genererCompteRendu(opts: { notes: string; rdv: RendezVous; bien?: Bien; vendeur?: Client; agent: Agent; visiteurs: string }): string {
  const { notes, rdv, bien, vendeur, agent, visiteurs } = opts;
  const phrases = decouperPhrases(notes);
  const plus = phrases.filter((p) => POSITIF.test(p) && !RESERVE.test(p.split(/mais|par contre/i)[0] ?? ""));
  const reserves = phrases.filter((p) => RESERVE.test(p) && !plus.includes(p));
  const suite = phrases.filter((p) => SUITE.test(p) && !plus.includes(p) && !reserves.includes(p));
  const autres = phrases.filter((p) => !plus.includes(p) && !reserves.includes(p) && !suite.includes(p));

  // Un seul visiteur (« Il… », « Elle… ») : on accorde tout le texte au singulier.
  const sujets = phrases.map((p) => p.match(/^(Ils|Elles|Il|Elle)(?=\s)/)?.[1]).filter(Boolean);
  const singulier = sujets.length > 0 && sujets.every((x) => x === "Il" || x === "Elle");
  const feminin = singulier && sujets.every((x) => x === "Elle");
  const lui = singulier ? "lui" : "leur";
  const ses = singulier ? "ses" : "leurs";
  const son = singulier ? "son" : "leur";
  const le = singulier ? (feminin ? "la" : "le") : "les";
  const eux = singulier ? (feminin ? "elle" : "lui") : "eux";
  const informe = vendeur?.civilite === "Mme" ? "informée" : vendeur?.civilite === "M." ? "informé" : vendeur ? "informés" : "informé(e)";

  const nomBien = bien ? (bien.type === "maison" ? "votre maison" : "votre appartement") : "votre bien";
  const lignes: string[] = [];
  lignes.push(salutation(vendeur));
  lignes.push("");
  lignes.push(`Voici le compte rendu de la visite de ${nomBien}, ${quandVisite(rdv)}, avec ${visiteurs}.`);
  if (plus.length || autres.length) {
    lignes.push("");
    lignes.push(`Ce qui ${lui} a plu`);
    for (const p of [...plus, ...autres]) lignes.push(`— ${p}`);
  }
  if (reserves.length) {
    lignes.push("");
    lignes.push(singulier ? "Ses réserves" : "Leurs réserves");
    for (const p of reserves) lignes.push(`— ${p}`);
  }
  if (suite.length) {
    lignes.push("");
    lignes.push("La suite");
    for (const p of suite) lignes.push(`— ${p}`);
  }
  lignes.push("");
  lignes.push("Mon analyse");
  const offre = phrases.some((p) => /offre/i.test(p));
  const prix = reserves.some((p) => /prix|cher|budget|maximum/i.test(p));
  let analyse: string;
  if (offre && !prix) analyse = "L'intérêt est très concret : une offre est en préparation. Je vous la transmets dès réception, avec mon avis sur les conditions.";
  else if (offre && prix) analyse = `L'intérêt est réel et une offre se profile ; le prix sera le point de discussion. Je vous propose d'en parler ensemble avant de ${lui} répondre.`;
  else if (plus.length > reserves.length) analyse = `Un retour globalement très positif. Les réserves exprimées sont classiques et ne remettent pas en cause ${son} intérêt ; je ${le} relance en début de semaine.`;
  else if (reserves.length > plus.length) analyse = `Le bien ne correspond pas tout à fait à ${ses} attentes, mais ${ses} remarques nous sont utiles pour les prochaines visites. Je vous propose d'en tenir compte dans la présentation.`;
  else analyse = `Une visite constructive : je reste en contact avec ${eux} et je vous tiens ${informe} de la suite.`;
  lignes.push(analyse);
  lignes.push("");
  lignes.push("Je reste à votre disposition pour toute question.");
  lignes.push("");
  lignes.push(`${agent.prenom} ${agent.nom}`);
  lignes.push(`${agent.role} · Maison Corvel Immobilier · ${agent.telephone}`);
  return lignes.join("\n");
}
