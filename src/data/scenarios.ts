// Scénarios de démonstration : agenda, dossiers locataires, conversations du widget, estimations reçues.
// Les dates sont relatives à aujourd'hui (jour 0) et recalées à chaque ouverture de l'application.
import type { ChampPiece, TypePiece } from "../lib/types.ts";

export interface RdvDemo {
  jour: number;
  debut: string;
  duree: number; // minutes
  type: "visite" | "estimation" | "signature_compromis" | "signature_acte" | "rendez_vous" | "etat_des_lieux";
  titre: string;
  agent: string;
  bien?: string;
  acheteur?: string; // clé client
  contact?: string;
  lieu?: string;
  notes?: string;
  notes_dictees?: string;
  statut?: "a_confirmer" | "prevu" | "effectue";
  source?: "agent" | "page_bien" | "widget";
}

export const AGENDA: RdvDemo[] = [
  // ── Aujourd'hui ──
  { jour: 0, debut: "09:30", duree: 45, type: "visite", titre: "Visite · Grand appartement face au Thabor", agent: "elise", bien: "MC-2409", acheteur: "morel" },
  { jour: 0, debut: "11:00", duree: 60, type: "estimation", titre: "Estimation · maison de M. Le Moal", agent: "thomas", contact: "Jean-Yves Le Moal", lieu: "54 boulevard de la Duchesse Anne", notes: "Demande reçue par le site. Maison de 1965, 140 m², à estimer pour une vente au printemps." },
  { jour: 0, debut: "14:00", duree: 45, type: "visite", titre: "Visite · Maison familiale, rue de Fougères", agent: "thomas", bien: "MC-2413", acheteur: "kerbrat" },
  { jour: 0, debut: "16:30", duree: 60, type: "signature_compromis", titre: "Signature du compromis · T2 rue d'Antrain", agent: "ines", bien: "MC-2406", lieu: "Étude notariale, place de Bretagne", notes: "Acquéreurs : M. et Mme Rivière. Prix : 201 000 €." },
  { jour: 0, debut: "18:00", duree: 45, type: "etat_des_lieux", titre: "État des lieux d'entrée · T3 rue Paul Bert", agent: "malo", bien: "MC-L04", contact: "Nouveaux locataires" },
  // ── Visites passées (notes dictées par les agents) ──
  { jour: -1, debut: "15:00", duree: 45, type: "visite", titre: "Visite · Maison de ville en pierre", agent: "elise", bien: "MC-2401", acheteur: "legall", statut: "effectue", notes_dictees: "Ils ont adoré le jardin et la lumière du séjour. Le prix les inquiète, ils sont à 700 000 euros maximum. Ils veulent revenir avec un artisan pour chiffrer la salle de bains." },
  { jour: -2, debut: "10:30", duree: 60, type: "visite", titre: "Visite · Loft de l'ancienne imprimerie", agent: "elise", bien: "MC-2407", acheteur: "prigent", statut: "effectue", notes_dictees: "Coup de cœur pour la verrière et la cour. L'atelier est parfait pour leur travail. Ils pensent faire une offre autour de 600 000 euros d'ici lundi." },
  { jour: -3, debut: "17:00", duree: 45, type: "visite", titre: "Visite · Haussmannien rue Le Bastard", agent: "elise", bien: "MC-2402", acheteur: "morel", statut: "effectue", notes_dictees: "Très séduit par les volumes et le balcon. Il trouve la cuisine à refaire. Il demande une deuxième visite avec sa compagne samedi." },
  { jour: -4, debut: "11:00", duree: 45, type: "visite", titre: "Visite · Maison familiale, rue de Fougères", agent: "thomas", bien: "MC-2413", contact: "M. et Mme Caradec", statut: "effectue", notes_dictees: "Famille de quatre, ils trouvent la maison très bien entretenue. Les chambres de l'étage sont un peu petites pour eux. Pas d'offre pour l'instant." },
  { jour: -6, debut: "14:30", duree: 60, type: "visite", titre: "Visite · Maison d'architecte à Beaulieu", agent: "elise", bien: "MC-2416", acheteur: "haddad", statut: "effectue", notes_dictees: "Ils ont été bluffés par les baies vitrées et le jardin. Le bureau du rez-de-chaussée colle parfaitement avec le télétravail de Karim. Ils veulent faire une offre au prix cette semaine." },
  { jour: -8, debut: "18:00", duree: 45, type: "visite", titre: "Visite · Maison de ville en pierre", agent: "elise", bien: "MC-2401", contact: "Mme Bertin", statut: "effectue", notes_dictees: "Elle a trouvé la maison superbe mais trop grande pour elle seule. Elle cherche finalement plus petit. Elle recommandera le bien à des amis." },
  { jour: -9, debut: "12:15", duree: 45, type: "visite", titre: "Visite · Grand appartement face au Thabor", agent: "elise", bien: "MC-2409", contact: "M. Fabre", statut: "effectue", notes_dictees: "Il adore la vue sur le parc. Il hésite à cause de l'absence de terrasse. Il attend la vente de son appartement à Nantes." },
  { jour: -10, debut: "16:00", duree: 45, type: "visite", titre: "Visite · T3 avec terrasse au Colombier", agent: "ines", bien: "MC-2403", acheteur: "benali", statut: "effectue", notes_dictees: "Elle aime beaucoup la terrasse et le calme. Elle trouve la chambre principale un peu sombre. Elle doit revoir son budget avec sa banque." },
  // ── À venir ──
  { jour: 1, debut: "10:00", duree: 45, type: "visite", titre: "2e visite · Haussmannien rue Le Bastard", agent: "elise", bien: "MC-2402", acheteur: "morel", notes: "Avec sa compagne." },
  { jour: 1, debut: "14:00", duree: 45, type: "visite", titre: "Visite · Maison avec jardin près du canal", agent: "thomas", bien: "MC-2410", acheteur: "robin" },
  { jour: 2, debut: "11:00", duree: 45, type: "visite", titre: "Visite · Maison contemporaine, Poterie", agent: "thomas", bien: "MC-2404", acheteur: "kerbrat" },
  { jour: 2, debut: "16:00", duree: 45, type: "visite", titre: "Visite · T3 rénové avec terrasse", agent: "ines", bien: "MC-2403", contact: "Lucie Ferrand", source: "widget", statut: "a_confirmer", notes: "Réservée la nuit dernière via le widget du site." },
  { jour: 3, debut: "09:30", duree: 60, type: "estimation", titre: "Estimation · maison rue de Vern", agent: "elise", contact: "Morgane Tessier", lieu: "6 rue de Vern" },
  { jour: 3, debut: "15:00", duree: 45, type: "visite", titre: "Visite · T3 neuf près de la Vilaine", agent: "ines", bien: "MC-2411", acheteur: "tanguy" },
  { jour: 4, debut: "17:30", duree: 45, type: "visite", titre: "Visite · T3 avec balcon près du CHU", agent: "ines", bien: "MC-2415", acheteur: "lucas", source: "page_bien" },
  { jour: 6, debut: "15:00", duree: 45, type: "visite", titre: "Visite · T3 avec balcon et parking", agent: "malo", bien: "MC-L02", contact: "Léa Martin" },
  { jour: 8, debut: "10:00", duree: 90, type: "signature_acte", titre: "Signature de l'acte · Studio place des Lices", agent: "ines", bien: "MC-2414", lieu: "Étude notariale, place de Bretagne" },
];

