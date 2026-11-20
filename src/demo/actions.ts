// Actions de la démo : tout se passe dans le navigateur, avec des délais réalistes.
import type { Bien, Canal, Client, Conversation, Correspondance, Dossier, Estimation, Message, MessageChat, NotificationCorvel, Piece, RendezVous } from "../lib/types.ts";
import { ACCUEIL } from "./ia/chat.ts";
import { BIENS_AJOUT_DEMO } from "../data/biens.ts";
import { texteAccord } from "../data/agence.ts";
import { lireEtat, maj } from "./store.ts";
import { bienDepuisDemo, nouvelId, type Etat } from "./seed.ts";
import { attendre } from "./flux.ts";
import { accordsClient, agentParId } from "./selecteurs.ts";
import { analyserCorrespondance, type AnalyseCorrespondance } from "./ia/correspondance.ts";
import { rediger } from "./ia/redaction.ts";
import { aParis, plusJours } from "./temps.ts";

const maintenant = () => new Date().toISOString();

function journaliser(e: Etat, agentId: string, action: string, cible: string, details?: string) {
  e.journal.unshift({ id: nouvelId("j"), quand: maintenant(), agent_id: agentId, action, cible, details });
}

export function notifier(n: Omit<NotificationCorvel, "id" | "lu" | "cree_le">) {
  maj((e) => {
    e.notifications.unshift({ ...n, id: nouvelId("n"), lu: false, cree_le: maintenant() });
  });
}

export function marquerNotificationsLues() {
  maj((e) => {
    for (const n of e.notifications) n.lu = true;
  });
}

// ── Messages ──

export class EnvoiBloque extends Error {
  canal: Canal;
  constructor(canal: Canal, message: string) {
    super(message);
    this.canal = canal;
  }
}

/** « Valider et envoyer » : vérifie l'accord de chaque canal, puis simule l'envoi. */
export async function validerEtEnvoyer(messageId: string, agentId: string): Promise<Message> {
  const e = lireEtat();
  const m = e.messages.find((x) => x.id === messageId);
  if (!m) throw new Error("Message introuvable.");
  const accords = accordsClient(e, m.client_id);
  for (const canal of m.canaux) {
    if (!accords[canal].valide) {
      throw new EnvoiBloque(canal, `Envoi bloqué : pas d'accord valide pour le canal ${canal === "email" ? "e-mail" : canal.toUpperCase()}.`);
    }
  }
  await attendre(900 + Math.random() * 500);
  let resultat!: Message;
  maj((d) => {
    const msg = d.messages.find((x) => x.id === messageId)!;
    const client = d.clients.find((c) => c.id === msg.client_id)!;
    msg.statut = "envoye";
    msg.valide_par = agentId;
    msg.valide_le = maintenant();
    msg.envoi = msg.canaux.map((canal) => ({ canal, a: canal === "email" ? client.email : client.telephone, le: maintenant() }));
    if (msg.correspondance_id) {
      const c = d.correspondances.find((x) => x.id === msg.correspondance_id);
      if (c) c.statut = "envoye";
    }
    if (msg.type === "compte_rendu" && msg.rdv_id) {
      const r = d.rdv.find((x) => x.id === msg.rdv_id);
      if (r) {
        r.cr_statut = "envoye";
        r.cr_envoye_le = maintenant();
        r.cr_envoye_par = agentId;
      }
    }
    journaliser(d, agentId, "Message validé et envoyé", `${client.nom_affiche}${msg.bien_id ? ` · ${msg.bien_id}` : ""}`);
    resultat = msg;
  });
  return resultat;
}

export async function refuserMessage(messageId: string, agentId: string, motif: string) {
  await attendre(350);
  maj((d) => {
    const msg = d.messages.find((x) => x.id === messageId)!;
    const client = d.clients.find((c) => c.id === msg.client_id);
    msg.statut = "refuse";
    msg.refuse_par = agentId;
    msg.refuse_le = maintenant();
    msg.motif_refus = motif || undefined;
    if (msg.correspondance_id) {
      const c = d.correspondances.find((x) => x.id === msg.correspondance_id);
      if (c) c.statut = "nouveau";
    }
    journaliser(d, agentId, "Message refusé", `${client?.nom_affiche ?? ""}${msg.bien_id ? ` · ${msg.bien_id}` : ""}`, motif || undefined);
  });
}

