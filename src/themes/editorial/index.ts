import type { ThemeUI } from "../types";
import { Shell } from "./Shell";
import { Porte } from "./Porte";
import { Hero } from "./Hero";
import { Logo, Monogramme } from "./Logo";
import { Chargement, Coche, EntetePage, EnTravail, IconeIA, Note, PointsIA } from "./Elements";

export const ui: Partial<ThemeUI> = {
  Shell,
  Porte,
  Hero,
  Note,
  EntetePage,
  Logo,
  Monogramme,
  IconeIA,
  EnTravail,
  PointsIA,
  Coche,
  Chargement,
  toasts: {
    toast: "!rounded-none !border !border-forest-900 !bg-cream !shadow-none !font-sans",
    title: "!font-display !text-[18px] !font-normal !text-forest-900",
    description: "!text-sand-700",
    actionButton: "!bg-forest-900 !text-cream !rounded-none !uppercase !tracking-[0.14em] !text-[11px]",
  },
};
