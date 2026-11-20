// « IA » de correspondance : note sur 100 et deux phrases, calculées à partir des vrais critères
// de l'acheteur et des vraies caractéristiques du bien (distances, zone, budget…).
import type { Bien, Client, LieuRecherche, Recherche } from "../../lib/types.ts";
import { dansPolygone, distanceAuPolygone, distanceM, metroLePlusProche, minutesAPied, minutesAVelo } from "../geo.ts";

export interface AnalyseCorrespondance {
  note: number;
  pourquoi: string;
  points_forts: string[];
  vigilance?: string;
  faits: {
    dansZone: boolean;
    distanceZone: number;
    ecartBudget: number; // ratio prix / budget max - 1
    trajet?: { lieu: LieuRecherche; minutes: number; mode: "à pied" | "à vélo" };
    exterieur?: string;
    indispensablesOk: string[];
    indispensablesKo: string[];
    bonusOk: string[];
  };
}

const fem = (b: Bien) => b.type === "maison";
const nf = new Intl.NumberFormat("fr-FR");
export const euros = (n: number) => `${nf.format(n)} €`;

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const contient = (b: Bien, re: RegExp) => re.test(b.description) || b.atouts.some((a) => re.test(a)) || re.test(b.titre);

export function exterieurPrincipal(b: Bien): string | undefined {
  const e = [...b.exterieurs].sort((x, y) => (y.surface ?? 0) - (x.surface ?? 0))[0];
  if (!e) return undefined;
  const nom = { jardin: "un jardin", terrasse: "une terrasse", balcon: "un balcon", cour: "une cour", loggia: "une loggia" }[e.type];
  const orient = e.orientation
    ? e.orientation === "sud"
      ? e.type === "balcon" || e.type === "terrasse" || e.type === "loggia"
        ? "plein sud"
        : "plein sud"
      : `exposé${e.type === "terrasse" || e.type === "cour" || e.type === "loggia" ? "e" : ""} ${e.orientation}`
    : "";
  const surface = e.surface && e.surface >= 8 ? ` de ${nf.format(e.surface)} m²` : "";
  return `${nom}${surface}${orient ? " " + orient : ""}`;
}

/** Trajet le plus parlant vers un lieu de l'acheteur. */
function meilleurTrajet(b: Bien, r: Recherche) {
  const trajets = r.lieux.map((l) => {
    const d = distanceM(b, l);
    const pied = minutesAPied(d);
    return pied <= 15
      ? { lieu: l, minutes: pied, mode: "à pied" as const }
      : { lieu: l, minutes: minutesAVelo(d), mode: "à vélo" as const };
  });
  // le premier lieu est celui qui compte le plus (école, travail) : on le cite s'il est raisonnablement proche
  if (trajets[0] && trajets[0].minutes <= 15) return trajets[0];
  return trajets.sort((a, b2) => a.minutes - b2.minutes)[0];
}

const BONUS: [RegExp, string][] = [
  [/garage/i, "un garage"],
  [/chemin/i, "une cheminée"],
  [/sud/i, "l'exposition plein sud"],
  [/ascenseur/i, "l'ascenseur"],
  [/parking|stationnement/i, "une place de parking"],
  [/balcon/i, "un balcon"],
  [/cave/i, "une cave"],
  [/verri/i, "une verrière"],
  [/gare/i, "la gare à moins de 15 minutes"],
  [/gayeulles/i, "le parc des Gayeulles à pied"],
  [/chateaubriand/i, "le lycée Chateaubriand tout proche"],
  [/contemporaine|architecte/i, "une vraie signature d'architecte"],
  [/pompe/i, "une pompe à chaleur"],
  [/terrasse/i, "une terrasse"],
  [/charges/i, "des charges réduites"],
  [/ext[ée]rieur/i, "un extérieur"],
  [/eau|vilaine|canal/i, "les bords de Vilaine à deux pas"],
];
const phraseBonus = (label: string) => BONUS.find(([re]) => re.test(label))?.[1] ?? label.charAt(0).toLowerCase() + label.slice(1);

function lieuCite(texte: string, r: Recherche): LieuRecherche | undefined {
  const t = texte.toLowerCase();
  return r.lieux.find((l) => l.nom.toLowerCase().split(/\s+/).filter((m) => m.length > 3).some((m) => t.includes(m)));
}

