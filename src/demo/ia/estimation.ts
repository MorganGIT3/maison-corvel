// « IA » d'estimation : vraies ventes DVF autour de l'adresse → fourchette de prix et analyse rédigée.
import type { ResultatEstimation, VenteDVF } from "../../lib/types.ts";
import { distanceM } from "../geo.ts";

type Brut = [string, string, number, "m" | "a", number, number, string, number, number];

let cache: Promise<VenteDVF[]> | null = null;

export function chargerVentes(): Promise<VenteDVF[]> {
  if (!cache) {
    cache = fetch("/data/dvf-rennes.json")
      .then((r) => {
        if (!r.ok) throw new Error("Ventes indisponibles");
        return r.json() as Promise<{ ventes: Brut[] }>;
      })
      .then((d) =>
        d.ventes.map(([id, date, valeur, type, surface, pieces, adresse, lat, lng]): VenteDVF => ({
          id,
          date,
          valeur,
          type: type === "m" ? "maison" : "appartement",
          surface,
          pieces,
          adresse,
          lat,
          lng,
        })),
      )
      .catch((e) => {
        cache = null;
        throw e;
      });
  }
  return cache!;
}

export interface DemandeEstimation {
  lat: number;
  lng: number;
  type: "maison" | "appartement";
  surface: number;
  pieces?: number;
  etat?: string;
  exterieur?: string;
  terrain?: number;
}

/** Ventes comparables : même type, surface proche, au plus près, les plus récentes. */
export function comparables(ventes: VenteDVF[], d: DemandeEstimation): { proches: VenteDVF[]; retenues: VenteDVF[]; rayon: number } {
  const memeType = ventes.filter((v) => v.type === d.type);
  let rayon = 350;
  let ecart = 0.35;
  let proches: VenteDVF[] = [];
  for (let essai = 0; essai < 6; essai++) {
    proches = memeType
      .map((v) => ({ ...v, distance: distanceM(d, v) }))
      .filter((v) => v.distance! <= rayon);
    const similaires = proches.filter((v) => Math.abs(v.surface - d.surface) / d.surface <= ecart);
    if (similaires.length >= 8) break;
    rayon = Math.round(rayon * 1.45);
    ecart = Math.min(0.6, ecart + 0.07);
  }
  const maintenant = Date.now();
  const scorer = (v: VenteDVF) => {
    const ageMois = (maintenant - Date.parse(v.date)) / (30 * 86400000);
    const ecartSurface = Math.abs(v.surface - d.surface) / d.surface;
    return (v.distance ?? 0) / rayon + ageMois / 36 + ecartSurface * 1.6;
  };
  const retenues = proches
    .filter((v) => Math.abs(v.surface - d.surface) / d.surface <= ecart)
    .sort((a, b) => scorer(a) - scorer(b))
    .slice(0, 9);
  return { proches: proches.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0)).slice(0, 60), retenues, rayon };
}

const quantile = (t: number[], q: number) => {
  const s = [...t].sort((a, b) => a - b);
  const p = (s.length - 1) * q;
  const b = Math.floor(p);
  return s[b] + (s[Math.min(b + 1, s.length - 1)] - s[b]) * (p - b);
};

const arrondir = (n: number, pas = 5000) => Math.round(n / pas) * pas;

export function estimer(d: DemandeEstimation, retenues: VenteDVF[]): ResultatEstimation {
  const m2 = retenues.map((v) => v.valeur / v.surface);
  let base = quantile(m2, 0.5);
  if (/rafraîchir|travaux/i.test(d.etat ?? "")) base *= 0.92;
  else if (/très bon|rénové|neuf/i.test(d.etat ?? "")) base *= 1.05;
  if (d.type === "appartement" && /jardin/i.test(d.exterieur ?? "")) base *= 1.05;
  else if (/terrasse|balcon/i.test(d.exterieur ?? "")) base *= 1.025;
  if (d.type === "maison" && (d.terrain ?? 0) > 350) base *= 1.03;
  const dispersion = (quantile(m2, 0.75) - quantile(m2, 0.25)) / base;
  const marge = Math.min(0.09, Math.max(0.05, dispersion / 2.4));
  const median = d.surface * base;
  return {
    bas: arrondir(median * (1 - marge)),
    haut: arrondir(median * (1 + marge)),
    median: arrondir(median, 1000),
    prix_m2: Math.round(base / 10) * 10,
    confiance: retenues.length >= 8 && dispersion < 0.28 ? "élevée" : retenues.length >= 5 ? "bonne" : "moyenne",
    ventes: retenues,
  };
}

const nf = new Intl.NumberFormat("fr-FR");
const moisAnnee = (iso: string) => new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(iso));

export function redigerAnalyse(d: DemandeEstimation & { adresse: string }, r: ResultatEstimation): string {
  const m2 = r.ventes.map((v) => v.valeur / v.surface);
  const dates = r.ventes.map((v) => v.date).sort();
  const distMax = Math.max(...r.ventes.map((v) => v.distance ?? 0));
  const rue = d.adresse
    .split(",")[0]
    .replace(/\s\d{5}\s.*$/, "")
    .replace(/^(\d+\s?\w?)\s(Rue|Avenue|Boulevard|Place|Quai|Allée|Impasse|Square|Cours|Mail)\b/, (_m, n: string, v: string) => `${n} ${v.toLowerCase()}`);
  const type = d.type === "maison" ? "maisons" : "appartements";
  const bien = d.type === "maison" ? "votre maison" : "votre appartement";
  const p1 = `Pour ${bien} de ${d.surface} m² ${rue.match(/^\d/) ? `au ${rue}` : `(${rue})`}, j'ai retenu ${r.ventes.length} ventes réelles de ${type} comparables, signées entre ${moisAnnee(dates[0])} et ${moisAnnee(dates[dates.length - 1])}, à moins de ${nf.format(Math.ceil(distMax / 50) * 50)} m de chez vous.`;
  const atouts: string[] = [];
  if (d.exterieur && !/aucun/i.test(d.exterieur)) atouts.push(`votre ${d.exterieur.toLowerCase()}`);
  if (d.etat) atouts.push(/rafra/i.test(d.etat) ? "des travaux de rafraîchissement à prévoir" : /très/i.test(d.etat) ? "son très bon état" : "son bon état général");
  const p2 = `Elles se sont vendues autour de ${nf.format(Math.round(quantile(m2, 0.5) / 10) * 10)} €/m² (de ${nf.format(Math.round(Math.min(...m2) / 10) * 10)} à ${nf.format(Math.round(Math.max(...m2) / 10) * 10)} €/m²). ${atouts.length ? `En tenant compte de ${atouts.join(" et de ")}, ` : ""}je situe ${bien} à environ ${nf.format(r.prix_m2)} €/m².`;
  const p3 = `Fourchette estimée : ${nf.format(r.bas)} € à ${nf.format(r.haut)} €. Pour l'affiner, un conseiller peut passer voir le bien : exposition, étage, luminosité et prestations font souvent la différence à la vente.`;
  return `${p1}\n\n${p2}\n\n${p3}`;
}
