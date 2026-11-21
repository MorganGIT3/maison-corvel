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
    toast: "!rounded-2xl !border !border-[#DDD8CF] !bg-[#F7F5F1] !shadow-[0_16px_40px_-24px_rgba(29,28,25,0.35)] !font-sans",
    title: "!font-medium !tracking-[-0.01em] !text-[#1D1C19]",
    description: "!text-[#6B665D]",
    actionButton: "!bg-[#1D1C19] !text-white !rounded-full",
  },
};
