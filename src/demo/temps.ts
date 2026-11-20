// Dates à l'heure de Paris, relatives à aujourd'hui (la démo reste toujours « fraîche »).

const TZ = "Europe/Paris";

function decalageParisMinutes(d: Date): number {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(d);
  const v = (t: string) => Number(p.find((x) => x.type === t)?.value);
  const commeUtc = Date.UTC(v("year"), v("month") - 1, v("day"), v("hour"), v("minute"));
  return Math.round((commeUtc - d.getTime()) / 60000);
}

/** Date du jour à Paris, au format AAAA-MM-JJ. */
export function jourParis(d: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

/** Date ISO pour « dans N jours à HH:MM » (heure de Paris). N peut être négatif. */
export function aParis(jours: number, hhmm: string): string {
  const [y, m, d] = jourParis().split("-").map(Number);
  const [hh, mm] = hhmm.split(":").map(Number);
  const estimation = Date.UTC(y, m - 1, d + jours, hh, mm);
  const decalage = decalageParisMinutes(new Date(estimation));
  return new Date(estimation - decalage * 60000).toISOString();
}

/** Il y a N jours (avec heure plausible). */
export function ilYA(jours: number, hhmm = "10:30"): string {
  return aParis(-jours, hhmm);
}

/** Il y a N minutes. */
export function ilYAMinutes(minutes: number): string {
  return new Date(Date.now() - minutes * 60000).toISOString();
}

export function plusJours(iso: string, jours: number): string {
  return new Date(new Date(iso).getTime() + jours * 86400000).toISOString();
}

/** Lundi de la semaine (Paris) au format AAAA-MM-JJ. */
export function lundiDe(d: Date = new Date()): string {
  const jour = jourParis(d);
  const [y, m, dd] = jour.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, dd));
  const js = date.getUTCDay(); // 0 dimanche
  const ecart = js === 0 ? -6 : 1 - js;
  date.setUTCDate(date.getUTCDate() + ecart);
  return date.toISOString().slice(0, 10);
}

export function joursEntre(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);
}
