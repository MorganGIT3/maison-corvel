// Types de l'application de démonstration (tout vit dans le navigateur).

export type Canal = "telephone" | "sms" | "email";

export interface Exterieur {
  type: "jardin" | "terrasse" | "balcon" | "cour" | "loggia";
  surface?: number;
  orientation?: string;
}

export interface Bien {
  id: string; // = référence (MC-2401…)
  reference: string;
  origine: "mandat" | "annonce";
  transaction: "vente" | "location";
  type: "maison" | "appartement";
  titre: string;
  accroche: string;
  description: string;
  adresse: string;
  quartier: string;
  lat: number;
  lng: number;
  prix: number;
  charges?: number;
  surface: number;
  terrain?: number;
  pieces: number;
  chambres: number;
  salles_de_bain: number;
  etage?: number;
  etages_immeuble?: number;
  ascenseur?: boolean;
  exterieurs: Exterieur[];
  stationnement?: string;
  dpe: string;
  ges?: string;
  annee?: number;
  atouts: string[];
  photos: string[]; // codes photo (src/data/photos.ts)
  statut: "disponible" | "sous_offre" | "compromis" | "vendu" | "loue";
  agent_id: string;
  vendeur_id?: string;
  source_annonce?: string;
  mandat_type?: string;
  vues: number;
  demo_ajout?: boolean;
  cree_le: string;
}

export interface LieuRecherche {
  nom: string;
  court: string;
  lat: number;
  lng: number;
  role: string;
}

export interface Recherche {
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
  exterieur_types?: Exterieur["type"][];
  indispensables: string[];
  bonus: string[];
  delai: string;
  financement: string;
  lieux: LieuRecherche[];
}

export interface Client {
  id: string;
  role: "acheteur" | "vendeur" | "locataire";
  civilite: string;
  prenom: string;
  nom: string;
  nom_affiche: string;
  prenoms_message?: string;
  email: string;
  telephone: string;
  adresse?: string;
  agent_id: string;
  source: string;
  projet?: string;
  recherche?: Recherche;
  particulier?: boolean;
  bien_ref?: string;
  cree_le: string;
}

export interface Consentement {
  id: string;
  client_id: string;
  canal: Canal;
  statut: "accorde" | "retire" | "expire";
  texte: string;
  version: string;
  source: string;
  recueilli_le: string;
  expire_le: string;
  conserver_jusqu_au: string;
  retire_le?: string;
  retrait_mode?: "lien" | "oral";
  retrait_note?: string;
  retrait_agent?: string;
  appareil?: string;
}

export interface EtatAccord {
  canal: Canal;
  valide: boolean;
  statut: "accorde" | "retire" | "expire" | "aucun";
  consentement?: Consentement;
}

export interface Correspondance {
  id: string;
  acheteur_id: string;
  bien_id: string;
  note: number;
  pourquoi: string;
  points_forts: string[];
  vigilance?: string;
  statut: "nouveau" | "message" | "envoye" | "ecarte";
  source: "recherche" | "horaire" | "demo";
  cree_le: string;
}

export interface EnvoiCanal {
  canal: Canal;
  a: string;
  le: string;
}

export interface Message {
  id: string;
  type: "proposition" | "compte_rendu" | "point_hebdo" | "courrier";
  client_id: string;
  bien_id?: string;
  correspondance_id?: string;
  rdv_id?: string;
  canaux: Canal[];
  objet: string;
  corps: string;
  sms?: string;
  statut: "a_valider" | "envoye" | "refuse";
  cree_le: string;
  modifie_par?: string;
  modifie_le?: string;
  valide_par?: string;
  valide_le?: string;
  refuse_par?: string;
  refuse_le?: string;
  motif_refus?: string;
  envoi?: EnvoiCanal[];
}

export interface RendezVous {
  id: string;
  type: "visite" | "estimation" | "signature_compromis" | "signature_acte" | "rendez_vous" | "etat_des_lieux";
  titre: string;
  debut: string;
  fin: string;
  agent_id: string;
  bien_id?: string;
  client_id?: string;
  contact_nom?: string;
  contact_telephone?: string;
  lieu?: string;
  notes?: string;
  statut: "a_confirmer" | "prevu" | "effectue" | "annule";
  source: "agent" | "page_bien" | "widget";
  notes_dictees?: string;
  compte_rendu?: string;
  cr_statut: "aucun" | "brouillon" | "envoye";
  cr_envoye_le?: string;
  cr_envoye_par?: string;
}