export function modifierMessage(messageId: string, agentId: string, champs: Pick<Message, "objet" | "corps" | "sms" | "canaux">) {
  maj((d) => {
    const msg = d.messages.find((x) => x.id === messageId)!;
    Object.assign(msg, champs);
    msg.modifie_par = agentId;
    msg.modifie_le = maintenant();
    journaliser(d, agentId, "Message modifié", msg.objet);
  });
}

export function ecarterCorrespondance(id: string, agentId: string) {
  maj((d) => {
    const c = d.correspondances.find((x) => x.id === id);
    if (c) c.statut = "ecarte";
    journaliser(d, agentId, "Bien écarté pour un acheteur", id);
  });
}

/** Crée (ou remplace) le brouillon de message d'une correspondance. */
export function creerBrouillon(e: Etat, acheteur: Client, bien: Bien, an: AnalyseCorrespondance, nouveau: boolean): Message {
  const agent = agentParId(e, acheteur.agent_id);
  const r = rediger(acheteur, bien, an, agent, `maisoncorvel.fr/b/${bien.id}`, nouveau);
  const accords = accordsClient(e, acheteur.id);
  const canaux = (["email", "sms"] as Canal[]).filter((c) => accords[c].valide);
  return {
    id: nouvelId("msg"),
    type: "proposition",
    client_id: acheteur.id,
    bien_id: bien.id,
    correspondance_id: `cor_${acheteur.id}_${bien.id}`,
    canaux,
    objet: r.objet,
    corps: r.corps,
    sms: r.sms,
    statut: "a_valider",
    cree_le: maintenant(),
  };
}

export function enregistrerMessage(m: Message) {
  maj((d) => {
    d.messages = d.messages.filter((x) => !(x.correspondance_id === m.correspondance_id && x.statut === "a_valider"));
    d.messages.unshift(m);
    const c = d.correspondances.find((x) => x.id === m.correspondance_id);
    if (c) c.statut = "message";
  });
}

// ── Correspondances ──

export function enregistrerCorrespondance(acheteurId: string, bienId: string, an: AnalyseCorrespondance, source: Correspondance["source"]) {
  maj((d) => {
    const id = `cor_${acheteurId}_${bienId}`;
    const existante = d.correspondances.find((x) => x.id === id);
    const valeurs = { note: an.note, pourquoi: an.pourquoi, points_forts: an.points_forts, vigilance: an.vigilance };
    if (existante) Object.assign(existante, valeurs);
    else
      d.correspondances.push({
        id,
        acheteur_id: acheteurId,
        bien_id: bienId,
        ...valeurs,
        statut: "nouveau",
        source,
        cree_le: maintenant(),
      });
  });
}

/** « Ajouter un bien (démo) » : fait arriver le prochain bien de la réserve. */
export function ajouterBienDemo(): Bien {
  const e = lireEtat();
  const deja = new Set(e.biens.map((b) => b.id));
  const reserve = BIENS_AJOUT_DEMO.filter((b) => !deja.has(b.reference));
  const modele = reserve[0] ?? BIENS_AJOUT_DEMO[e.demo.prochain_bien % BIENS_AJOUT_DEMO.length];
  let bien = bienDepuisDemo(modele, maintenant());
  bien.demo_ajout = true;
  if (deja.has(bien.id)) {
    // toute la réserve est déjà arrivée : on recrée une copie fraîche
    const n = e.biens.filter((b) => b.id.startsWith(modele.reference)).length;
    bien = { ...bien, id: `${modele.reference}-${n + 1}`, reference: `${modele.reference}-${n + 1}` };
  }
  maj((d) => {
    d.biens.unshift(bien);
    d.demo.prochain_bien += 1;
  });
  return bien;
}

export function analyserPourAcheteurs(bien: Bien): { acheteur: Client; analyse: AnalyseCorrespondance }[] {
  const e = lireEtat();
  return e.clients
    .filter((c) => c.role === "acheteur" && c.recherche)
    .map((acheteur) => ({ acheteur, analyse: analyserCorrespondance(acheteur, bien) }))
    .sort((a, b) => b.analyse.note - a.analyse.note);
}

