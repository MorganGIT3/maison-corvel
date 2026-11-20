// Agents, acheteurs, vendeurs et locataires — tous fictifs.
// Téléphones dans la tranche réservée à la fiction par l'ARCEP (06 39 98 xx xx), e-mails en example.com.
import { LIEUX } from "./lieux.ts";

export interface AgentDemo {
  id: string;
  prenom: string;
  nom: string;
  role: string;
  email: string;
  telephone: string;
  couleur: string;
  specialite: string;
}

export const AGENTS: AgentDemo[] = [
  { id: "elise", prenom: "Élise", nom: "Corvel", role: "Fondatrice · Directrice", email: "elise@maisoncorvel.fr", telephone: "06 39 98 41 12", couleur: "#1F3A2E", specialite: "Maisons et biens de caractère" },
  { id: "thomas", prenom: "Thomas", nom: "Riou", role: "Conseiller immobilier", email: "thomas@maisoncorvel.fr", telephone: "06 39 98 52 27", couleur: "#8E713B", specialite: "Maisons familiales" },
  { id: "ines", prenom: "Inès", nom: "Le Bihan", role: "Conseillère immobilière", email: "ines@maisoncorvel.fr", telephone: "06 39 98 63 48", couleur: "#6E5A7E", specialite: "Appartements et premiers achats" },
  { id: "malo", prenom: "Malo", nom: "Guégan", role: "Gestion locative", email: "malo@maisoncorvel.fr", telephone: "06 39 98 74 05", couleur: "#4A6378", specialite: "Location et gestion" },
];

export type CanalDemo = "telephone" | "sms" | "email";

export interface AccordDemo {
  canal: CanalDemo;
  il_y_a: number; // jours depuis le recueil
  source: string;
  retire_il_y_a?: number;
  retrait_mode?: "lien" | "oral";
  retrait_note?: string;
  retrait_agent?: string;
}

export interface LieuRecherche {
  nom: string;
  court: string;
  lat: number;
  lng: number;
  role: string;
}

export interface RechercheDemo {
  zone:
    | { mode: "quartiers"; quartiers: string[] }
    | { mode: "dessin"; polygone: { lat: number; lng: number }[]; libelle: string };
  types: ("maison" | "appartement")[];
  budget_min?: number;
  budget_max: number;
  surface_min: number;
  pieces_min: number;
  chambres_min: number;
  exterieur: "indifferent" | "souhaite" | "indispensable";
  exterieur_types?: ("jardin" | "terrasse" | "balcon" | "cour" | "loggia")[];
  indispensables: string[];
  bonus: string[];
  delai: string;
  financement: string;
  lieux: LieuRecherche[];
}

export interface AcheteurDemo {
  cle: string;
  civilite: string;
  prenom: string;
  nom: string;
  nom_affiche: string;
  prenoms_message: string; // « Claire, bonjour Thomas »
  email: string;
  telephone: string;
  agent: string;
  source: string;
  projet: string;
  inscrit_il_y_a: number;
  recherche: RechercheDemo;
  accords: AccordDemo[];
}

const L = (id: keyof typeof LIEUX, role: string): LieuRecherche => {
  const l = LIEUX[id];
  return { nom: l.nom, court: l.court, lat: l.lat, lng: l.lng, role };
};

