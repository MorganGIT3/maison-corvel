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
    toast: "!rounded-2xl !border !border-white/10 !bg-[#16140F]/95 !backdrop-blur-xl !shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] !font-sans",
    title: "!font-display !text-[19px] !font-normal !text-[#F1E9DA]",
    description: "!text-[#A39B8A]",
    actionButton: "!bg-[#E2CB9B] !text-[#0B0A08] !rounded-full",
  },
};