// ── Accords ──

export function ajouterAccords(clientId: string, canaux: Canal[], source: string, appareil = "Formulaire du site") {
  maj((d) => {
    for (const canal of canaux) {
      const recueilli = maintenant();
      d.consentements.push({
        id: nouvelId("acc"),
        client_id: clientId,
        canal,
        statut: "accorde",
        texte: texteAccord(d.agence, canal),
        version: d.agence.textes_accord.version,
        source,
        recueilli_le: recueilli,
        expire_le: plusJours(recueilli, 365),
        conserver_jusqu_au: plusJours(recueilli, 365 * 3),
        appareil,
      });
    }
  });
}

export function retirerAccord(clientId: string, canal: Canal | "tous", mode: "oral" | "lien", agentId?: string, note?: string) {
  maj((d) => {
    for (const c of d.consentements) {
      if (c.client_id === clientId && c.statut === "accorde" && (canal === "tous" || c.canal === canal)) {
        c.statut = "retire";
        c.retire_le = maintenant();
        c.retrait_mode = mode;
        c.retrait_note = note;
        c.retrait_agent = agentId;
      }
    }
    const client = d.clients.find((x) => x.id === clientId);
    if (agentId) journaliser(d, agentId, mode === "oral" ? "Retrait d'accord noté (oral)" : "Retrait d'accord", `${client?.nom_affiche ?? ""} · ${canal === "tous" ? "tous les canaux" : canal}`, note);
    // les messages en attente vers ce canal ne peuvent plus partir
    for (const m of d.messages) {
      if (m.client_id === clientId && m.statut === "a_valider") m.canaux = m.canaux.filter((x) => canal !== "tous" && x !== canal);
    }
  });
}

// ── Agenda ──

export function creerRdv(r: Omit<RendezVous, "id" | "cr_statut">): RendezVous {
  const nouveau: RendezVous = { ...r, id: nouvelId("rdv"), cr_statut: "aucun" };
  maj((d) => {
    d.rdv.push(nouveau);
  });
  return nouveau;
}

/** Créneaux libres d'un agent (9 h 30 – 18 h, du lundi au samedi), en évitant son agenda. */
export function creneauxLibres(agentId: string, nb = 6, apresJours = 1): { debut: string; fin: string }[] {
  const e = lireEtat();
  const pris = e.rdv.filter((r) => r.agent_id === agentId && r.statut !== "annule");
  const res: { debut: string; fin: string }[] = [];
  const heures = ["09:30", "11:00", "14:00", "16:30", "18:00"];
  for (let j = apresJours; j < apresJours + 21 && res.length < nb; j++) {
    const jourSemaine = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Europe/Paris" }).format(new Date(aParis(j, "12:00")));
    if (jourSemaine === "Sun") continue;
    let parJour = 0;
    for (const h of heures) {
      const debut = aParis(j, h);
      const fin = new Date(new Date(debut).getTime() + 45 * 60000).toISOString();
      const conflit = pris.some((r) => r.debut < fin && r.fin > debut);
      if (conflit || Date.parse(debut) < Date.now() + 3600000) continue;
      res.push({ debut, fin });
      parJour++;
      if (parJour >= 2 || res.length >= nb) break;
    }
  }
  return res;
}

// ── Estimations ──


