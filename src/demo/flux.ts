// Simulation du travail de l'IA : temps de réflexion, puis texte qui s'écrit en direct.

export class Interrompu extends Error {
  constructor() {
    super("interrompu");
    this.name = "AbortError";
  }
}

export function attendre(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resoudre, rejeter) => {
    if (signal?.aborted) return rejeter(new Interrompu());
    const t = setTimeout(resoudre, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(t);
        rejeter(new Interrompu());
      },
      { once: true },
    );
  });
}

/** Découpe en jetons proches de ceux d'un modèle de langage (mots, ponctuation, espaces). */
function jetons(texte: string): string[] {
  return texte.match(/\s+|[^\s]{1,7}/g) ?? [];
}

/**
 * Écrit `texte` jeton par jeton. `vitesse` en caractères par seconde (avec un léger aléa, comme un vrai flux).
 * Si l'utilisateur préfère réduire les animations, le texte apparaît par blocs plus gros.
 */
export async function ecrire(
  texte: string,
  surTexte: (cumul: string, delta: string) => void,
  opts: { vitesse?: number; signal?: AbortSignal } = {},
): Promise<void> {
  const reduit = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const vitesse = opts.vitesse ?? 170;
  const morceaux = jetons(texte);
  let cumul = "";
  let paquet = "";
  const taillePaquet = reduit ? 60 : 1;
  for (let i = 0; i < morceaux.length; i++) {
    paquet += morceaux[i];
    if (paquet.length < taillePaquet && i < morceaux.length - 1) continue;
    cumul += paquet;
    const delta = paquet;
    paquet = "";
    surTexte(cumul, delta);
    const base = (delta.length / vitesse) * 1000;
    const pause = /[.!?]\s*$/.test(delta) ? 90 : /,\s*$/.test(delta) ? 35 : 0;
    await attendre(Math.max(8, base * (0.6 + Math.random() * 0.8) + pause), opts.signal);
  }
}

/** Vitesse adaptée : un texte long s'écrit plus vite pour rester entre ~3 et 7 secondes. */
export function vitesseAdaptee(texte: string, min = 3.2, max = 7): number {
  const secondes = Math.min(max, Math.max(min, texte.length / 170));
  return texte.length / secondes;
}