export interface PieceDemo {
  nom: string;
  type: TypePiece;
  libelle: string;
  statut: "ok" | "alerte" | "info" | "a_analyser";
  champs: ChampPiece[];
  remarque?: string;
  apercu: string;
}

export interface DossierDemo {
  locataire: string;
  bien: string;
  il_y_a: number;
  statut: "a_analyser" | "complet" | "a_completer" | "alerte";
  revenus?: number;
  synthese?: string;
  pieces: PieceDemo[];
}

const paie = (employeur: string, periode: string, brut: string, net: string, entree: string, alerte = false): ChampPiece[] => [
  { label: "Employeur", valeur: employeur, alerte },
  { label: "Période", valeur: periode },
  { label: "Salaire brut", valeur: brut },
  { label: "Net à payer", valeur: net, alerte },
  { label: "Date d'entrée", valeur: entree },
];

export const DOSSIERS: DossierDemo[] = [
  {
    locataire: "martinl",
    bien: "MC-L02",
    il_y_a: 6,
    statut: "complet",
    revenus: 2905,
    synthese:
      "Les pièces sont cohérentes entre elles : même employeur sur les trois bulletins et le contrat, salaire stable, revenu fiscal en ligne avec les bulletins. Taux d'effort de 33 % pour un loyer de 960 €.",
    pieces: [
      { nom: "bulletin-septembre-2026.pdf", type: "fiche_paie", libelle: "Bulletin de salaire · septembre", statut: "ok", apercu: "paie", champs: paie("Centre de soins Ar Mor", "Septembre 2026", "3 710,00 €", "2 912,40 €", "01/03/2021") },
      { nom: "bulletin-octobre-2026.pdf", type: "fiche_paie", libelle: "Bulletin de salaire · octobre", statut: "ok", apercu: "paie", champs: paie("Centre de soins Ar Mor", "Octobre 2026", "3 710,00 €", "2 898,15 €", "01/03/2021") },
      { nom: "avis-imposition-2026.pdf", type: "avis_imposition", libelle: "Avis d'impôt 2026 (revenus 2025)", statut: "ok", apercu: "impots", champs: [{ label: "Revenu fiscal de référence", valeur: "33 480 €" }, { label: "Revenus déclarés", valeur: "37 200 €" }, { label: "Nombre de parts", valeur: "1" }] },
      { nom: "contrat-cdi.pdf", type: "contrat_travail", libelle: "Contrat de travail · CDI", statut: "ok", apercu: "contrat", champs: [{ label: "Employeur", valeur: "Centre de soins Ar Mor" }, { label: "Poste", valeur: "Infirmière" }, { label: "Type", valeur: "CDI depuis le 01/03/2021" }, { label: "Salaire brut", valeur: "3 650 € / mois" }] },
    ],
  },
  {
    locataire: "petit",
    bien: "MC-L01",
    il_y_a: 4,
    statut: "a_completer",
    revenus: 2140,
    synthese:
      "Bulletins et contrat concordent (même employeur, mêmes montants). Le contrat est un CDD qui se termine le 31 mars 2027 et l'avis d'imposition n'a pas été fourni : deux pièces à demander pour compléter le dossier.",
    pieces: [
      { nom: "fiche-paie-octobre.pdf", type: "fiche_paie", libelle: "Bulletin de salaire · octobre", statut: "ok", apercu: "paie", champs: paie("Atelier Kerlann", "Octobre 2026", "2 750,00 €", "2 142,60 €", "01/10/2025") },
      { nom: "contrat-cdd.pdf", type: "contrat_travail", libelle: "Contrat de travail · CDD", statut: "info", apercu: "contrat", remarque: "CDD jusqu'au 31/03/2027 : prévoir un justificatif de renouvellement ou une garantie.", champs: [{ label: "Employeur", valeur: "Atelier Kerlann" }, { label: "Type", valeur: "CDD du 01/10/2025 au 31/03/2027" }, { label: "Salaire brut", valeur: "2 750 € / mois" }] },
    ],
  },
  {
    locataire: "roux",
    bien: "MC-L03",
    il_y_a: 3,
    statut: "complet",
    revenus: 5030,
    synthese:
      "Deux revenus stables et cohérents avec les avis d'imposition. Employeurs identiques entre bulletins et contrats. Taux d'effort de 28 % pour un loyer de 1 390 €.",
    pieces: [
      { nom: "paie-amandine.pdf", type: "fiche_paie", libelle: "Bulletin · Amandine Roux", statut: "ok", apercu: "paie", champs: paie("Cabinet Lenoir Architectes", "Octobre 2026", "3 050,00 €", "2 381,90 €", "15/01/2020") },
      { nom: "paie-kevin.pdf", type: "fiche_paie", libelle: "Bulletin · Kevin Bernard", statut: "ok", apercu: "paie", champs: paie("Transports Ille Mobilité", "Octobre 2026", "3 400,00 €", "2 648,30 €", "02/05/2018") },
      { nom: "avis-impot-foyer.pdf", type: "avis_imposition", libelle: "Avis d'impôt 2026 (revenus 2025)", statut: "ok", apercu: "impots", champs: [{ label: "Revenu fiscal de référence", valeur: "58 210 €" }, { label: "Nombre de parts", valeur: "2" }] },
      { nom: "contrat-amandine.pdf", type: "contrat_travail", libelle: "Contrat · Amandine Roux (CDI)", statut: "ok", apercu: "contrat", champs: [{ label: "Employeur", valeur: "Cabinet Lenoir Architectes" }, { label: "Type", valeur: "CDI" }] },
      { nom: "contrat-kevin.pdf", type: "contrat_travail", libelle: "Contrat · Kevin Bernard (CDI)", statut: "ok", apercu: "contrat", champs: [{ label: "Employeur", valeur: "Transports Ille Mobilité" }, { label: "Type", valeur: "CDI" }] },
    ],
  },
  {
    locataire: "leclerc",
    bien: "MC-L04",
    il_y_a: 2,
    statut: "alerte",
    revenus: 2010,
    synthese:
      "Incohérence majeure sur le bulletin d'octobre : le net à payer (3 480 €) dépasse le salaire brut (2 650 €), ce qui est impossible, et le nom de l'employeur diffère de celui du contrat. L'avis d'imposition (24 120 € déclarés) correspond plutôt à environ 2 010 € nets par mois. Demander un nouveau bulletin et vérifier les pièces avant toute décision.",
    pieces: [
      {
        nom: "bulletin-octobre-2026.pdf",
        type: "fiche_paie",
        libelle: "Bulletin de salaire · octobre",
        statut: "alerte",
        apercu: "paie",
        remarque: "Le net à payer (3 480 €) est supérieur au salaire brut (2 650 €) : c'est impossible sur un bulletin réel. L'employeur indiqué (« Armor Logistique SAS ») ne correspond pas à celui du contrat (« Armor Logistic SARL »).",
        champs: [
          { label: "Employeur", valeur: "Armor Logistique SAS", alerte: true },
          { label: "Période", valeur: "Octobre 2026" },
          { label: "Salaire brut", valeur: "2 650,00 €", alerte: true },
          { label: "Net à payer", valeur: "3 480,00 €", alerte: true },
          { label: "Date d'entrée", valeur: "04/01/2024" },
        ],
      },
      { nom: "avis-imposition.pdf", type: "avis_imposition", libelle: "Avis d'impôt 2026 (revenus 2025)", statut: "ok", apercu: "impots", champs: [{ label: "Revenus déclarés", valeur: "24 120 €" }, { label: "Revenu fiscal de référence", valeur: "21 708 €" }, { label: "Nombre de parts", valeur: "1" }] },
      { nom: "contrat-travail.pdf", type: "contrat_travail", libelle: "Contrat de travail · CDI", statut: "ok", apercu: "contrat", champs: [{ label: "Employeur", valeur: "Armor Logistic SARL" }, { label: "Poste", valeur: "Préparateur de commandes" }, { label: "Type", valeur: "CDI depuis le 04/01/2024" }, { label: "Salaire brut", valeur: "2 650 € / mois" }] },
    ],
  },
  {
    locataire: "garcia",
    bien: "MC-L05",
    il_y_a: 5,
    statut: "a_completer",
    revenus: 690,
    synthese:
      "Les pièces concordent (contrat étudiant de 15 h par semaine, bulletin conforme). Elles justifient 690 € de revenus mensuels pour un loyer de 495 € : une garantie (Visale ou garant) est nécessaire pour compléter le dossier.",
    pieces: [
      { nom: "bulletin-job-etudiant.pdf", type: "fiche_paie", libelle: "Bulletin de salaire · octobre", statut: "ok", apercu: "paie", champs: paie("Librairie du Parlement", "Octobre 2026", "885,00 €", "690,30 €", "01/09/2026") },
      { nom: "contrat-etudiant.pdf", type: "contrat_travail", libelle: "Contrat étudiant · 15 h / semaine", statut: "info", apercu: "contrat", remarque: "Temps partiel : revenus insuffisants seuls, garantie à prévoir.", champs: [{ label: "Employeur", valeur: "Librairie du Parlement" }, { label: "Type", valeur: "CDD étudiant" }] },
    ],
  },
  {
    locataire: "lemaire",
    bien: "MC-L02",
    il_y_a: 1,
    statut: "a_analyser",
    pieces: [
      { nom: "avis-imposition-2026.pdf", type: "avis_imposition", libelle: "Avis d'impôt 2026 (revenus 2025)", statut: "a_analyser", apercu: "impots", champs: [{ label: "Revenus non commerciaux", valeur: "41 600 €" }, { label: "Revenu fiscal de référence", valeur: "36 820 €" }, { label: "Nombre de parts", valeur: "1" }] },
      { nom: "attestation-urssaf.pdf", type: "autre", libelle: "Attestation de chiffre d'affaires", statut: "a_analyser", apercu: "attestation", champs: [{ label: "Activité", valeur: "Graphiste indépendant" }, { label: "Chiffre d'affaires 2026 (janv.–sept.)", valeur: "33 900 €" }] },
      { nom: "piece-identite.jpg", type: "piece_identite", libelle: "Pièce d'identité", statut: "a_analyser", apercu: "identite", champs: [{ label: "Document", valeur: "Carte nationale d'identité" }, { label: "Validité", valeur: "En cours" }] },
    ],
  },
];

