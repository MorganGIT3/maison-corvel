// Formats français : prix, surfaces, dates, heures, téléphones.

const nf0 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

export const nombre = (n: number | null | undefined) => (n == null || !Number.isFinite(n) ? "—" : nf0.format(n));

export const prix = (n: number | null | undefined) => (n == null ? "—" : `${nf0.format(n)} €`);

/** 485 000 € → « 485 k€ » ; 1 250 000 € → « 1,25 M€ » */
export const prixCourt = (n: number | null | undefined) => {
  if (n == null) return "—";
  if (n >= 1_000_000) return `${nf1.format(n / 1_000_000).replace(/,0$/, "")} M€`;
  if (n >= 1000) return `${nf0.format(Math.round(n / 1000))} k€`;
  return `${nf0.format(n)} €`;
};

export const loyer = (n: number | null | undefined) => (n == null ? "—" : `${nf0.format(n)} €/mois`);

export const surface = (n: number | null | undefined) => (n == null ? "—" : `${nf1.format(n)} m²`);

export const prixM2 = (prixTotal: number, m2: number) => (m2 > 0 ? `${nf0.format(Math.round(prixTotal / m2))} €/m²` : "—");

const TZ = "Europe/Paris";

export const date = (d: string | Date | null | undefined, opts: Intl.DateTimeFormatOptions = {}) => {
  if (!d) return "—";
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: TZ, ...opts }).format(
    new Date(d),
  );
};

export const dateCourte = (d: string | Date | null | undefined) =>
  d ? new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: TZ }).format(new Date(d)) : "—";

export const jourCourt = (d: string | Date) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: TZ }).format(new Date(d));

const cleJour = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
/** « Aujourd'hui », « Hier », « Demain », sinon « ven. 13 nov. ». */
export const jourProche = (d: string | Date) => {
  const ecart = Math.round((Date.parse(cleJour(new Date(d))) - Date.parse(cleJour(new Date()))) / 86400000);
  if (ecart === 0) return "Aujourd'hui";
  if (ecart === -1) return "Hier";
  if (ecart === 1) return "Demain";
  return jourCourt(d);
};

export const jourLong = (d: string | Date) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: TZ }).format(new Date(d));

export const heure = (d: string | Date | null | undefined) =>
  d
    ? new Intl.DateTimeFormat("fr-FR", { hour: "numeric", minute: "2-digit", timeZone: TZ })
        .format(new Date(d))
        .replace(":", " h ")
        .replace(/ h 00$/, " h")
    : "—";

export const dateHeure = (d: string | Date | null | undefined) =>
  d
    ? `${new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: TZ }).format(new Date(d))} à ${heure(d)}`
    : "—";

export const dateHeurePrecise = (d: string | Date | null | undefined) =>
  d
    ? new Intl.DateTimeFormat("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        timeZone: TZ,
      }).format(new Date(d))
    : "—";

export function relatif(d: string | Date | null | undefined): string {
  if (!d) return "—";
  const ms = Date.now() - new Date(d).getTime();
  const futur = ms < 0;
  const s = Math.abs(ms) / 1000;
  const pref = futur ? "dans " : "il y a ";
  if (s < 45) return futur ? "dans un instant" : "à l'instant";
  if (s < 3600) return `${pref}${Math.round(s / 60)} min`;
  if (s < 86400) return `${pref}${Math.round(s / 3600)} h`;
  const j = Math.round(s / 86400);
  if (j === 1) return futur ? "demain" : "hier";
  if (j < 30) return `${pref}${j} jours`;
  const m = Math.round(j / 30);
  if (m < 12) return `${pref}${m} mois`;
  return `${pref}${Math.round(m / 12)} an${Math.round(m / 12) > 1 ? "s" : ""}`;
}

export function joursRestants(d: string | Date): number {
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
}

export const telephone = (t: string | null | undefined) => {
  if (!t) return "—";
  const chiffres = t.replace(/\D/g, "").replace(/^33/, "0");
  return chiffres.length === 10 ? chiffres.replace(/(\d{2})(?=\d)/g, "$1 ").trim() : t;
};

export const initiales = (prenom?: string | null, nom?: string | null) =>
  `${(prenom ?? "").trim().charAt(0)}${(nom ?? "").trim().charAt(0)}`.toUpperCase() || "?";

export const pluriel = (n: number, singulier: string, plurielForme?: string) =>
  `${nombre(n)} ${n > 1 ? (plurielForme ?? `${singulier}s`) : singulier}`;

export const LIBELLES_CANAL: Record<string, string> = { telephone: "Téléphone", sms: "SMS", email: "E-mail" };

export const LIBELLES_EXTERIEUR: Record<string, string> = {
  jardin: "Jardin",
  terrasse: "Terrasse",
  balcon: "Balcon",
  cour: "Cour",
  loggia: "Loggia",
};
