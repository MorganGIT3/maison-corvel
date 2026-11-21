// Le design actif : ce qu'il redessine remplace le design d'origine, le reste est repris tel quel.
import type { ThemeUI } from "./types";
import { THEME_ID } from "./actif";
import { ui as corvel } from "./corvel";
import { ui as editorial } from "./editorial";
import { ui as nuit } from "./nuit";
import { ui as suisse } from "./suisse";
import { ui as doux } from "./doux";
import { ui as atelier } from "./atelier";

const choisi: Partial<ThemeUI> = THEME_ID === "editorial" ? editorial : THEME_ID === "nuit" ? nuit : THEME_ID === "suisse" ? suisse : THEME_ID === "doux" ? doux : THEME_ID === "atelier" ? atelier : {};

export const ui: ThemeUI = { ...corvel, ...choisi };
export { THEME_ID };
