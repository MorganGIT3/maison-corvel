// Thème actif : fixé au build par VITE_THEME (un projet Vercel = un design).
// En développement, ?theme=nuit (mémorisé) permet de passer d'un design à l'autre sans relancer.
export type ThemeId = "corvel" | "editorial" | "nuit" | "suisse" | "doux" | "plan";

export const THEMES: { id: ThemeId; nom: string }[] = [
  { id: "corvel", nom: "Corvel (original)" },
  { id: "editorial", nom: "Éditorial" },
  { id: "nuit", nom: "Nuit" },
  { id: "suisse", nom: "Suisse" },
  { id: "doux", nom: "Doux" },
  { id: "plan", nom: "Plan d'architecte" },
];

const VALIDES = new Set<string>(THEMES.map((t) => t.id));

function themeDeDeveloppement(): ThemeId | null {
  try {
    const url = new URL(window.location.href).searchParams.get("theme");
    if (url && VALIDES.has(url)) {
      localStorage.setItem("corvel.theme", url);
      return url as ThemeId;
    }
    const memo = localStorage.getItem("corvel.theme");
    return memo && VALIDES.has(memo) ? (memo as ThemeId) : null;
  } catch {
    return null;
  }
}

const duBuild = import.meta.env.VITE_THEME as string | undefined;

export const THEME_ID: ThemeId =
  (import.meta.env.DEV ? themeDeDeveloppement() : null) ?? (duBuild && VALIDES.has(duBuild) ? (duBuild as ThemeId) : "corvel");

if (typeof document !== "undefined") document.documentElement.dataset.theme = THEME_ID;