export const ACHETEURS: AcheteurDemo[] = [
  {
    cle: "legall",
    civilite: "M. et Mme",
    prenom: "Claire",
    nom: "Le Gall",
    nom_affiche: "Claire & Thomas Le Gall",
    prenoms_message: "Claire, bonjour Thomas",
    email: "claire.legall@example.com",
    telephone: "06 39 98 11 02",
    agent: "elise",
    source: "Inscription en agence",
    projet: "Couple avec deux enfants (9 et 12 ans). Thomas est muté à Rennes au printemps : ils veulent une maison avec jardin près du collège Anne de Bretagne, où leur aînée entre en septembre.",
    inscrit_il_y_a: 41,
    recherche: {
      zone: {
        mode: "dessin",
        libelle: "Thabor, Saint-Hélier et Sévigné",
        polygone: [
          { lat: 48.1222, lng: -1.6745 },
          { lat: 48.1225, lng: -1.661 },
          { lat: 48.115, lng: -1.6545 },
          { lat: 48.106, lng: -1.656 },
          { lat: 48.103, lng: -1.669 },
          { lat: 48.1085, lng: -1.677 },
          { lat: 48.1165, lng: -1.679 },
        ],
      },
      types: ["maison"],
      budget_min: 550000,
      budget_max: 700000,
      surface_min: 120,
      pieces_min: 5,
      chambres_min: 4,
      exterieur: "indispensable",
      exterieur_types: ["jardin"],
      indispensables: ["4 chambres", "Jardin", "Moins de 10 min à pied du collège Anne de Bretagne"],
      bonus: ["Garage", "Cheminée", "Exposition sud"],
      delai: "Avant la rentrée 2027",
      financement: "Prêt accordé en principe, apport de 180 000 €",
      lieux: [L("anne_de_bretagne", "École de leur fille"), L("thabor", "Promenades du week-end")],
    },
    accords: [
      { canal: "email", il_y_a: 41, source: "Inscription en agence" },
      { canal: "sms", il_y_a: 41, source: "Inscription en agence" },
    ],
  },
  {
    cle: "benali",
    civilite: "Mme",
    prenom: "Sarah",
    nom: "Benali",
    nom_affiche: "Sarah Benali",
    prenoms_message: "Sarah",
    email: "sarah.benali@example.com",
    telephone: "06 39 98 12 37",
    agent: "ines",
    source: "Inscription sur le site",
    projet: "Premier achat. Contrôleuse de gestion dans un bureau près de la gare, elle télétravaille deux jours par semaine et veut une pièce pour son bureau.",
    inscrit_il_y_a: 66,
    recherche: {
      zone: { mode: "quartiers", quartiers: ["Centre historique", "Colombier – Gare", "Sud-Gare – Sainte-Thérèse", "Saint-Martin"] },
      types: ["appartement"],
      budget_max: 295000,
      surface_min: 55,
      pieces_min: 3,
      chambres_min: 2,
      exterieur: "indispensable",
      exterieur_types: ["balcon", "terrasse"],
      indispensables: ["2 chambres", "Extérieur (balcon ou terrasse)", "Proche métro"],
      bonus: ["Ascenseur", "Parking"],
      delai: "Dès que possible",
      financement: "Accord de principe de sa banque, 20 000 € d'apport",
      lieux: [L("gare", "Son bureau")],
    },
    accords: [
      { canal: "email", il_y_a: 66, source: "Inscription sur le site" },
      { canal: "sms", il_y_a: 66, source: "Inscription sur le site" },
    ],
  },
  {
    cle: "prigent",
    civilite: "M. et Mme",
    prenom: "Julien",
    nom: "Prigent",
    nom_affiche: "Julien & Marie Prigent",
    prenoms_message: "Julien, bonjour Marie",
    email: "julien.prigent@example.com",
    telephone: "06 39 98 13 54",
    agent: "elise",
    source: "Recommandation",
    projet: "Illustrateurs indépendants, ils cherchent un lieu de vie avec un vrai atelier lumineux, et vont souvent à Paris en train.",
    inscrit_il_y_a: 92,
    recherche: {
      zone: { mode: "quartiers", quartiers: ["Sud-Gare – Sainte-Thérèse", "Cleunay – Arsenal-Redon", "Bourg-l'Évêque – La Touche", "Colombier – Gare"] },
      types: ["maison", "appartement"],
      budget_max: 600000,
      surface_min: 100,
      pieces_min: 4,
      chambres_min: 2,
      exterieur: "indispensable",
      exterieur_types: ["jardin", "cour", "terrasse"],
      indispensables: ["Atelier lumineux", "Extérieur"],
      bonus: ["Verrière", "Gare à moins de 15 min"],
      delai: "Dans les 6 mois",
      financement: "Vente de leur appartement nantais en cours",
      lieux: [L("gare", "Trains pour Paris")],
    },
    accords: [{ canal: "email", il_y_a: 92, source: "Inscription en agence" }],
  },
  {
    cle: "morel",
    civilite: "M.",
    prenom: "Antoine",
    nom: "Morel",
    nom_affiche: "Antoine Morel",
    prenoms_message: "Antoine",
    email: "antoine.morel@example.com",
    telephone: "06 39 98 14 81",
    agent: "elise",
    source: "Inscription sur le site",
    projet: "Directeur financier muté de Paris, il veut un appartement de caractère au centre, à pied de son bureau près de République.",
    inscrit_il_y_a: 23,
    recherche: {
      zone: { mode: "quartiers", quartiers: ["Centre historique", "Thabor"] },
      types: ["appartement"],
      budget_max: 650000,
      surface_min: 90,
      pieces_min: 3,
      chambres_min: 2,
      exterieur: "souhaite",
      exterieur_types: ["balcon", "terrasse"],
      indispensables: ["Cachet de l'ancien", "Ascenseur"],
      bonus: ["Balcon", "Cave"],
      delai: "Avant février",
      financement: "Sans condition de prêt",
      lieux: [L("republique", "Son bureau")],
    },
    accords: [
      { canal: "email", il_y_a: 23, source: "Inscription sur le site" },
      { canal: "telephone", il_y_a: 23, source: "Inscription sur le site" },
    ],
  },
  {
    cle: "kerbrat",
    civilite: "M. et Mme",
    prenom: "Nolwenn",
    nom: "Kerbrat",
    nom_affiche: "Nolwenn & Yannick Kerbrat",
    prenoms_message: "Nolwenn, bonjour Yannick",
    email: "nolwenn.kerbrat@example.com",
    telephone: "06 39 98 15 26",
    agent: "thomas",
    source: "Inscription en agence",
    projet: "Trois enfants, l'aîné entre au lycée Chateaubriand. Ils veulent une maison avec quatre chambres, un jardin et un garage pour les vélos.",
    inscrit_il_y_a: 51,
    recherche: {
      zone: { mode: "quartiers", quartiers: ["Maurepas – Patton", "Longs-Champs – Beaulieu", "Sévigné – Jeanne d'Arc", "Francisco Ferrer – Poterie"] },
      types: ["maison"],
      budget_max: 530000,
      surface_min: 110,
      pieces_min: 5,
      chambres_min: 4,
      exterieur: "indispensable",
      exterieur_types: ["jardin"],
      indispensables: ["4 chambres", "Jardin", "Garage"],
      bonus: ["Parc des Gayeulles à pied", "Lycée Chateaubriand accessible"],
      delai: "Dans les 3 mois",
      financement: "Prêt accordé, vente de leur maison signée",
      lieux: [L("chateaubriand", "Lycée de leur fils"), L("gayeulles", "Sport du week-end")],
    },
    accords: [
      { canal: "email", il_y_a: 51, source: "Inscription en agence" },
      { canal: "sms", il_y_a: 51, source: "Inscription en agence" },
      { canal: "telephone", il_y_a: 51, source: "Inscription en agence" },
    ],
  },
  {
    cle: "hamon",
    civilite: "M.",
    prenom: "Paul",
    nom: "Hamon",
    nom_affiche: "Paul Hamon",
    prenoms_message: "Paul",
    email: "paul.hamon@example.com",
    telephone: "06 39 98 16 93",
    agent: "ines",
    source: "Inscription sur le site",
    projet: "Investisseur : un deuxième bien à louer, petite surface proche des transports, rentabilité brute visée autour de 5 %.",
    inscrit_il_y_a: 17,
    recherche: {
      zone: { mode: "quartiers", quartiers: ["Centre historique", "Saint-Martin", "Villejean – Beauregard", "Colombier – Gare", "Sud-Gare – Sainte-Thérèse"] },
      types: ["appartement"],
      budget_max: 230000,
      surface_min: 25,
      pieces_min: 1,
      chambres_min: 0,
      exterieur: "indifferent",
      indispensables: ["Proche métro", "Rentabilité autour de 5 %"],
      bonus: ["Extérieur", "Faibles charges"],
      delai: "Dans l'année",
      financement: "Prêt investisseur validé",
      lieux: [],
    },
    accords: [{ canal: "email", il_y_a: 17, source: "Inscription sur le site" }],
  },
  {
    cle: "durand",
    civilite: "Mme et M.",
    prenom: "Camille",
    nom: "Durand",
    nom_affiche: "Camille Durand & Hugo Lefèvre",
    prenoms_message: "Camille, bonjour Hugo",
    email: "camille.durand@example.com",
    telephone: "06 39 98 17 40",
    agent: "thomas",
    source: "Inscription sur le site",
    projet: "Jeune couple, premier enfant attendu en mars. Un appartement familial ou une petite maison avec trois chambres.",
    inscrit_il_y_a: 133,
    recherche: {
      zone: { mode: "quartiers", quartiers: ["Francisco Ferrer – Poterie", "Sud-Gare – Sainte-Thérèse", "Colombier – Gare"] },
      types: ["appartement", "maison"],
      budget_max: 400000,
      surface_min: 75,
      pieces_min: 4,
      chambres_min: 3,
      exterieur: "souhaite",
      exterieur_types: ["balcon", "terrasse", "jardin"],
      indispensables: ["3 chambres", "Proche école"],
      bonus: ["Parking", "Ascenseur"],
      delai: "Avant l'été",
      financement: "Simulation bancaire en cours",
      lieux: [L("gare", "Travail de Hugo")],
    },
    accords: [
      { canal: "email", il_y_a: 133, source: "Inscription sur le site" },
      { canal: "sms", il_y_a: 133, source: "Inscription sur le site" },
    ],
  },
  {
    cle: "tanguy",
    civilite: "M. et Mme",
    prenom: "Sylvie",
    nom: "Tanguy",
    nom_affiche: "Sylvie & Marc Tanguy",
    prenoms_message: "Sylvie, bonjour Marc",
    email: "sylvie.tanguy@example.com",
    telephone: "06 39 98 18 62",
    agent: "ines",
    source: "Inscription en agence",
    projet: "Jeunes retraités, ils quittent leur maison de Cesson pour un appartement de plain-pied ou avec ascenseur, près des commerces.",
    inscrit_il_y_a: 354,
    recherche: {
      zone: { mode: "quartiers", quartiers: ["Centre historique", "Thabor", "Sévigné – Jeanne d'Arc", "Colombier – Gare"] },
      types: ["appartement"],
      budget_max: 450000,
      surface_min: 70,
      pieces_min: 3,
      chambres_min: 2,
      exterieur: "souhaite",
      exterieur_types: ["terrasse", "jardin", "balcon"],
      indispensables: ["Plain-pied ou ascenseur", "Commerces à pied"],
      bonus: ["Terrasse", "Parking"],
      delai: "Dans les 6 mois",
      financement: "Sans prêt (vente de leur maison)",
      lieux: [L("sainte_anne", "Commerces"), L("lices", "Marché du samedi")],
    },
    accords: [
      { canal: "telephone", il_y_a: 354, source: "Inscription en agence" },
      { canal: "email", il_y_a: 354, source: "Inscription en agence" },
    ],
  },
  {
    cle: "haddad",
    civilite: "Mme et M.",
    prenom: "Inès",
    nom: "Haddad",
    nom_affiche: "Inès & Karim Haddad",
    prenoms_message: "Inès, bonjour Karim",
    email: "ines.haddad@example.com",
    telephone: "06 39 98 19 15",
    agent: "elise",
    source: "Inscription sur le site",
    projet: "Ingénieurs sur le campus de Beaulieu, ils veulent une maison contemporaine avec un bureau pour le télétravail de Karim.",
    inscrit_il_y_a: 8,
    recherche: {
      zone: { mode: "quartiers", quartiers: ["Longs-Champs – Beaulieu", "Maurepas – Patton", "Sévigné – Jeanne d'Arc"] },
      types: ["maison"],
      budget_max: 720000,
      surface_min: 130,
      pieces_min: 5,
      chambres_min: 4,
      exterieur: "indispensable",
      exterieur_types: ["jardin"],
      indispensables: ["Moins de 10 min du campus de Beaulieu", "Bureau", "Jardin"],
      bonus: ["Architecture contemporaine", "Pompe à chaleur"],
      delai: "Dans les 3 mois",
      financement: "Prêt accordé",
      lieux: [L("beaulieu", "Leur travail")],
    },
    accords: [
      { canal: "email", il_y_a: 8, source: "Inscription sur le site" },
      { canal: "sms", il_y_a: 8, source: "Inscription sur le site" },
    ],
  },
  {
    cle: "robin",
    civilite: "Mme",
    prenom: "Gaëlle",
    nom: "Robin",
    nom_affiche: "Gaëlle Robin",
    prenoms_message: "Gaëlle",
    email: "gaelle.robin@example.com",
    telephone: "06 39 98 20 77",
    agent: "ines",
    source: "Inscription en agence",
    projet: "Avec sa fille de 6 ans, elle cherche un trois-pièces avec extérieur près du canal, pour se promener aux prairies Saint-Martin.",
    inscrit_il_y_a: 36,
    recherche: {
      zone: {
        mode: "dessin",
        libelle: "Saint-Martin, canal et bords de Vilaine",
        polygone: [
          { lat: 48.1268, lng: -1.6845 },
          { lat: 48.125, lng: -1.67 },
          { lat: 48.1185, lng: -1.6705 },
          { lat: 48.1125, lng: -1.679 },
          { lat: 48.1065, lng: -1.688 },
          { lat: 48.105, lng: -1.704 },
          { lat: 48.1135, lng: -1.7075 },
          { lat: 48.1215, lng: -1.6985 },
        ],
      },
      types: ["appartement"],
      budget_max: 330000,
      surface_min: 60,
      pieces_min: 3,
      chambres_min: 2,
      exterieur: "indispensable",
      exterieur_types: ["terrasse", "balcon", "jardin"],
      indispensables: ["2 chambres", "Extérieur"],
      bonus: ["Bords de l'eau", "Ascenseur"],
      delai: "Dans les 4 mois",
      financement: "Accord de principe, 35 000 € d'apport",
      lieux: [L("prairies", "Promenades avec sa fille")],
    },
    accords: [
      { canal: "sms", il_y_a: 36, source: "Inscription en agence" },
      { canal: "email", il_y_a: 36, source: "Inscription en agence", retire_il_y_a: 10, retrait_mode: "oral", retrait_note: "Préfère les SMS, ne veut plus recevoir d'e-mails.", retrait_agent: "ines" },
    ],
  },
  {
    cle: "lucas",
    civilite: "M.",
    prenom: "Pierre",
    nom: "Lucas",
    nom_affiche: "Pierre Lucas",
    prenoms_message: "Pierre",
    email: "pierre.lucas@example.com",
    telephone: "06 39 98 21 34",
    agent: "ines",
    source: "Inscription sur le site",
    projet: "Interne en médecine au CHU Pontchaillou, il veut acheter plutôt que louer, à quelques minutes à pied de l'hôpital.",
    inscrit_il_y_a: 79,
    recherche: {
      zone: { mode: "quartiers", quartiers: ["Villejean – Beauregard", "Bourg-l'Évêque – La Touche", "Saint-Martin"] },
      types: ["appartement"],
      budget_max: 215000,
      surface_min: 50,
      pieces_min: 2,
      chambres_min: 1,
      exterieur: "souhaite",
      exterieur_types: ["balcon"],
      indispensables: ["Moins de 10 min à pied du CHU"],
      bonus: ["Balcon", "Ascenseur"],
      delai: "Dans les 2 mois",
      financement: "Prêt jeune médecin accordé",
      lieux: [L("chu", "Son travail")],
    },
    accords: [
      { canal: "email", il_y_a: 79, source: "Inscription sur le site" },
      { canal: "sms", il_y_a: 79, source: "Inscription sur le site" },
    ],
  },
  {
    cle: "martin",
    civilite: "Mme",
    prenom: "Élodie",
    nom: "Martin",
    nom_affiche: "Élodie Martin",
    prenoms_message: "Élodie",
    email: "elodie.martin@example.com",
    telephone: "06 39 98 22 58",
    agent: "thomas",
    source: "Inscription sur le site",
    projet: "Infirmière, deux enfants. Elle rêve d'une maison avec jardin dans Rennes même, avec un budget serré.",
    inscrit_il_y_a: 155,
    recherche: {
      zone: { mode: "quartiers", quartiers: ["Cleunay – Arsenal-Redon", "Bréquigny – Champs-Manceaux", "Le Blosne", "Francisco Ferrer – Poterie", "Maurepas – Patton"] },
      types: ["maison"],
      budget_max: 380000,
      surface_min: 80,
      pieces_min: 4,
      chambres_min: 3,
      exterieur: "indispensable",
      exterieur_types: ["jardin"],
      indispensables: ["Jardin", "3 chambres"],
      bonus: ["Stationnement"],
      delai: "Dans l'année",
      financement: "Prêt à taux zéro étudié",
      lieux: [],
    },
    accords: [{ canal: "email", il_y_a: 155, source: "Inscription sur le site" }],
  },
];

