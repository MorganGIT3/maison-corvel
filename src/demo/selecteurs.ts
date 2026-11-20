// Lectures dérivées de l'état (accords valides, compteurs, regroupements).
import type { Bien, Canal, Client, Correspondance, EtatAccord } from "../lib/types.ts";
import type { Etat } from "./seed.ts";

export const CANAUX: Canal[] = ["telephone", "sms", "email"];
export const SEUIL_TROUVE = 80;

export function accordsClient(e: Etat, clientId: string): Record<Canal, EtatAccord> {
  const maintenant = new Date().toISOString();
  const res = {} as Record<Canal, EtatAccord>;
  for (const canal of CANAUX) {
    const c = e.consentements
      .filter((x) => x.client_id === clientId && x.canal === canal)
      .sort((a, b) => b.recueilli_le.localeCompare(a.recueilli_le))[0];
    if (!c) res[canal] = { canal, valide: false, statut: "aucun" };
    else if (c.statut === "retire") res[canal] = { canal, valide: false, statut: "retire", consentement: c };
    else if (c.statut === "expire" || c.expire_le < maintenant) res[canal] = { canal, valide: false, statut: "expire", consentement: c };
    else res[canal] = { canal, valide: true, statut: "accorde", consentement: c };
  }
  return res;
}

export function aUnAccord(e: Etat, clientId: string): boolean {
  const a = accordsClient(e, clientId);
  return CANAUX.some((c) => a[c].valide);
}

export function compteurs(e: Etat) {
  return {
    biens_trouves: e.correspondances.filter((c) => c.note >= SEUIL_TROUVE && (c.statut === "nouveau" || c.statut === "message")).length,
    messages_a_valider: e.messages.filter((m) => m.statut === "a_valider").length,
    notifications_non_lues: e.notifications.filter((n) => !n.lu).length,
  };
}

export function correspondancesAcheteur(e: Etat, acheteurId: string): (Correspondance & { bien: Bien })[] {
  const biens = new Map(e.biens.map((b) => [b.id, b]));
  return e.correspondances
    .filter((c) => c.acheteur_id === acheteurId && biens.get(c.bien_id)?.statut === "disponible")
    .map((c) => ({ ...c, bien: biens.get(c.bien_id)! }))
    .sort((a, b) => b.note - a.note);
}

export function meilleureCorrespondance(e: Etat, acheteurId: string) {
  return correspondancesAcheteur(e, acheteurId).filter((c) => c.statut !== "ecarte")[0];
}

export const clientParId = (e: Etat, id?: string): Client | undefined => (id ? e.clients.find((c) => c.id === id) : undefined);
export const bienParId = (e: Etat, id?: string): Bien | undefined => (id ? e.biens.find((b) => b.id === id) : undefined);
export const agentParId = (e: Etat, id?: string) => (id ? e.agents.find((a) => a.id === id) : undefined) ?? e.agents[0];
