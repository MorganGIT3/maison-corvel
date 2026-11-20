// Photos des biens (Unsplash, licence gratuite) servies à la bonne taille.
import { PHOTOS } from "@/data/photos";

export function urlPhoto(code: string | undefined, largeur: number, hauteur?: number): string {
  if (!code) return "";
  if (/^(https?:|blob:|data:|\/)/.test(code)) return code;
  const id = PHOTOS[code];
  if (!id) return "";
  const h = hauteur ? `&h=${hauteur}` : "";
  return `https://images.unsplash.com/photo-${id}?w=${largeur}${h}&fit=crop&crop=entropy&q=72&auto=format`;
}

export function srcSet(code: string | undefined, largeurs: number[] = [480, 800, 1200, 1600], ratio?: number): string {
  if (!code || /^(blob:|data:)/.test(code)) return "";
  return largeurs.map((l) => `${urlPhoto(code, l, ratio ? Math.round(l * ratio) : undefined)} ${l}w`).join(", ");
}