export interface VendeurDemo {
  cle: string;
  civilite: string;
  prenom: string;
  nom: string;
  nom_affiche: string;
  email: string;
  telephone: string;
  adresse: string;
  agent: string;
  source: string;
  projet: string;
  particulier: boolean;
  accords: AccordDemo[];
  depuis: number;
}

export const VENDEURS: VendeurDemo[] = [
  { cle: "delaunay", civilite: "M. et Mme", prenom: "Hélène", nom: "Delaunay", nom_affiche: "Hélène & Marc Delaunay", email: "helene.delaunay@example.com", telephone: "06 39 98 31 10", adresse: "9 rue Alphonse Guérin, 35000 Rennes", agent: "elise", source: "Mandat exclusif", projet: "Vendent la maison familiale (MC-2401) pour s'installer à Saint-Malo.", particulier: false, depuis: 38, accords: [{ canal: "email", il_y_a: 38, source: "Signature du mandat" }, { canal: "sms", il_y_a: 38, source: "Signature du mandat" }, { canal: "telephone", il_y_a: 38, source: "Signature du mandat" }] },
  { cle: "chauvel", civilite: "M.", prenom: "Bertrand", nom: "Chauvel", nom_affiche: "Bertrand Chauvel", email: "bertrand.chauvel@example.com", telephone: "06 39 98 32 44", adresse: "7 rue Le Bastard, 35000 Rennes", agent: "elise", source: "Mandat exclusif", projet: "Vend l'appartement haussmannien hérité de sa mère (MC-2402).", particulier: false, depuis: 21, accords: [{ canal: "email", il_y_a: 21, source: "Signature du mandat" }] },
  { cle: "garnier", civilite: "Mme", prenom: "Sophie", nom: "Garnier", nom_affiche: "Sophie Garnier", email: "sophie.garnier@example.com", telephone: "06 39 98 33 71", adresse: "9 rue du Puits Mauger, 35000 Rennes", agent: "elise", source: "Mandat exclusif", projet: "Architecte, vend le loft qu'elle a réhabilité (MC-2407) pour un projet à Lyon.", particulier: false, depuis: 15, accords: [{ canal: "email", il_y_a: 15, source: "Signature du mandat" }, { canal: "sms", il_y_a: 15, source: "Signature du mandat" }] },
  { cle: "kervella", civilite: "Mme", prenom: "Anne", nom: "Kervella", nom_affiche: "Anne Kervella", email: "anne.kervella@example.com", telephone: "06 39 98 39 14", adresse: "41 rue de Paris, 35000 Rennes", agent: "elise", source: "Mandat simple", projet: "Vend l'appartement familial face au Thabor (MC-2409) depuis le départ des enfants.", particulier: false, depuis: 19, accords: [{ canal: "email", il_y_a: 19, source: "Signature du mandat" }, { canal: "telephone", il_y_a: 19, source: "Signature du mandat" }] },
  { cle: "hervouet", civilite: "M.", prenom: "Julien", nom: "Hervouet", nom_affiche: "Julien Hervouet", email: "julien.hervouet@example.com", telephone: "06 39 98 39 57", adresse: "22 boulevard de la Tour d'Auvergne, 35000 Rennes", agent: "ines", source: "Mandat simple", projet: "Vend son T3 du Colombier (MC-2403) pour acheter une maison à Cesson-Sévigné.", particulier: false, depuis: 12, accords: [{ canal: "email", il_y_a: 12, source: "Signature du mandat" }, { canal: "sms", il_y_a: 12, source: "Signature du mandat" }] },
  { cle: "leroux", civilite: "M. et Mme", prenom: "Pascal", nom: "Le Roux", nom_affiche: "Famille Le Roux", email: "pascal.leroux@example.com", telephone: "06 39 98 34 06", adresse: "79 rue de Fougères, 35700 Rennes", agent: "thomas", source: "Mandat exclusif", projet: "Vendent la maison familiale (MC-2413), les enfants sont partis.", particulier: false, depuis: 29, accords: [{ canal: "email", il_y_a: 29, source: "Signature du mandat" }, { canal: "telephone", il_y_a: 29, source: "Signature du mandat" }] },
  { cle: "perrin", civilite: "Mme", prenom: "Nathalie", nom: "Perrin", nom_affiche: "Nathalie Perrin", email: "nathalie.perrin@example.com", telephone: "06 39 98 35 93", adresse: "40 avenue des Buttes de Coësmes, 35700 Rennes", agent: "elise", source: "Mandat exclusif", projet: "Vend la maison d'architecte (MC-2416) avant un départ à l'étranger.", particulier: false, depuis: 17, accords: [{ canal: "email", il_y_a: 17, source: "Signature du mandat" }, { canal: "sms", il_y_a: 17, source: "Signature du mandat" }] },
  { cle: "lemoine", civilite: "M.", prenom: "Gérard", nom: "Lemoine", nom_affiche: "Gérard Lemoine", email: "gerard.lemoine@example.com", telephone: "06 39 98 36 28", adresse: "58 rue Saint-Hélier, 35000 Rennes", agent: "elise", source: "Annonce de particulier repérée", projet: "Vend seul sa maison bourgeoise (MC-A01). Aucun accord de contact : uniquement un courrier possible.", particulier: true, depuis: 4, accords: [] },
  { cle: "rolland", civilite: "Mme", prenom: "Annick", nom: "Rolland", nom_affiche: "Annick Rolland", email: "annick.rolland@example.com", telephone: "06 39 98 37 52", adresse: "120 rue de Redon, 35000 Rennes", agent: "thomas", source: "Annonce de particulier repérée", projet: "Vend seule sa maison de ville rénovée (MC-A03). Aucun accord de contact.", particulier: true, depuis: 3, accords: [] },
  { cle: "lecorre", civilite: "M.", prenom: "Yann", nom: "Le Corre", nom_affiche: "Yann Le Corre", email: "yann.lecorre@example.com", telephone: "06 39 98 38 19", adresse: "38 rue de Vern, 35200 Rennes", agent: "thomas", source: "Estimation en ligne", projet: "A estimé sa maison sur notre site (MC-A06) et accepté d'être recontacté par SMS uniquement.", particulier: true, depuis: 40, accords: [{ canal: "sms", il_y_a: 40, source: "Estimation en ligne" }] },
];

