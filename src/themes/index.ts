// Le design actif : ce qu'il redessine remplace le design d'origine, le reste est repris tel quel.
import type { ThemeUI } from "./types";
import { THEME_ID } from "./actif";
import { ui as corvel } from "./corvel";
import { ui as editorial } from "./editorial";

const choisi: Partial<ThemeUI> = THEME_ID === "editorial" ? editorial : {};

export const ui: ThemeUI = { ...corvel, ...choisi };
export { THEME_ID };
