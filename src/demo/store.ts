// État de la démo : en mémoire, persisté dans le téléphone (localStorage), recalé sur aujourd'hui.
import { useSyncExternalStore } from "react";
import { creerEtatInitial, VERSION_ETAT, type Etat } from "./seed.ts";
import { jourParis, joursEntre } from "./temps.ts";

const CLE = "corvel.demo";

const ISO_COMPLET = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const ISO_JOUR = /^\d{4}-\d{2}-\d{2}$/;

/** Décale toutes les dates de l'état de N jours (la démo reste « d'aujourd'hui » quand on la rouvre). */
function decaler(valeur: unknown, jours: number): unknown {
  if (typeof valeur === "string") {
    if (ISO_COMPLET.test(valeur)) return new Date(Date.parse(valeur) + jours * 86400000).toISOString();
    if (ISO_JOUR.test(valeur)) {
      const d = new Date(`${valeur}T12:00:00Z`);
      d.setUTCDate(d.getUTCDate() + jours);
      return d.toISOString().slice(0, 10);
    }
    return valeur;
  }
  if (Array.isArray(valeur)) return valeur.map((v) => decaler(v, jours));
  if (valeur && typeof valeur === "object") {
    const o: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(valeur)) o[k] = decaler(v, jours);
    return o;
  }
  return valeur;
}

function charger(): Etat {
  try {
    const brut = localStorage.getItem(CLE);
    if (brut) {
      const e = JSON.parse(brut) as Etat;
      if (e.version === VERSION_ETAT) {
        const aujourdhui = jourParis();
        if (e.ancre !== aujourdhui) {
          const ecart = joursEntre(e.ancre, aujourdhui);
          const recale = decaler(e, ecart) as Etat;
          recale.ancre = aujourdhui;
          return recale;
        }
        return e;
      }
    }
  } catch {
    /* stockage indisponible ou corrompu : on repart de zéro */
  }
  return creerEtatInitial();
}

let etat: Etat = charger();
const abonnes = new Set<() => void>();

function persister() {
  try {
    localStorage.setItem(CLE, JSON.stringify(etat));
  } catch {
    /* navigation privée : la démo fonctionne quand même, sans mémoire */
  }
}
persister();

function notifier() {
  for (const f of abonnes) f();
}

export function lireEtat(): Etat {
  return etat;
}

export function abonner(f: () => void) {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

/** Modifie l'état (la recette reçoit un brouillon modifiable). */
export function maj(recette: (brouillon: Etat) => void) {
  const brouillon = structuredClone(etat);
  recette(brouillon);
  etat = brouillon;
  persister();
  notifier();
}

export function reinitialiserDemo() {
  etat = creerEtatInitial();
  persister();
  notifier();
}

export function useEtat(): Etat {
  return useSyncExternalStore(abonner, lireEtat, lireEtat);
}

// Synchronise plusieurs onglets ouverts (ex. page publique + espace agence)
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === CLE && e.newValue) {
      try {
        etat = JSON.parse(e.newValue) as Etat;
        notifier();
      } catch {
        /* ignoré */
      }
    }
  });
}