export function enregistrerEstimation(
  e: Omit<Estimation, "id" | "cree_le" | "statut" | "source" | "client_id" | "accords">,
  accords: Canal[],
  source: Estimation["source"] = "site",
): Estimation {
  const id = nouvelId("est");
  let client_id: string | undefined;
  const estimation: Estimation = { ...e, id, accords, statut: "nouvelle", source, cree_le: maintenant() };
  maj((d) => {
    if (e.prenom && (e.email || e.telephone)) {
      client_id = nouvelId("v");
      d.clients.push({
        id: client_id,
        role: "vendeur",
        civilite: "",
        prenom: e.prenom,
        nom: e.nom ?? "",
        nom_affiche: `${e.prenom} ${e.nom ?? ""}`.trim(),
        email: e.email ?? "",
        telephone: e.telephone ?? "",
        adresse: e.adresse,
        agent_id: e.type === "maison" ? "thomas" : "ines",
        source: "Estimation en ligne",
        projet: `A estimé ${e.type === "maison" ? "sa maison" : "son appartement"} (${e.surface} m²) sur le site.`,
        particulier: true,
        cree_le: maintenant(),
      });
      estimation.client_id = client_id;
    }
    d.estimations.unshift(estimation);
    d.notifications.unshift({
      id: nouvelId("n"),
      type: "estimation",
      titre: `Nouvelle estimation : ${e.adresse.split(",")[0]}`,
      corps: `${e.type === "maison" ? "Maison" : "Appartement"} ${e.surface} m² · ${accords.length ? `accord ${accords.map((a) => (a === "email" ? "e-mail" : a === "sms" ? "SMS" : "téléphone")).join(", ")}` : "sans accord de contact"}`,
      lien: "/estimations",
      lu: false,
      cree_le: maintenant(),
    });
  });
  if (client_id && accords.length) ajouterAccords(client_id, accords, "Estimation en ligne");
  return estimation;
}

export function majEstimation(id: string, champs: Partial<Estimation>) {
  maj((d) => {
    const e = d.estimations.find((x) => x.id === id);
    if (e) Object.assign(e, champs);
  });
}

// ── Réglages ──

export function majAgence(recette: (a: Etat["agence"]) => void) {
  maj((d) => recette(d.agence));
}

// ── Dossiers locataires ──


/** URL locales (photos prises en direct) : gardées en mémoire le temps de la session. */
export const apercusLocaux = new Map<string, string>();

export function creerDossier(opts: { prenom: string; nom: string; bienId: string; pieces: Omit<Piece, "id">[] }): string {
  const id = nouvelId("dos");
  const locataireId = nouvelId("l");
  maj((d) => {
    d.clients.push({
      id: locataireId,
      role: "locataire",
      civilite: "",
      prenom: opts.prenom,
      nom: opts.nom,
      nom_affiche: `${opts.prenom} ${opts.nom}`.trim(),
      email: `${opts.prenom}.${opts.nom}`.toLowerCase().replace(/[^a-z.]/g, "") + "@example.com",
      telephone: "06 39 98 47 72",
      agent_id: "malo",
      source: "Candidature location",
      bien_ref: opts.bienId,
      cree_le: maintenant(),
    });
    const dossier: Dossier = {
      id,
      locataire_id: locataireId,
      bien_id: opts.bienId,
      libelle: `Dossier de ${opts.prenom} ${opts.nom}`.trim(),
      statut: "a_analyser",
      depot_direct: true,
      pieces: opts.pieces.map((p) => ({ ...p, id: nouvelId("pc") })),
      cree_le: maintenant(),
    };
    d.dossiers.unshift(dossier);
  });
  return id;
}

export function enregistrerPiece(dossierId: string, pieceId: string, champs: Partial<Piece>) {
  maj((d) => {
    const p = d.dossiers.find((x) => x.id === dossierId)?.pieces.find((x) => x.id === pieceId);
    if (p) Object.assign(p, champs);
  });
}

export function conclureDossier(dossierId: string, champs: Pick<Dossier, "statut" | "synthese" | "revenus_mensuels" | "taux_effort">) {
  maj((d) => {
    const dos = d.dossiers.find((x) => x.id === dossierId);
    if (dos) Object.assign(dos, champs, { analyse_le: maintenant() });
  });
}

// ── Visites ──

export function enregistrerNotes(rdvId: string, notes: string) {
  maj((d) => {
    const r = d.rdv.find((x) => x.id === rdvId);
    if (r) r.notes_dictees = notes;
  });
}

export function enregistrerCompteRendu(rdvId: string, texte: string) {
  maj((d) => {
    const r = d.rdv.find((x) => x.id === rdvId);
    if (r) {
      r.compte_rendu = texte;
      if (r.cr_statut !== "envoye") r.cr_statut = "brouillon";
    }
  });
}

