// Données et petites fonctions partagées par les designs (accueil, numéros d'édition, couleurs du thème).
import { useMemo } from "react";
import { useEtat } from "@/demo/store";
import { compteurs } from "@/demo/selecteurs";
import type { Bien, Client, Message } from "@/lib/types";

export function prochaineHeure() {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  const h = Number(new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hourCycle: "h23", timeZone: "Europe/Paris" }).formatToParts(d).find((p) => p.type === "hour")?.value ?? d.getHours());
  return `${h} h`;
}

export function minutesDepuisHeurePile() {
  return Math.max(2, new Date().getMinutes());
}

/** Numéro de semaine ISO (pour le « N° 47 » de l'édition). */
export function numeroSemaine(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const jour = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - jour);
  const debut = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - debut.getTime()) / 86400000 + 1) / 7);
}

export interface EnAttente {
  message: Message;
  bien: Bien;
  client?: Client;
}

/** Ce que montrent tous les accueils : compteurs et biens des messages à valider. */
export function useAccueil() {
  const etat = useEtat();
  const c = useMemo(() => compteurs(etat), [etat]);
  const enAttente = useMemo<EnAttente[]>(
    () =>
      etat.messages
        .filter((m) => m.statut === "a_valider")
        .map((m) => ({ message: m, bien: etat.biens.find((b) => b.id === m.bien_id)!, client: etat.clients.find((x) => x.id === m.client_id) }))
        .filter((x) => Boolean(x.bien)),
    [etat],
  );
  return { c, enAttente, agence: etat.agence };
}

/** Valeur d'une variable de couleur du thème actif (pour les graphiques et la carte). */
export function couleurTheme(nom: string, repli = "#1F3A2E"): string {
  try {
    const v = getComputedStyle(document.documentElement).getPropertyValue(`--${nom}`).trim();
    return v || repli;
  } catch {
    return repli;
  }
}

export const deuxChiffres = (n: number) => String(n).padStart(2, "0");
