// Réglages de l'agence fictive, textes d'accord et modèles de messages.
import type { Agence } from "../lib/types.ts";

export const AGENCE_INITIALE: Agence = {
  nom: "Maison Corvel Immobilier",
  slogan: "Le bon bien, au bon moment",
  adresse: "18 rue Saint-Melaine",
  ville: "35000 Rennes",
  telephone: "02 61 91 24 30",
  email: "bonjour@maisoncorvel.fr",
  site: "maisoncorvel.fr",
  carte_pro: "CPI 3502 2026 000 000 418",
  horaires: "Du lundi au samedi, 9 h – 19 h",
  seuil_message: 80,
  textes_accord: {
    version: "2026-09",
    intro:
      "Maison Corvel Immobilier, agence immobilière à Rennes, souhaite vous contacter pour vous proposer des biens qui correspondent à votre recherche, vous tenir informé(e) du marché et vous présenter ses services de vente, d'estimation et de location.",
    canaux: {
      telephone: "J'accepte d'être appelé(e) par Maison Corvel Immobilier.",
      sms: "J'accepte de recevoir des SMS de Maison Corvel Immobilier.",
      email: "J'accepte de recevoir des e-mails de Maison Corvel Immobilier.",
    },
    choix: "Vous êtes libre d'accepter ou de refuser, canal par canal. Sans case cochée, nous ne vous contacterons pas.",
    duree: "Votre accord est valable 12 mois à compter d'aujourd'hui, puis il expire automatiquement.",
    retrait:
      "Vous pouvez le retirer à tout moment, en un clic grâce au lien présent dans chacun de nos messages, ou simplement en nous le disant (par téléphone ou en agence).",
    preuve: "Nous conservons la preuve de votre choix (texte affiché, date, heure et canal) pendant 3 ans.",
  },
  modeles: {
    ton: "Chaleureux, précis et sobre. Vouvoiement. Deux à quatre paragraphes courts, pas de superlatifs creux ni d'émojis.",
    signature: "{prenom} {nom}\n{role} · Maison Corvel Immobilier\n{telephone}",
    sms: "Bonjour {prenom}, {resume}. Photos et visite : {lien} — {agent}, Maison Corvel",
    objet: "{type} {exterieur}, à {minutes} min de {lieu}",
    courrier:
      "Madame, Monsieur,\n\nVotre bien a retenu notre attention. Plusieurs acquéreurs que nous accompagnons recherchent précisément dans votre secteur…",
  },
};

export function texteAccord(a: Agence, canal: "telephone" | "sms" | "email"): string {
  const t = a.textes_accord;
  return [t.intro, t.canaux[canal], t.choix, t.duree, t.retrait, t.preuve].join(" ");
}