/** Vérifie un critère libre (indispensable ou bonus). null = non vérifiable. */
export function verifierCritere(texte: string, b: Bien, r: Recherche): boolean | null {
  const t = texte.toLowerCase();
  const nbCh = t.match(/(\d+)\s*chambres?/);
  if (nbCh) return b.chambres >= Number(nbCh[1]);
  const delai = t.match(/moins de (\d+)\s*min/);
  if (delai) {
    const lieu = lieuCite(t, r) ?? r.lieux[0];
    if (!lieu) return null;
    const d = distanceM(b, lieu);
    return t.includes("pied") ? minutesAPied(d) <= Number(delai[1]) : Math.min(minutesAPied(d), minutesAVelo(d)) <= Number(delai[1]);
  }
  if (/plain-pied/.test(t)) return b.etage === 0 || Boolean(b.ascenseur) || contient(b, /plain-pied/i);
  if (/jardin/.test(t)) return b.exterieurs.some((e) => e.type === "jardin");
  if (/terrasse/.test(t)) return b.exterieurs.some((e) => e.type === "terrasse");
  if (/balcon/.test(t)) return b.exterieurs.some((e) => e.type === "balcon" || e.type === "terrasse");
  if (/ext[ée]rieur/.test(t)) return b.exterieurs.length > 0;
  if (/garage/.test(t)) return /garage/i.test(b.stationnement ?? "");
  if (/parking|stationnement/.test(t)) return /parking|garage|place|allée/i.test(b.stationnement ?? "");
  if (/ascenseur/.test(t)) return Boolean(b.ascenseur) || b.type === "maison" || b.etage === 0;
  if (/m[ée]tro|transports/.test(t)) return metroLePlusProche(b).distance <= 650;
  if (/atelier/.test(t)) return contient(b, /atelier|verrière/i);
  if (/verri[èe]re/.test(t)) return contient(b, /verrière/i);
  if (/cachet|ancien|caract[èe]re/.test(t)) return (b.annee ?? 2000) < 1950 || contient(b, /moulures|parquet|poutres|colombages|cheminée/i);
  if (/chemin[ée]e/.test(t)) return contient(b, /cheminée/i);
  if (/bureau/.test(t)) return contient(b, /bureau/i) || b.pieces - b.chambres >= 2;
  if (/sud/.test(t)) return b.exterieurs.some((e) => (e.orientation ?? "").includes("sud"));
  if (/cave/.test(t)) return contient(b, /cave/i) || /cave/i.test(b.stationnement ?? "");
  if (/rentabilit/.test(t)) return rendementBrut(b) >= 0.047;
  if (/commerces/.test(t)) return ["Centre historique", "Thabor", "Sévigné – Jeanne d'Arc", "Colombier – Gare", "Saint-Martin"].includes(b.quartier);
  if (/[ée]cole/.test(t)) return true;
  if (/gare/.test(t)) return minutesAPied(distanceM(b, { lat: 48.10356, lng: -1.67233 })) <= 15;
  if (/gayeulles|chateaubriand|campus|chu|parc/.test(t)) {
    const lieu = lieuCite(t, r);
    if (!lieu) return null;
    const d = distanceM(b, lieu);
    return minutesAPied(d) <= 20 || minutesAVelo(d) <= 10;
  }
  if (/contemporaine|architecte/.test(t)) return (b.annee ?? 0) >= 2000 || contient(b, /architecte|contemporaine/i);
  if (/pompe/.test(t)) return contient(b, /pompe à chaleur/i);
  if (/charges/.test(t)) return (b.charges ?? 0) <= 100;
  if (/eau|vilaine|canal/.test(t)) return contient(b, /vilaine|canal|berges/i);
  return null;
}

export function rendementBrut(b: Bien): number {
  return (loyerEstime(b) * 12) / b.prix;
}

/** Loyer mensuel hors charges estimé (repères rennais). */
export function loyerEstime(b: Bien): number {
  const loyerM2 = b.surface < 35 ? 21 : b.surface < 55 ? 18 : 14.5;
  return Math.round((b.surface * loyerM2) / 10) * 10;
}

export function zoneDeRecherche(r: Recherche): string {
  if (r.zone.mode === "dessin") return r.zone.libelle;
  const q = r.zone.quartiers;
  return q.length <= 2 ? q.join(" et ") : `${q.slice(0, -1).join(", ")} et ${q[q.length - 1]}`;
}

