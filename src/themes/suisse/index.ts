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
    toast: "!rounded-none !border-2 !border-[#0A0A0A] !bg-white !shadow-[6px_6px_0_#0A0A0A] !font-sans",
    title: "!text-[#0A0A0A] !font-bold !tracking-[-0.02em]",
    description: "!text-[#525252]",
    actionButton: "!bg-[#FF3B14] !text-white !rounded-none !font-bold",
  },
};
