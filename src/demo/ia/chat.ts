// « IA » du widget 24 h/24 : qualifie le projet (budget, financement, date), propose des biens
// et réserve un créneau dans l'agenda de l'agent.
import type { Bien, Conversation, MessageChat } from "../../lib/types.ts";
import type { Etat } from "../seed.ts";

export interface Reponse {
  texte: string;
  biens?: string[];
  creneaux?: MessageChat["creneaux"];
  formulaire?: "coordonnees";
  reserver?: { creneau: { debut: string; fin: string; agent_id: string; bien_id?: string }; prenom: string; telephone: string };
  qualification?: Conversation["qualification"];
  statut?: Conversation["statut"];
  prenom?: string;
  telephone?: string;
}

const nf = new Intl.NumberFormat("fr-FR");

export function lireBudget(t: string): number | undefined {
  const s = t.toLowerCase().replace(/ | /g, " ");
  const m = s.match(/(\d+(?:[.,]\d+)?)\s*(m€|m|millions?)\b/);
  if (m) return Math.round(parseFloat(m[1].replace(",", ".")) * 1_000_000);
  const k = s.match(/(\d+(?:[.,]\d+)?)\s*(k€|k|mille|000)\b/);
  if (k && !/\d\s+000/.test(s)) return Math.round(parseFloat(k[1].replace(",", ".")) * 1000);
  const n = s.match(/(\d{1,3}(?:[ .]\d{3})+|\d{3,7})/);
  if (n) {
    const v = Number(n[1].replace(/[ .]/g, ""));
    if (v >= 300) return v < 3000 ? v : v;
  }
  return undefined;
}

function lireTelephone(t: string): string | undefined {
  const m = t.replace(/[.\-]/g, " ").match(/(?:\+33\s?|0)[1-9](?:\s?\d{2}){4}/);
  return m ? m[0].replace(/\s/g, "").replace(/^\+33/, "0").replace(/(\d{2})(?=\d)/g, "$1 ").trim() : undefined;
}