function liste(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}`;
}

export function analyserCorrespondance(acheteur: Client, b: Bien): AnalyseCorrespondance {
  const r = acheteur.recherche!;
  let note = 92;
  const ko: string[] = [];
  const ok: string[] = [];
  const bonusOk: string[] = [];

  if (!r.types.includes(b.type)) note -= 45;

  const ratio = b.prix / r.budget_max;
  if (ratio > 1) note -= ratio <= 1.03 ? 4 : ratio <= 1.06 ? 9 : ratio <= 1.1 ? 16 : ratio <= 1.2 ? 28 : 42;
  else if (r.budget_min && b.prix < r.budget_min * 0.75) note -= 8;

  let dansZone: boolean;
  let distanceZone = 0;
  if (r.zone.mode === "dessin") {
    dansZone = dansPolygone(b, r.zone.polygone);
    distanceZone = dansZone ? 0 : distanceAuPolygone(b, r.zone.polygone);
  } else {
    dansZone = r.zone.quartiers.includes(b.quartier);
    distanceZone = dansZone ? 0 : 1200;
  }
  if (!dansZone) note -= distanceZone < 400 ? 8 : distanceZone < 1000 ? 17 : 24;

  if (b.surface < r.surface_min) note -= Math.min(26, Math.round((1 - b.surface / r.surface_min) * 110));
  if (b.chambres < r.chambres_min) note -= 14 * (r.chambres_min - b.chambres);
  if (b.pieces < r.pieces_min) note -= 5 * (r.pieces_min - b.pieces);

  const extOk = r.exterieur_types?.length
    ? b.exterieurs.some((e) => r.exterieur_types!.includes(e.type))
    : b.exterieurs.length > 0;
  if (r.exterieur === "indispensable" && !extOk) note -= b.exterieurs.length ? 12 : 26;
  if (r.exterieur === "souhaite" && !extOk) note -= 7;

  for (const c of r.indispensables) {
    const v = verifierCritere(c, b, r);
    if (v === false) {
      note -= /rentabilit/i.test(c) ? 20 : /moins de \d+\s*min/i.test(c) ? 14 : 11;
      ko.push(c);
    } else if (v === true) ok.push(c);
  }
  for (const c of r.bonus) if (verifierCritere(c, b, r) === true) bonusOk.push(c);
  note += Math.min(6, bonusOk.length * 2);

  const trajet = meilleurTrajet(b, r);
  if (trajet && trajet.mode === "à vélo" && trajet.minutes > 15) note -= 6;

  note += (hash(acheteur.id + b.id) % 5) - 2;
  note = Math.max(14, Math.min(97, Math.round(note)));

  // ── Les deux phrases ──
  const exterieur = b.exterieurs.length ? exterieurPrincipal(b) : undefined;
  const forts: string[] = [];
  const investisseur = r.indispensables.some((x) => /rentabilit/i.test(x));
  if (investisseur) {
    forts.push(`${nf.format(b.surface)} m² à louer environ ${euros(loyerEstime(b))} par mois`);
    forts.push(`une rentabilité brute estimée à ${(rendementBrut(b) * 100).toFixed(1).replace(".", ",")} %`);
  }
  if (investisseur) {
    /* phrase dédiée à la rentabilité */
  } else if (b.chambres >= Math.max(1, r.chambres_min)) forts.push(`${b.chambres} chambre${b.chambres > 1 ? "s" : ""}`);
  else if (b.chambres === 0) forts.push(`${nf.format(b.surface)} m² bien pensés`);
  if (!investisseur && exterieur && extOk) forts.push(exterieur);
  if (/garage/i.test(b.stationnement ?? "") && r.bonus.concat(r.indispensables).some((x) => /garage|parking|stationnement/i.test(x)))
    forts.push("un garage");
  else if (contient(b, /verrière/i) && r.indispensables.concat(r.bonus).some((x) => /atelier|verri/i.test(x))) forts.push("un atelier sous verrière");
  else if (b.ascenseur && r.indispensables.concat(r.bonus).some((x) => /ascenseur|plain/i.test(x))) forts.push("l'ascenseur");
  else if (contient(b, /cheminée|moulures/i) && r.indispensables.concat(r.bonus).some((x) => /cachet|chemin/i.test(x))) forts.push("tout le cachet de l'ancien");
  if (forts.length < 2) forts.push(`${nf.format(b.surface)} m²`);

  let phrase1 = liste(forts.slice(0, 3));
  phrase1 = phrase1.charAt(0).toUpperCase() + phrase1.slice(1);
  const koDistance = ko.some((c) => /moins de \d+\s*min/i.test(c));
  if (trajet && trajet.minutes <= 15 && !koDistance) {
    const vise = /école|collège|lycée/i.test(trajet.lieu.nom) ? " que vous visiez" : "";
    phrase1 += `, à ${trajet.minutes} min ${trajet.mode} ${trajet.lieu.court.replace(/^le /, "du ").replace(/^la /, "de la ").replace(/^l'/, "de l'").replace(/^les /, "des ")}${vise}`;
  } else if (!dansZone && distanceZone < 400) {
    phrase1 += `, à ${Math.round(distanceZone / 10) * 10} m de votre zone`;
  } else {
    phrase1 += `, ${dansZone ? "en plein" : "près du"} ${b.quartier === "Centre historique" ? "centre historique" : `quartier ${b.quartier}`}`;
  }
  phrase1 += ".";

  const il = fem(b) ? "elle" : "il";
  const propose = fem(b) ? "Proposée" : "Proposé";
  let phrase2: string;
  const dejaDit = phrase1.toLowerCase();
  const extras = bonusOk
    .map(phraseBonus)
    .filter((p) => !dejaDit.includes(p.replace(/^(un|une|l'|le|la|les|des) /, "").split(" ")[0]));
  if (ko.length) {
    const premier = ko[0];
    const ch = premier.match(/(\d+)\s*chambres?/);
    if (ch) phrase2 = `En revanche, ${il} ne compte que ${b.chambres} chambre${b.chambres > 1 ? "s" : ""} quand vous en souhaitez ${ch[1]}.`;
    else if (/moins de \d+\s*min/i.test(premier)) {
      const lieu = lieuCite(premier, r) ?? r.lieux[0];
      const d = lieu ? distanceM(b, lieu) : 0;
      phrase2 = lieu
        ? `En revanche, ${lieu.court} est à ${minutesAPied(d)} min à pied, au-delà de ce que vous souhaitiez.`
        : `Point de vigilance : ${premier.charAt(0).toLowerCase() + premier.slice(1)}.`;
    } else if (/rentabilit/i.test(premier)) {
      phrase2 = `En revanche, sa rentabilité reste sous les 5 % que vous visez, à ${euros(b.prix)}.`;
    } else phrase2 = `Point de vigilance : ${il} ne répond pas au critère « ${premier.charAt(0).toLowerCase() + premier.slice(1)} ».`;
  } else if (ratio > 1.06) {
    phrase2 = `Seul frein : son prix, ${Math.round((ratio - 1) * 100)} % au-dessus de votre budget de ${euros(r.budget_max)}.`;
  } else if (ratio > 1) {
    phrase2 = `À ${euros(b.prix)}, ${il} dépasse votre budget de ${Math.max(1, Math.round((ratio - 1) * 100))} % : une marge de négociation reste possible.`;
  } else if (!dansZone) {
    phrase2 = `${propose} à ${euros(b.prix)}, ${il} se situe juste en dehors de ${r.zone.mode === "dessin" ? "la zone que vous avez dessinée" : "vos quartiers"}.`;
  } else if (extras.length) {
    phrase2 = `${propose} à ${euros(b.prix)}, ${il} reste dans votre budget. En prime : ${liste(extras.slice(0, 2))}.`;
  } else {
    phrase2 = `${propose} à ${euros(b.prix)}, ${il} reste dans votre budget${r.zone.mode === "dessin" ? ", au cœur de la zone que vous avez dessinée" : ""}.`;
  }

  const points: string[] = [];
  if (b.chambres >= r.chambres_min && b.chambres > 0) points.push(`${b.chambres} ch.`);
  if (exterieur && extOk) points.push(b.exterieurs[0].type === "jardin" ? `Jardin${b.exterieurs[0].surface ? ` ${b.exterieurs[0].surface} m²` : ""}` : exterieur.replace(/^un |^une /, "").replace(/^./, (c) => c.toUpperCase()));
  if (trajet && trajet.minutes <= 15) points.push(`${trajet.minutes} min ${trajet.mode === "à pied" ? "à pied" : "à vélo"}`);
  if (ratio <= 1) points.push("Dans le budget");
  for (const bo of bonusOk.slice(0, 2)) points.push(bo);

  let vigilance: string | undefined;
  if (ko.length) vigilance = ko[0];
  else if (ratio > 1) vigilance = `Budget dépassé de ${Math.max(1, Math.round((ratio - 1) * 100))} %`;
  else if (/rafraîchir|à refaire|travaux/i.test(b.description)) vigilance = "Travaux à prévoir";
  else if (["E", "F", "G"].includes(b.dpe)) vigilance = `DPE ${b.dpe}`;

  return {
    note,
    pourquoi: `${phrase1} ${phrase2}`,
    points_forts: points.slice(0, 4),
    vigilance,
    faits: { dansZone, distanceZone, ecartBudget: ratio - 1, trajet, exterieur, indispensablesOk: ok, indispensablesKo: ko, bonusOk },
  };
}