export interface MessageChatDemo {
  role: "visiteur" | "ia";
  texte: string;
  biens?: string[];
}

export interface ConversationDemo {
  il_y_a_minutes: number;
  /** Fin de conversation à heure fixe : [il y a N jours | "dimanche" (le dernier), "HH:MM"]. Sinon il_y_a_minutes. */
  fin_le?: [number | "dimanche", string];
  heure_affichee: string;
  prenom?: string;
  telephone?: string;
  qualification: { projet?: string; budget?: number; financement?: string; delai?: string; secteur?: string; type?: string };
  statut: "en_cours" | "qualifie" | "rdv_pris";
  accords: ("telephone" | "sms" | "email")[];
  rdv_titre?: string;
  messages: MessageChatDemo[];
}

export const CONVERSATIONS: ConversationDemo[] = [
  {
    il_y_a_minutes: 60 * 9 + 23,
    fin_le: [1, "23:12"],
    heure_affichee: "23 h 12",
    prenom: "Lucie",
    telephone: "06 39 98 51 44",
    qualification: { projet: "Achat", type: "Appartement T3", budget: 320000, financement: "Accord de principe", delai: "Sous 3 mois", secteur: "Colombier, Sud-Gare" },
    statut: "rdv_pris",
    accords: ["sms"],
    rdv_titre: "Visite du T3 rénové avec terrasse",
    messages: [
      { role: "visiteur", texte: "Bonsoir, je cherche un T3 avec terrasse pas loin de la gare" },
      { role: "ia", texte: "Bonsoir ! Avec plaisir. Pour vous proposer les bons biens : quel budget envisagez-vous ?" },
      { role: "visiteur", texte: "Autour de 320 000 € max" },
      { role: "ia", texte: "C'est noté. Votre financement est-il déjà validé par une banque, ou reste-t-il à monter ?" },
      { role: "visiteur", texte: "J'ai un accord de principe" },
      { role: "ia", texte: "Parfait. Et vous aimeriez avoir emménagé pour quand ?" },
      { role: "visiteur", texte: "D'ici 3 mois idéalement" },
      { role: "ia", texte: "J'ai un bien qui vous correspond très bien : un T3 rénové avec une terrasse de 14 m², à 289 000 €, au calme du Colombier.", biens: ["MC-2403"] },
      { role: "visiteur", texte: "Super, je peux le visiter ?" },
      { role: "ia", texte: "Bien sûr ! Inès Le Bihan peut vous le faire visiter après-demain à 16 h. Je vous réserve ce créneau ?" },
      { role: "visiteur", texte: "Oui parfait" },
      { role: "ia", texte: "C'est réservé ✓ Vous recevrez une confirmation par SMS. À très vite, Lucie !" },
    ],
  },
  {
    il_y_a_minutes: 60 * 26 + 5,
    fin_le: ["dimanche", "21:48"],
    heure_affichee: "dimanche 21 h 48",
    prenom: "Marc",
    qualification: { projet: "Vente", type: "Maison", secteur: "Cleunay", delai: "Printemps 2027" },
    statut: "qualifie",
    accords: ["telephone", "email"],
    messages: [
      { role: "visiteur", texte: "Bonjour, combien vaut ma maison à Cleunay ?" },
      { role: "ia", texte: "Bonsoir ! Je peux vous donner une première fourchette en deux minutes avec notre estimation en ligne, basée sur les ventes réelles autour de chez vous. Voulez-vous le lien ?" },
      { role: "visiteur", texte: "Oui et je veux aussi parler à quelqu'un" },
      { role: "ia", texte: "Voici le lien : maisoncorvel.fr/estimation. Et Thomas Riou, notre conseiller pour les maisons, peut vous rappeler lundi. Je note votre accord pour être recontacté ?" },
      { role: "visiteur", texte: "Oui par téléphone ou mail" },
      { role: "ia", texte: "C'est noté. Thomas vous rappelle lundi matin. Belle soirée !" },
    ],
  },
  {
    il_y_a_minutes: 60 * 3 + 40,
    fin_le: [0, "06:52"],
    heure_affichee: "6 h 52",
    qualification: { projet: "Location", type: "T2", budget: 800, delai: "Janvier" },
    statut: "qualifie",
    accords: ["sms"],
    telephone: "06 39 98 52 07",
    messages: [
      { role: "visiteur", texte: "bonjour vous avez des T2 à louer ?" },
      { role: "ia", texte: "Bonjour ! Oui : un T2 meublé de 45 m² rue Saint-Louis, à 790 € charges comprises, disponible tout de suite.", biens: ["MC-L01"] },
      { role: "visiteur", texte: "ok c'est dans mon budget, je peux postuler ?" },
      { role: "ia", texte: "Oui ! Malo Guégan, notre gestionnaire, vous enverra la liste des pièces. Je peux vous contacter par SMS pour la suite ?" },
      { role: "visiteur", texte: "oui" },
    ],
  },
  {
    il_y_a_minutes: 34,
    heure_affichee: "il y a 34 min",
    prenom: "Hélène",
    qualification: { projet: "Achat", type: "Maison 4 chambres", budget: 550000, financement: "À étudier", delai: "Été 2027" },
    statut: "en_cours",
    accords: [],
    messages: [
      { role: "visiteur", texte: "Bonjour, nous cherchons une maison avec 4 chambres" },
      { role: "ia", texte: "Bonjour ! Avec plaisir. Quel budget envisagez-vous pour ce projet ?" },
      { role: "visiteur", texte: "550 000 euros" },
      { role: "ia", texte: "Merci. Où en êtes-vous du financement : déjà validé, ou à étudier ?" },
      { role: "visiteur", texte: "Pas encore vu la banque" },
      { role: "ia", texte: "Pas de souci. J'ai une maison contemporaine de 128 m² avec quatre chambres et 300 m² de jardin à 549 000 €.", biens: ["MC-2404"] },
    ],
  },
];

