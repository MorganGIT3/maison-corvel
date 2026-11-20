import type { ThemeUI } from "../types";
import { Shell } from "./Shell";
import { Porte } from "./Porte";
import { Hero } from "./Hero";
import { Logo, Monogramme } from "./Logo";
import { AnneauNote, CocheAnimee, EntetePage, IAEnTravail, IconeIA, PointsIA } from "./Elements";
import { Chargement } from "./Chargement";

export const ui: ThemeUI = {
  Shell,
  Porte,
  Hero,
  Note: AnneauNote,
  EntetePage,
  Logo,
  Monogramme,
  IconeIA,
  EnTravail: IAEnTravail,
  PointsIA,
  Coche: CocheAnimee,
  Chargement,
  toasts: {
    toast: "!rounded-2xl !border-sand-200 !bg-white !shadow-lift !font-sans",
    title: "!text-forest-900 !font-semibold",
    description: "!text-sand-700",
    actionButton: "!bg-forest-800 !text-cream !rounded-lg",
  },
};
