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
    toast: "!rounded-none !border !border-white/40 !bg-[#0C3170] !text-[#EAF2FF] !shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)] !font-sans",
    title: "!font-mono !uppercase !tracking-[0.06em] !text-[12px] !text-[#FFDD4A]",
    description: "!text-[#C6D6EF]",
    actionButton: "!bg-[#FFDD4A] !text-[#061B40] !rounded-none !font-mono !uppercase",
  },
};