export interface EstimationDemo {
  il_y_a: number;
  heure: string;
  adresse: string;
  quartier: string;
  lat: number;
  lng: number;
  type: "maison" | "appartement";
  surface: number;
  pieces: number;
  terrain?: number;
  etat: string;
  exterieur?: string;
  prenom?: string;
  nom?: string;
  email?: string;
  telephone?: string;
  accords: ("telephone" | "sms" | "email")[];
}

export const ESTIMATIONS: EstimationDemo[] = [
  { il_y_a: 1, heure: "21:34", adresse: "6 rue de Vern, 35200 Rennes", quartier: "Francisco Ferrer – Poterie", lat: 48.10169, lng: -1.66004, type: "maison", surface: 90, pieces: 4, terrain: 300, etat: "Bon état", exterieur: "Jardin", prenom: "Morgane", nom: "Tessier", email: "morgane.tessier@example.com", telephone: "06 39 98 61 25", accords: ["email", "sms"] },
  { il_y_a: 2, heure: "08:12", adresse: "17 rue de Brest, 35000 Rennes", quartier: "Bourg-l'Évêque – La Touche", lat: 48.11153, lng: -1.69152, type: "appartement", surface: 64, pieces: 3, etat: "Bon état", exterieur: "Balcon", prenom: "Hélène", nom: "Guivarc'h", email: "helene.guivarch@example.com", telephone: "06 39 98 62 78", accords: ["email", "telephone"] },
  { il_y_a: 3, heure: "13:47", adresse: "31 rue Papu, 35000 Rennes", quartier: "Bourg-l'Évêque – La Touche", lat: 48.11073, lng: -1.69309, type: "appartement", surface: 41, pieces: 2, etat: "À rafraîchir", accords: [] },
  { il_y_a: 5, heure: "19:05", adresse: "54 boulevard de la Duchesse Anne, 35700 Rennes", quartier: "Sévigné – Jeanne d'Arc", lat: 48.11798, lng: -1.66678, type: "maison", surface: 140, pieces: 6, terrain: 350, etat: "Bon état", exterieur: "Jardin", prenom: "Jean-Yves", nom: "Le Moal", telephone: "06 39 98 63 31", accords: ["telephone"] },
  { il_y_a: 6, heure: "22:41", adresse: "11 rue Jean Guéhenno, 35700 Rennes", quartier: "Sévigné – Jeanne d'Arc", lat: 48.11812, lng: -1.6715, type: "appartement", surface: 85, pieces: 4, etat: "Très bon état", exterieur: "Balcon", prenom: "Patrice", nom: "Jaouen", telephone: "06 39 98 64 92", accords: [] },
];
