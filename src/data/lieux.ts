// Lieux de Rennes utilisés par les acheteurs (écoles, travail, parcs). Coordonnées : Géoplateforme.

export interface Lieu {
  id: string;
  nom: string;
  court: string;
  type: "ecole" | "travail" | "parc" | "transport" | "commerces";
  lat: number;
  lng: number;
}

export const LIEUX: Record<string, Lieu> = {
  anne_de_bretagne: { id: "anne_de_bretagne", nom: "Collège Anne de Bretagne", court: "le collège Anne de Bretagne", type: "ecole", lat: 48.11242, lng: -1.67199 },
  chateaubriand: { id: "chateaubriand", nom: "Lycée Chateaubriand", court: "le lycée Chateaubriand", type: "ecole", lat: 48.12414, lng: -1.65068 },
  zola: { id: "zola", nom: "Lycée Émile Zola", court: "le lycée Émile Zola", type: "ecole", lat: 48.10725, lng: -1.67353 },
  breguigny: { id: "breguigny", nom: "Lycée Bréquigny", court: "le lycée Bréquigny", type: "ecole", lat: 48.08532, lng: -1.6917 },
  chu: { id: "chu", nom: "CHU Pontchaillou", court: "le CHU Pontchaillou", type: "travail", lat: 48.11878, lng: -1.69368 },
  gare: { id: "gare", nom: "Gare de Rennes", court: "la gare", type: "transport", lat: 48.10356, lng: -1.67233 },
  beaulieu: { id: "beaulieu", nom: "Campus de Beaulieu", court: "le campus de Beaulieu", type: "travail", lat: 48.11547, lng: -1.63699 },
  rennes2: { id: "rennes2", nom: "Université Rennes 2", court: "l'université Rennes 2", type: "ecole", lat: 48.1209, lng: -1.70405 },
  thabor: { id: "thabor", nom: "Parc du Thabor", court: "le parc du Thabor", type: "parc", lat: 48.11498, lng: -1.67331 },
  gayeulles: { id: "gayeulles", nom: "Parc des Gayeulles", court: "le parc des Gayeulles", type: "parc", lat: 48.13136, lng: -1.65223 },
  republique: { id: "republique", nom: "Place de la République", court: "la place de la République", type: "travail", lat: 48.10965, lng: -1.67999 },
  sainte_anne: { id: "sainte_anne", nom: "Place Sainte-Anne", court: "la place Sainte-Anne", type: "commerces", lat: 48.11426, lng: -1.68039 },
  lices: { id: "lices", nom: "Marché des Lices", court: "le marché des Lices", type: "commerces", lat: 48.1135, lng: -1.682 },
  prairies: { id: "prairies", nom: "Prairies Saint-Martin", court: "les prairies Saint-Martin", type: "parc", lat: 48.12333, lng: -1.67529 },
};

export const AGENCE_COORD = { lat: 48.11485, lng: -1.67767 };
export const RENNES_CENTRE = { lat: 48.1113, lng: -1.6800 };

// Stations de métro (approximation suffisante pour « proche métro »)
export const METRO: { nom: string; lat: number; lng: number }[] = [
  { nom: "Villejean-Université", lat: 48.1213, lng: -1.7041 },
  { nom: "Pontchaillou", lat: 48.1213, lng: -1.6935 },
  { nom: "Anatole France", lat: 48.1179, lng: -1.6872 },
  { nom: "Sainte-Anne", lat: 48.1143, lng: -1.6802 },
  { nom: "République", lat: 48.1097, lng: -1.6787 },
  { nom: "Charles de Gaulle", lat: 48.1057, lng: -1.6767 },
  { nom: "Gares", lat: 48.1037, lng: -1.6729 },
  { nom: "Jacques Cartier", lat: 48.0975, lng: -1.6741 },
  { nom: "Clemenceau", lat: 48.0935, lng: -1.6758 },
  { nom: "Henri Fréville", lat: 48.0877, lng: -1.6741 },
  { nom: "Italie", lat: 48.0858, lng: -1.6670 },
  { nom: "Triangle", lat: 48.0846, lng: -1.6578 },
  { nom: "Le Blosne", lat: 48.0864, lng: -1.6506 },
  { nom: "La Poterie", lat: 48.0876, lng: -1.6450 },
  { nom: "Saint-Germain", lat: 48.1105, lng: -1.6745 },
  { nom: "Jules Ferry", lat: 48.1172, lng: -1.6654 },
  { nom: "Gros-Chêne", lat: 48.1234, lng: -1.6588 },
  { nom: "Les Gayeulles", lat: 48.1281, lng: -1.6497 },
  { nom: "Joliot-Curie Chateaubriand", lat: 48.1215, lng: -1.6524 },
  { nom: "Beaulieu Université", lat: 48.1174, lng: -1.6404 },
  { nom: "Colombier", lat: 48.1051, lng: -1.6826 },
  { nom: "Mabilais", lat: 48.1047, lng: -1.6917 },
  { nom: "Cleunay", lat: 48.1012, lng: -1.7002 },
  { nom: "Saint-Jacques-Gaîté", lat: 48.0949, lng: -1.7061 },
];