export interface LocataireDemo {
  cle: string;
  civilite: string;
  prenom: string;
  nom: string;
  nom_affiche: string;
  email: string;
  telephone: string;
  bien: string;
  agent: string;
  depuis: number;
  accords: AccordDemo[];
}

export const LOCATAIRES: LocataireDemo[] = [
  { cle: "martinl", civilite: "Mme", prenom: "Léa", nom: "Martin", nom_affiche: "Léa Martin", email: "lea.martin@example.com", telephone: "06 39 98 41 30", bien: "MC-L02", agent: "malo", depuis: 6, accords: [{ canal: "email", il_y_a: 6, source: "Dépôt de dossier" }] },
  { cle: "petit", civilite: "M.", prenom: "Hugo", nom: "Petit", nom_affiche: "Hugo Petit", email: "hugo.petit@example.com", telephone: "06 39 98 42 66", bien: "MC-L01", agent: "malo", depuis: 4, accords: [{ canal: "email", il_y_a: 4, source: "Dépôt de dossier" }] },
  { cle: "roux", civilite: "Mme et M.", prenom: "Amandine", nom: "Roux", nom_affiche: "Amandine Roux & Kevin Bernard", email: "amandine.roux@example.com", telephone: "06 39 98 43 02", bien: "MC-L03", agent: "malo", depuis: 3, accords: [{ canal: "email", il_y_a: 3, source: "Dépôt de dossier" }, { canal: "sms", il_y_a: 3, source: "Dépôt de dossier" }] },
  { cle: "leclerc", civilite: "M.", prenom: "Thomas", nom: "Leclerc", nom_affiche: "Thomas Leclerc", email: "thomas.leclerc@example.com", telephone: "06 39 98 44 47", bien: "MC-L04", agent: "malo", depuis: 2, accords: [{ canal: "email", il_y_a: 2, source: "Dépôt de dossier" }] },
  { cle: "garcia", civilite: "Mme", prenom: "Inès", nom: "Garcia", nom_affiche: "Inès Garcia", email: "ines.garcia@example.com", telephone: "06 39 98 45 83", bien: "MC-L05", agent: "malo", depuis: 5, accords: [{ canal: "email", il_y_a: 5, source: "Dépôt de dossier" }] },
  { cle: "lemaire", civilite: "M.", prenom: "Mathis", nom: "Lemaire", nom_affiche: "Mathis Lemaire", email: "mathis.lemaire@example.com", telephone: "06 39 98 46 19", bien: "MC-L02", agent: "malo", depuis: 1, accords: [{ canal: "email", il_y_a: 1, source: "Dépôt de dossier" }] },
];
