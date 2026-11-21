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
    toast: "!rounded-[24px] !border-0 !bg-white !shadow-[0_18px_40px_-16px_rgba(90,55,25,0.45)] !font-sans",
    title: "!font-display !font-extrabold !tracking-[-0.02em] !text-[#2B1E16]",
    description: "!text-[#7C6855] !font-medium",
    actionButton: "!bg-[#2B1E16] !text-white !rounded-full !font-bold",
  },
};
