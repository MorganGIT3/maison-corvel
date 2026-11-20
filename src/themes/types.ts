import type { ComponentType, ReactNode } from "react";

export interface ProprietesNote {
  note: number;
  taille?: number;
  epaisseur?: number;
  delai?: number;
  className?: string;
  surFond?: boolean;
}

export interface ProprietesEntete {
  surtitre?: ReactNode;
  titre: ReactNode;
  sousTitre?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export interface ProprietesLogo {
  className?: string;
  compact?: boolean;
  clair?: boolean;
}

export interface ProprietesIcone {
  className?: string;
  strokeWidth?: number;
}

/** Écran d'entrée : code d'accès puis, côté agence, choix de l'agent. */
export interface ProprietesPorte {
  mode: "agence" | "public";
}

/** Tout ce qu'un design peut redessiner. Ce qui n'est pas fourni reprend le design d'origine. */
export interface ThemeUI {
  Shell: ComponentType;
  Porte: ComponentType<ProprietesPorte>;
  Hero: ComponentType<{ compact?: boolean }>;
  Note: ComponentType<ProprietesNote>;
  EntetePage: ComponentType<ProprietesEntete>;
  Logo: ComponentType<ProprietesLogo>;
  Monogramme: ComponentType<{ taille?: number; className?: string }>;
  IconeIA: ComponentType<ProprietesIcone>;
  EnTravail: ComponentType<{ actif: boolean; children: ReactNode; className?: string }>;
  PointsIA: ComponentType<{ className?: string }>;
  Coche: ComponentType<{ taille?: number; className?: string }>;
  Chargement: ComponentType;
  /** Classes du Toaster (sonner). */
  toasts: { toast: string; title: string; description: string; actionButton: string };
}