function lirePrenom(t: string): string | undefined {
  const m = t.match(/(?:je m'appelle|moi c'est|c'est|prénom\s*:?|^)\s*([A-ZÉÈÊÀÂÎÔÛÇ][a-zéèêëàâîïôöûüç]+(?:[- ][A-ZÉÈ][a-zéèêëàâîïôç]+)?)/);
  const exclus = /^(Bonjour|Bonsoir|Oui|Non|Merci|Super|Parfait|Le|La|Les|Mon|Ma|Je|Ok|Okay|Voici|Mardi|Lundi|Mercredi|Jeudi|Vendredi|Samedi|Dimanche)$/;
  if (m && !exclus.test(m[1])) return m[1];
  return undefined;
}

function projetDepuis(t: string): string | undefined {
  const s = t.toLowerCase();
  if (/vend|estim|combien vaut|valeur|mettre en vente/.test(s)) return "Vente";
  if (/lou(e|er)|location|locataire|bail/.test(s)) return "Location";
  if (/achet|achat|acqu|cherche|recherche|maison|appart|t\d|studio|chambres?/.test(s)) return "Achat";
  return undefined;
}

function typeDepuis(t: string): string | undefined {
  const s = t.toLowerCase();
  const ch = s.match(/(\d)\s*chambres?/);
  const piece = s.match(/\bt(\d)\b|(\d)\s*pi[eè]ces?/);
  if (/maison/.test(s)) return `Maison${ch ? ` ${ch[1]} chambres` : ""}`;
  if (/studio/.test(s)) return "Studio";
  if (piece) return `Appartement T${piece[1] ?? piece[2]}`;
  if (/appart/.test(s)) return `Appartement${ch ? ` ${ch[1]} chambres` : ""}`;
  return undefined;
}

function financementDepuis(t: string): string | undefined {
  const s = t.toLowerCase();
  if (/comptant|sans pr[eê]t|cash|vente de (ma|notre)/.test(s)) return "Sans prêt";
  if (/accord|valid|accept|obtenu|ok de (la|ma) banque|prêt accordé|principe/.test(s)) return "Accord de principe";
  if (/pas encore|à voir|a voir|non|bient[oô]t|pas vu|en cours|rdv|rendez-vous|simul/.test(s)) return "À étudier";
  return undefined;
}

function delaiDepuis(t: string): string | undefined {
  const s = t.toLowerCase();
  const m = s.match(/(d'ici|sous|dans)\s+(\d+)\s*(mois|semaines?|ans?)/);
  if (m) return `${m[1] === "dans" ? "Dans" : "Sous"} ${m[2]} ${m[3]}`;
  if (/vite|urgent|rapidement|d[eè]s que possible|asap|tout de suite/.test(s)) return "Dès que possible";
  if (/janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[ée]cembre|printemps|été|automne|hiver|rentr[ée]e|ann[ée]e/.test(s)) {
    return t.trim().replace(/^./, (c) => c.toUpperCase()).slice(0, 40);
  }
  return undefined;
}

const typeCourt = (b: Bien) => (b.type === "maison" ? "une maison" : b.pieces === 1 ? "un studio" : `un T${b.pieces}`);

function biensPour(e: Etat, q: Conversation["qualification"]): Bien[] {
  const location = q.projet === "Location";
  const budget = q.budget;
  return e.biens
    .filter((b) => b.statut === "disponible" && b.origine === "mandat" && b.transaction === (location ? "location" : "vente"))
    .filter((b) => !q.type || (/maison/i.test(q.type) ? b.type === "maison" : /appart|studio|T\d/i.test(q.type) ? b.type === "appartement" : true))
    .filter((b) => !budget || b.prix <= budget * 1.05)
    .filter((b) => {
      const ch = q.type?.match(/(\d) chambres/);
      const t = q.type?.match(/T(\d)/);
      if (ch) return b.chambres >= Number(ch[1]);
      if (t) return Math.abs(b.pieces - Number(t[1])) <= 1;
      return true;
    })
    .sort((a, b) => (budget ? Math.abs(budget - a.prix) - Math.abs(budget - b.prix) : b.vues - a.vues))
    .slice(0, 2);
}

/** Réponse de l'assistant au dernier message du visiteur. */
export function repondre(e: Etat, conv: Conversation, texte: string, creneauxPour: (agentId: string, bienId?: string) => { debut: string; fin: string }[]): Reponse {
  const q = { ...conv.qualification };
  const s = texte.toLowerCase();
  const derniere = [...conv.messages].reverse().find((m) => m.role === "ia");

  // 1. Le visiteur a choisi un créneau (bouton ou texte) → on demande les coordonnées
  const proposes = derniere?.creneaux ?? [];
  const exact = proposes.find((c) => s.includes(formatCreneau(c.debut).toLowerCase()));
  const parJour = proposes.filter((c) => s.includes(jourCourt(c.debut).toLowerCase()));
  const creneauPropose = exact ?? (parJour.length === 1 ? parJour[0] : undefined);
  if (creneauPropose) {
    return {
      texte: `Parfait, je bloque ${formatCreneau(creneauPropose.debut)}. À quel prénom et quel numéro de téléphone dois-je réserver ?`,
      creneaux: [creneauPropose],
      formulaire: "coordonnees",
      qualification: q,
    };
  }

  // 2. Coordonnées reçues après un créneau → réservation
  const enAttente = [...conv.messages].reverse().find((m) => m.role === "ia" && m.formulaire === "coordonnees");
  const tel = lireTelephone(texte);
  if (enAttente?.creneaux?.[0] && (tel || conv.telephone)) {
    const prenom = lirePrenom(texte) ?? conv.prenom ?? "vous";
    const c = enAttente.creneaux[0];
    const agent = e.agents.find((a) => a.id === c.agent_id)!;
    return {
      texte: `C'est réservé ✓ ${agent.prenom} ${agent.nom} vous attend ${formatCreneau(c.debut)}. Vous recevrez une confirmation par SMS. À très vite${prenom !== "vous" ? `, ${prenom}` : ""} !`,
      reserver: { creneau: c, prenom, telephone: tel ?? conv.telephone! },
      statut: "rdv_pris",
      prenom: prenom !== "vous" ? prenom : undefined,
      telephone: tel ?? conv.telephone,
      qualification: q,
    };
  }

  // 3. Questions pratiques
  if (/horaire|ouvert|ferm/.test(s)) return { texte: `L'agence est ouverte ${e.agence.horaires.toLowerCase()}, ${e.agence.adresse} à Rennes. Et je suis là jour et nuit pour vos questions !`, qualification: q };
  if (/honoraire|frais d'agence|commission/.test(s)) return { texte: "Nos honoraires sont indiqués sur chaque annonce. Pour nos mandats de vente, ils sont à la charge du vendeur : le prix affiché est le prix que vous payez.", qualification: q };
  if (/adresse|o[uù] (êtes|etes)|agence/.test(s) && !/achet|lou|vend/.test(s)) return { texte: `Nous sommes au ${e.agence.adresse}, à deux pas du Thabor. Vous pouvez aussi nous appeler au ${e.agence.telephone}.`, qualification: q };

  // 4. Qualification
  q.projet = q.projet ?? projetDepuis(texte);
  q.type = q.type ?? typeDepuis(texte);
  if (!q.budget) q.budget = lireBudget(texte);
  if (!q.financement && conv.messages.length > 2) q.financement = financementDepuis(texte);
  if (!q.delai && q.financement) q.delai = delaiDepuis(texte);

  // Visite demandée sur un bien déjà proposé
  const veutVisiter = /visit|voir|oui|ok|d'accord|volontiers|go|parfait/.test(s);
  const biensProposes = [...conv.messages].reverse().find((m) => m.role === "ia" && m.biens?.length)?.biens;
  if (veutVisiter && biensProposes?.length && !derniere?.creneaux) {
    const bien = e.biens.find((b) => b.id === biensProposes[0])!;
    const slots = creneauxPour(bien.agent_id, bien.id).slice(0, 3);
    const agent = e.agents.find((a) => a.id === bien.agent_id)!;
    return {
      texte: `Avec plaisir ! ${agent.prenom} ${agent.nom} peut vous faire visiter ${typeCourt(bien).replace(/^un |^une /, "le ").replace(/^le maison/, "la maison")}. Voici ses prochains créneaux libres :`,
      creneaux: slots.map((x) => ({ ...x, agent_id: agent.id, bien_id: bien.id })),
      qualification: q,
      statut: "qualifie",
    };
  }

  if (!q.projet) return { texte: "Avec plaisir ! Votre projet, c'est plutôt acheter, louer ou vendre un bien ?", qualification: q };

  if (q.projet === "Vente") {
    return {
      texte: "Bonne nouvelle : vous pouvez obtenir une première estimation en deux minutes, fondée sur les ventes réelles autour de chez vous, sur maisoncorvel.fr/estimation. Souhaitez-vous aussi qu'un conseiller vous rappelle ?",
      qualification: q,
      statut: "qualifie",
    };
  }

  if (!q.budget) {
    return {
      texte: q.projet === "Location" ? "Très bien ! Quel loyer mensuel visez-vous, charges comprises ?" : `Avec plaisir${q.type ? ` : ${q.type.toLowerCase()}, c'est noté` : ""}. Quel budget envisagez-vous pour ce projet ?`,
      qualification: q,
    };
  }
  if (q.projet === "Achat" && !q.financement) {
    return { texte: `${nf.format(q.budget)} €, c'est noté. Votre financement est-il déjà validé par une banque, ou reste-t-il à monter ?`, qualification: q };
  }
  if (!q.delai) {
    return { texte: q.projet === "Location" ? "Et pour quand cherchez-vous ?" : "Merci ! Et pour quand aimeriez-vous avoir emménagé ?", qualification: q };
  }

  const biens = biensPour(e, q);
  if (biens.length) {
    const b = biens[0];
    return {
      texte:
        biens.length > 1
          ? `Merci, j'ai tout ce qu'il faut ! J'ai ${biens.length} biens qui pourraient vous plaire, dont ${typeCourt(b)} de ${b.surface} m² à ${nf.format(b.prix)} €${b.transaction === "location" ? " par mois" : ""}. Voulez-vous en visiter un ?`
          : `Merci ! J'ai ${typeCourt(b)} de ${b.surface} m² à ${nf.format(b.prix)} €${b.transaction === "location" ? " par mois" : ""} qui correspond à votre recherche. Voulez-vous le visiter ?`,
      biens: biens.map((x) => x.id),
      qualification: q,
      statut: "qualifie",
    };
  }
  return {
    texte: "Merci, votre recherche est notée ! Je n'ai pas encore le bien idéal, mais notre recherche automatique compare chaque nouveau bien toutes les heures. Voulez-vous qu'on vous prévienne dès qu'il arrive ?",
    qualification: q,
    statut: "qualifie",
  };
}

export function formatCreneau(iso: string): string {
  const d = new Date(iso);
  const jour = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", timeZone: "Europe/Paris" }).format(d);
  const h = new Intl.DateTimeFormat("fr-FR", { hour: "numeric", minute: "2-digit", timeZone: "Europe/Paris" }).format(d).replace(":", " h ").replace(/ h 00$/, " h");
  return `${jour} à ${h}`;
}

function jourCourt(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", timeZone: "Europe/Paris" }).format(new Date(iso));
}

export const ACCUEIL = "Bonjour ! Je suis l'assistant de Maison Corvel, disponible jour et nuit. Vous cherchez à acheter, à louer, ou à vendre ?";
export const SUGGESTIONS = ["Je cherche un T3 avec balcon", "Je veux louer un appartement", "Combien vaut ma maison ?"];