/** Valide et envoie un compte rendu (ou un point hebdo) au vendeur, avec contrôle de son accord. */
export async function envoyerAuVendeur(opts: { vendeurId: string; bienId: string; objet: string; texte: string; agentId: string; rdvId?: string; pointId?: string }) {
  const e = lireEtat();
  const accords = accordsClient(e, opts.vendeurId);
  const canaux = (["email"] as Canal[]).filter((c) => accords[c].valide);
  if (!canaux.length) throw new EnvoiBloque("email", "Envoi bloqué : le vendeur n'a pas d'accord e-mail valide.");
  const m: Message = {
    id: nouvelId("msg"),
    type: opts.rdvId ? "compte_rendu" : "point_hebdo",
    client_id: opts.vendeurId,
    bien_id: opts.bienId,
    rdv_id: opts.rdvId,
    canaux,
    objet: opts.objet,
    corps: opts.texte,
    statut: "a_valider",
    cree_le: maintenant(),
  };
  maj((d) => {
    d.messages.unshift(m);
  });
  const envoye = await validerEtEnvoyer(m.id, opts.agentId);
  if (opts.pointId) {
    maj((d) => {
      const p = d.points.find((x) => x.id === opts.pointId);
      if (p) {
        p.statut = "envoye";
        p.envoye_le = maintenant();
        p.envoye_par = opts.agentId;
        p.contenu = opts.texte;
      }
    });
  }
  if (opts.rdvId) enregistrerCompteRendu(opts.rdvId, opts.texte);
  return envoye;
}

export function enregistrerPoint(p: { id?: string; bien_id: string; semaine: string; contenu: string }) {
  maj((d) => {
    const existant = d.points.find((x) => (p.id ? x.id === p.id : x.bien_id === p.bien_id && x.semaine === p.semaine));
    if (existant) existant.contenu = p.contenu;
    else d.points.unshift({ id: nouvelId("pt"), bien_id: p.bien_id, semaine: p.semaine, contenu: p.contenu, statut: "brouillon", cree_le: maintenant() });
  });
}

// ── Widget 24 h/24 ──


export function nouvelleConversation(): string {
  const id = nouvelId("conv");
  maj((d) => {
    d.conversations.unshift({
      id,
      qualification: {},
      messages: [{ id: nouvelId("cm"), role: "ia", texte: ACCUEIL, cree_le: maintenant() }],
      statut: "en_cours",
      accords: [],
      cree_le: maintenant(),
      maj_le: maintenant(),
    });
  });
  return id;
}

export function ajouterMessageChat(convId: string, m: Omit<MessageChat, "id" | "cree_le">): string {
  const id = nouvelId("cm");
  maj((d) => {
    const c = d.conversations.find((x) => x.id === convId);
    if (!c) return;
    c.messages.push({ ...m, id, cree_le: maintenant() });
    c.maj_le = maintenant();
  });
  return id;
}

export function majMessageChat(convId: string, messageId: string, champs: Partial<MessageChat>) {
  maj((d) => {
    const m = d.conversations.find((x) => x.id === convId)?.messages.find((x) => x.id === messageId);
    if (m) Object.assign(m, champs);
  });
}

export function majConversation(convId: string, champs: Partial<Conversation>) {
  maj((d) => {
    const c = d.conversations.find((x) => x.id === convId);
    if (c) Object.assign(c, champs, { maj_le: maintenant() });
  });
}

export function reserverDepuisWidget(convId: string, r: { creneau: { debut: string; fin: string; agent_id: string; bien_id?: string }; prenom: string; telephone: string }) {
  const e = lireEtat();
  const bien = e.biens.find((b) => b.id === r.creneau.bien_id);
  const rdv = creerRdv({
    type: "visite",
    titre: `Visite · ${bien?.titre ?? "bien"}`,
    debut: r.creneau.debut,
    fin: r.creneau.fin,
    agent_id: r.creneau.agent_id,
    bien_id: bien?.id,
    contact_nom: r.prenom,
    contact_telephone: r.telephone,
    lieu: bien?.adresse,
    notes: "Réservée par le widget du site, jour et nuit.",
    statut: "a_confirmer",
    source: "widget",
  });
  majConversation(convId, { rdv_id: rdv.id, statut: "rdv_pris" });
  notifier({
    type: "visite",
    titre: `Visite réservée par ${r.prenom} via le site`,
    corps: `${bien?.titre ?? ""} · ${new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" }).format(new Date(r.creneau.debut))}`,
    lien: "/messages",
    image: bien?.photos[0],
  });
  return rdv;
}