export interface PointHebdo {
  id: string;
  bien_id: string;
  semaine: string;
  contenu: string;
  statut: "brouillon" | "envoye";
  cree_le: string;
  envoye_le?: string;
  envoye_par?: string;
}

export type TypePiece = "fiche_paie" | "avis_imposition" | "contrat_travail" | "piece_identite" | "quittance" | "autre";

export interface ChampPiece {
  label: string;
  valeur: string;
  alerte?: boolean;
}

export interface Piece {
  id: string;
  nom: string;
  type: TypePiece;
  libelle: string;
  statut: "a_analyser" | "ok" | "alerte" | "info";
  taille?: number;
  apercu?: string; // modèle d'aperçu (démo) ou URL locale
  champs?: ChampPiece[];
  remarque?: string;
}

export interface Dossier {
  id: string;
  locataire_id: string;
  bien_id: string;
  libelle: string;
  statut: "a_analyser" | "complet" | "a_completer" | "alerte";
  revenus_mensuels?: number;
  taux_effort?: number;
  synthese?: string;
  pieces: Piece[];
  analyse_le?: string;
  depot_direct?: boolean;
  cree_le: string;
}

export interface VenteDVF {
  id: string;
  date: string;
  valeur: number;
  type: "maison" | "appartement";
  surface: number;
  pieces: number;
  adresse: string;
  lat: number;
  lng: number;
  distance?: number;
}

export interface ResultatEstimation {
  bas: number;
  haut: number;
  median: number;
  prix_m2: number;
  confiance: "élevée" | "bonne" | "moyenne";
  ventes: VenteDVF[];
}

export interface Estimation {
  id: string;
  adresse: string;
  quartier?: string;
  lat: number;
  lng: number;
  type: "maison" | "appartement";
  surface: number;
  pieces?: number;
  terrain?: number;
  etat?: string;
  exterieur?: string;
  prenom?: string;
  nom?: string;
  email?: string;
  telephone?: string;
  client_id?: string;
  accords: Canal[];
  resultat?: ResultatEstimation;
  analyse?: string;
  statut: "nouvelle" | "traitee";
  source: "site" | "agence";
  cree_le: string;
}

export interface CarteBienChat {
  id: string;
}

export interface MessageChat {
  id: string;
  role: "visiteur" | "ia";
  texte: string;
  cree_le: string;
  biens?: string[];
  creneaux?: { debut: string; fin: string; agent_id: string; bien_id?: string }[];
  rdv_id?: string;
  formulaire?: "coordonnees";
}

export interface Conversation {
  id: string;
  prenom?: string;
  telephone?: string;
  email?: string;
  qualification: { projet?: string; budget?: number; financement?: string; delai?: string; secteur?: string; type?: string };
  messages: MessageChat[];
  statut: "en_cours" | "qualifie" | "rdv_pris";
  rdv_id?: string;
  accords: Canal[];
  cree_le: string;
  maj_le: string;
}

export interface NotificationCorvel {
  id: string;
  type: "correspondance" | "visite" | "conversation" | "estimation" | "bien" | "message";
  titre: string;
  corps?: string;
  lien?: string;
  image?: string;
  lu: boolean;
  cree_le: string;
}

export interface EntreeJournal {
  id: string;
  quand: string;
  agent_id: string;
  action: string;
  cible: string;
  details?: string;
}

export interface TextesAccord {
  version: string;
  intro: string;
  canaux: Record<Canal, string>;
  choix: string;
  duree: string;
  retrait: string;
  preuve: string;
}

export interface Modeles {
  ton: string;
  signature: string;
  sms: string;
  objet: string;
  courrier: string;
}

export interface Agence {
  nom: string;
  slogan: string;
  adresse: string;
  ville: string;
  telephone: string;
  email: string;
  site: string;
  carte_pro: string;
  horaires: string;
  textes_accord: TextesAccord;
  modeles: Modeles;
  seuil_message: number;
}

export interface Agent {
  id: string;
  prenom: string;
  nom: string;
  role: string;
  email: string;
  telephone: string;
  couleur: string;
  specialite: string;
}
