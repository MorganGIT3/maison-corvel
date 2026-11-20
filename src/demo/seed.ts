// Construit l'état initial de la démo à partir des données fictives.
import type {
  Agent,
  Bien,
  Client,
  Consentement,
  Conversation,
  Correspondance,
  Dossier,
  EntreeJournal,
  Estimation,
  Message,
  NotificationCorvel,
  PointHebdo,
  RendezVous,
  Agence,
} from "../lib/types.ts";
import { BIENS, type BienDemo } from "../data/biens.ts";
import { ACHETEURS, AGENTS, LOCATAIRES, VENDEURS, type AccordDemo } from "../data/personnes.ts";
import { AGENDA, CONVERSATIONS, DOSSIERS, ESTIMATIONS } from "../data/scenarios.ts";
import { AGENCE_INITIALE, texteAccord } from "../data/agence.ts";
import { analyserCorrespondance } from "./ia/correspondance.ts";
import { rediger } from "./ia/redaction.ts";
import { genererPointHebdo } from "./ia/point-hebdo.ts";
import { genererCompteRendu, visiteursPour } from "./ia/compte-rendu.ts";
import { aParis, ilYA, ilYAMinutes, jourParis, lundiDe, plusJours } from "./temps.ts";

export interface Etat {
  version: number;
  ancre: string; // jour (Paris) auquel les dates correspondent
  agence: Agence;
  agents: Agent[];
  biens: Bien[];
  clients: Client[];
  consentements: Consentement[];
  correspondances: Correspondance[];
  messages: Message[];
  rdv: RendezVous[];
  points: PointHebdo[];
  dossiers: Dossier[];
  estimations: Estimation[];
  conversations: Conversation[];
  notifications: NotificationCorvel[];
  journal: EntreeJournal[];
  demo: { prochain_bien: number; vues_onboarding?: boolean };
}

export const VERSION_ETAT = 7;

let compteur = 0;
export const nouvelId = (prefixe = "id") =>
  `${prefixe}_${Date.now().toString(36)}${(compteur++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function bienDepuisDemo(b: BienDemo, cree_le: string): Bien {
  return {
    id: b.reference,
    reference: b.reference,
    origine: b.origine,
    transaction: b.transaction,
    type: b.type,
    titre: b.titre,
    accroche: b.accroche,
    description: b.description,
    adresse: b.adresse,
    quartier: b.quartier,
    lat: b.lat,
    lng: b.lng,
    prix: b.prix,
    charges: b.charges,
    surface: b.surface,
    terrain: b.terrain,
    pieces: b.pieces,
    chambres: b.chambres,
    salles_de_bain: b.salles_de_bain,
    etage: b.etage,
    etages_immeuble: b.etages_immeuble,
    ascenseur: b.ascenseur,
    exterieurs: b.exterieurs,
    stationnement: b.stationnement,
    dpe: b.dpe,
    ges: b.ges,
    annee: b.annee,
    atouts: b.atouts,
    photos: b.photos,
    statut: b.statut,
    agent_id: b.agent,
    vendeur_id: b.vendeur ? `v_${b.vendeur}` : undefined,
    source_annonce: b.source_annonce,
    mandat_type: b.mandat_type,
    vues: b.vues,
    cree_le,
  };
}

function consentementsDe(clientId: string, accords: AccordDemo[], agence: Agence): Consentement[] {
  return accords.map((a, i) => {
    const recueilli = ilYA(a.il_y_a, ["09:42", "14:18", "18:05", "11:27"][i % 4]);
    const c: Consentement = {
      id: nouvelId("acc"),
      client_id: clientId,
      canal: a.canal,
      statut: a.retire_il_y_a !== undefined ? "retire" : "accorde",
      texte: texteAccord(agence, a.canal),
      version: agence.textes_accord.version,
      source: a.source,
      recueilli_le: recueilli,
      expire_le: plusJours(recueilli, 365),
      conserver_jusqu_au: plusJours(recueilli, 365 * 3),
      appareil: a.source.includes("site") || a.source.includes("en ligne") ? "Formulaire du site · iPhone" : "Tablette de l'agence",
    };
    if (a.retire_il_y_a !== undefined) {
      c.retire_le = ilYA(a.retire_il_y_a, "16:20");
      c.retrait_mode = a.retrait_mode;
      c.retrait_note = a.retrait_note;
      c.retrait_agent = a.retrait_agent;
    }
    return c;
  });
}

export function creerEtatInitial(): Etat {
  const agence = structuredClone(AGENCE_INITIALE);
  const agents: Agent[] = AGENTS.map((a) => ({ ...a }));
  const agentParId = Object.fromEntries(agents.map((a) => [a.id, a]));

  const biens: Bien[] = BIENS.map((b) => bienDepuisDemo(b, ilYA(b.cree_il_y_a, "09:15")));
  const bienParId = Object.fromEntries(biens.map((b) => [b.id, b]));

  const clients: Client[] = [];
  const consentements: Consentement[] = [];

  for (const a of ACHETEURS) {
    const id = `a_${a.cle}`;
    clients.push({
      id,
      role: "acheteur",
      civilite: a.civilite,
      prenom: a.prenom,
      nom: a.nom,
      nom_affiche: a.nom_affiche,
      prenoms_message: a.prenoms_message,
      email: a.email,
      telephone: a.telephone,
      agent_id: a.agent,
      source: a.source,
      projet: a.projet,
      recherche: structuredClone(a.recherche),
      cree_le: ilYA(a.inscrit_il_y_a, "10:00"),
    });
    consentements.push(...consentementsDe(id, a.accords, agence));
  }
  for (const v of VENDEURS) {
    const id = `v_${v.cle}`;
    clients.push({
      id,
      role: "vendeur",
      civilite: v.civilite,
      prenom: v.prenom,
      nom: v.nom,
      nom_affiche: v.nom_affiche,
      email: v.email,
      telephone: v.telephone,
      adresse: v.adresse,
      agent_id: v.agent,
      source: v.source,
      projet: v.projet,
      particulier: v.particulier,
      cree_le: ilYA(v.depuis, "11:00"),
    });
    consentements.push(...consentementsDe(id, v.accords, agence));
  }
  for (const l of LOCATAIRES) {
    const id = `l_${l.cle}`;
    clients.push({
      id,
      role: "locataire",
      civilite: l.civilite,
      prenom: l.prenom,
      nom: l.nom,
      nom_affiche: l.nom_affiche,
      email: l.email,
      telephone: l.telephone,
      agent_id: l.agent,
      source: "Candidature location",
      bien_ref: l.bien,
      cree_le: ilYA(l.depuis, "12:00"),
    });
    consentements.push(...consentementsDe(id, l.accords, agence));
  }
  const clientParId = Object.fromEntries(clients.map((c) => [c.id, c]));

  // ── Correspondances : chaque acheteur × chaque bien à vendre disponible ──
  const correspondances: Correspondance[] = [];
  const disponibles = biens.filter((b) => b.transaction === "vente" && b.statut === "disponible");
  for (const a of clients.filter((c) => c.role === "acheteur")) {
    for (const b of disponibles) {
      const an = analyserCorrespondance(a, b);
      correspondances.push({
        id: `cor_${a.id}_${b.id}`,
        acheteur_id: a.id,
        bien_id: b.id,
        note: an.note,
        pourquoi: an.pourquoi,
        points_forts: an.points_forts,
        vigilance: an.vigilance,
        statut: "nouveau",
        source: "recherche",
        cree_le: b.cree_le > ilYA(3, "07:00") ? b.cree_le : ilYA(3, "07:00"),
      });
    }
  }
  const cor = (acheteur: string, bien: string) => correspondances.find((c) => c.acheteur_id === `a_${acheteur}` && c.bien_id === bien)!;

  // ── Messages : 5 à valider, 2 envoyés, 1 refusé ──
  const lien = (b: string) => `maisoncorvel.fr/b/${b}`;
  const messages: Message[] = [];
  const journal: EntreeJournal[] = [];
  const brouillon = (acheteur: string, bien: string, creeLe: string): Message => {
    const c = cor(acheteur, bien);
    const client = clientParId[`a_${acheteur}`];
    const b = bienParId[bien];
    const an = analyserCorrespondance(client, b);
    const agent = agentParId[client.agent_id];
    const r = rediger(client, b, an, agent, lien(bien));
    const valides = consentements.filter((x) => x.client_id === client.id && x.statut === "accorde");
    const canaux = (["email", "sms"] as const).filter((k) => valides.some((v) => v.canal === k));
    c.statut = "message";
    return {
      id: `msg_${acheteur}_${bien}`,
      type: "proposition",
      client_id: client.id,
      bien_id: bien,
      correspondance_id: c.id,
      canaux: [...canaux],
      objet: r.objet,
      corps: r.corps,
      sms: r.sms,
      statut: "a_valider",
      cree_le: creeLe,
    };
  };
  messages.push(brouillon("morel", "MC-2402", ilYAMinutes(118)));
  messages.push(brouillon("kerbrat", "MC-2413", ilYAMinutes(296)));
  messages.push(brouillon("haddad", "MC-2416", ilYA(1, "18:04")));
  messages.push(brouillon("benali", "MC-2403", ilYA(1, "07:02")));
  messages.push(brouillon("lucas", "MC-2415", ilYA(2, "07:01")));

  const envoye = (acheteur: string, bien: string, jours: number, agentId: string) => {
    const m = brouillon(acheteur, bien, ilYA(jours + 1, "07:00"));
    const client = clientParId[`a_${acheteur}`];
    m.statut = "envoye";
    m.valide_par = agentId;
    m.valide_le = ilYA(jours, "09:12");
    m.envoi = m.canaux.map((canal) => ({ canal, a: canal === "email" ? client.email : client.telephone, le: ilYA(jours, "09:12") }));
    cor(acheteur, bien).statut = "envoye";
    journal.push({ id: nouvelId("j"), quand: m.valide_le, agent_id: agentId, action: "Message validé et envoyé", cible: `${client.nom_affiche} · ${bien}` });
    return m;
  };
  messages.push(envoye("prigent", "MC-2407", 4, "elise"));
  messages.push(envoye("tanguy", "MC-A02", 6, "ines"));
  const refuse = brouillon("hamon", "MC-A04", ilYA(4, "07:00"));
  refuse.statut = "refuse";
  refuse.refuse_par = "ines";
  refuse.refuse_le = ilYA(3, "10:40");
  refuse.motif_refus = "Rentabilité trop faible pour son projet, je l'appelle plutôt.";
  cor("hamon", "MC-A04").statut = "nouveau";
  messages.push(refuse);
  journal.push({ id: nouvelId("j"), quand: refuse.refuse_le!, agent_id: "ines", action: "Message refusé", cible: "Paul Hamon · MC-A04", details: refuse.motif_refus });

  // Les correspondances fortes en trop sont écartées par les agents (historique), pour un compteur net.
  const fortes = correspondances.filter((c) => c.note >= 80 && (c.statut === "nouveau" || c.statut === "message")).sort((a, b) => a.note - b.note);
  for (const c of fortes.slice(0, Math.max(0, fortes.length - 12))) {
    if (c.statut === "message") continue;
    c.statut = "ecarte";
    const a = clientParId[c.acheteur_id];
    journal.push({ id: nouvelId("j"), quand: ilYA(2, "11:05"), agent_id: a.agent_id, action: "Bien écarté pour un acheteur", cible: `${a.nom_affiche} · ${c.bien_id}`, details: "Déjà visité dans une autre agence." });
  }

  // ── Agenda ──
  const rdv: RendezVous[] = AGENDA.map((r, i) => {
    const debut = aParis(r.jour, r.debut);
    const client = r.acheteur ? clientParId[`a_${r.acheteur}`] : undefined;
    return {
      id: `rdv_${i}`,
      type: r.type,
      titre: r.titre,
      debut,
      fin: new Date(new Date(debut).getTime() + r.duree * 60000).toISOString(),
      agent_id: r.agent,
      bien_id: r.bien,
      client_id: client?.id,
      contact_nom: r.contact ?? client?.nom_affiche,
      lieu: r.lieu ?? (r.bien ? bienParId[r.bien]?.adresse : undefined),
      notes: r.notes,
      statut: r.statut ?? (r.jour < 0 ? "effectue" : "prevu"),
      source: r.source ?? "agent",
      notes_dictees: r.notes_dictees,
      cr_statut: "aucun",
    };
  });
  // un compte rendu déjà envoyé (historique)
  const rdvHaddad = rdv.find((r) => r.bien_id === "MC-2416" && r.statut === "effectue");
  if (rdvHaddad) {
    rdvHaddad.cr_statut = "envoye";
    rdvHaddad.cr_envoye_le = ilYA(6, "19:20");
    rdvHaddad.cr_envoye_par = "elise";
    rdvHaddad.compte_rendu =
      "Bonjour Madame Perrin,\n\nVoici le compte rendu de la visite de votre maison avec Inès et Karim Haddad.\n\nCe qui leur a plu\n— Ils ont été bluffés par les baies vitrées et le jardin.\n— Le bureau du rez-de-chaussée colle parfaitement avec le télétravail de Karim.\n\nLa suite\n— Ils veulent faire une offre au prix cette semaine.\n\nMon analyse\nL'intérêt est très concret : une offre est en préparation. Je vous la transmets dès réception, avec mon avis sur les conditions.\n\nJe reste à votre disposition pour en parler.\n\nÉlise Corvel";
  }

  // Historique : les comptes rendus des visites d'avant-hier et plus anciennes sont partis le soir même ;
  // ceux d'hier et du jour restent à dicter (le moment à filmer).
  AGENDA.forEach((a, i) => {
    const r = rdv[i];
    if (r.type !== "visite" || r.statut !== "effectue" || r.cr_statut === "envoye" || a.jour > -2 || !a.notes_dictees || !r.bien_id) return;
    const bien = bienParId[r.bien_id];
    const vendeur = bien?.vendeur_id ? clientParId[bien.vendeur_id] : undefined;
    if (!bien || !vendeur) return;
    r.cr_statut = "envoye";
    r.cr_envoye_le = ilYA(-a.jour, "19:10");
    r.cr_envoye_par = r.agent_id;
    r.compte_rendu = genererCompteRendu({
      notes: a.notes_dictees,
      rdv: r,
      bien,
      vendeur,
      agent: agentParId[r.agent_id],
      visiteurs: visiteursPour(r, r.client_id ? clientParId[r.client_id] : undefined),
    });
    journal.push({ id: nouvelId("j"), quand: r.cr_envoye_le, agent_id: r.agent_id, action: "Compte rendu de visite envoyé", cible: `${vendeur.nom_affiche} · ${bien.id}` });
  });

  // ── Points hebdomadaires ──
  const lundi = lundiDe();
  const semaineLibelle = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${lundi}T12:00:00Z`));
  const points: PointHebdo[] = [];
  for (const ref of ["MC-2401", "MC-2409"]) {
    const b = bienParId[ref];
    const visites = rdv.filter((r) => r.bien_id === ref && r.statut === "effectue");
    const aVenir = rdv.filter((r) => r.bien_id === ref && r.statut !== "effectue");
    points.push({
      id: `pt_${ref}`,
      bien_id: ref,
      semaine: lundi,
      contenu: genererPointHebdo({
        bien: b,
        vendeur: b.vendeur_id ? clientParId[b.vendeur_id] : undefined,
        agent: agentParId[b.agent_id],
        visites,
        aVenir,
        correspondances: correspondances.filter((c) => c.bien_id === ref),
        semaineLibelle,
      }),
      statut: "brouillon",
      cree_le: aParis(0, "07:00"),
    });
  }

  // ── Dossiers locataires ──
  const dossiers: Dossier[] = DOSSIERS.map((d, i) => {
    const loc = clientParId[`l_${d.locataire}`];
    const b = bienParId[d.bien];
    return {
      id: `dos_${i}`,
      locataire_id: loc.id,
      bien_id: d.bien,
      libelle: `Dossier de ${loc.nom_affiche}`,
      statut: d.statut,
      revenus_mensuels: d.revenus,
      taux_effort: d.revenus ? Math.round((b.prix / d.revenus) * 100) : undefined,
      synthese: d.synthese,
      pieces: d.pieces.map((p, k) => ({ id: `pc_${i}_${k}`, nom: p.nom, type: p.type, libelle: p.libelle, statut: p.statut, apercu: p.apercu, champs: p.champs, remarque: p.remarque, taille: 180000 + k * 41000 })),
      analyse_le: d.statut === "a_analyser" ? undefined : ilYA(d.il_y_a, "14:05"),
      cree_le: ilYA(d.il_y_a, "13:50"),
    };
  });

  // ── Estimations reçues (fourchettes calculées à l'ouverture, à partir des ventes DVF) ──
  const estimations: Estimation[] = ESTIMATIONS.map((e, i) => {
    let client_id: string | undefined;
    if (e.prenom && (e.email || e.telephone)) {
      client_id = `v_est${i}`;
      clients.push({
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
        cree_le: ilYA(e.il_y_a, e.heure),
      });
      consentements.push(...consentementsDe(client_id, e.accords.map((canal) => ({ canal, il_y_a: e.il_y_a, source: "Estimation en ligne" })), agence));
    }
    return {
      id: `est_${i}`,
      adresse: e.adresse,
      quartier: e.quartier,
      lat: e.lat,
      lng: e.lng,
      type: e.type,
      surface: e.surface,
      pieces: e.pieces,
      terrain: e.terrain,
      etat: e.etat,
      exterieur: e.exterieur,
      prenom: e.prenom,
      nom: e.nom,
      email: e.email,
      telephone: e.telephone,
      client_id,
      accords: e.accords,
      statut: i < 2 ? "nouvelle" : "traitee",
      source: "site",
      cree_le: ilYA(e.il_y_a, e.heure),
    };
  });

  // ── Conversations du widget ──
  const finConversation = (c: (typeof CONVERSATIONS)[number]): string => {
    if (!c.fin_le) return ilYAMinutes(c.il_y_a_minutes);
    const [quand, hhmm] = c.fin_le;
    // « dimanche » : le dernier dimanche écoulé (hier si l'on est lundi).
    const jours = quand === "dimanche" ? Math.round((Date.parse(jourParis()) - Date.parse(lundiDe())) / 86400000) + 1 : quand;
    const iso = ilYA(jours, hhmm);
    return new Date(iso).getTime() > Date.now() - 5 * 60000 ? ilYA(jours + 1, hhmm) : iso;
  };
  const conversations: Conversation[] = CONVERSATIONS.map((c, i) => {
    const fin = finConversation(c);
    const debut = new Date(new Date(fin).getTime() - c.messages.length * 45000);
    const rdvLie = c.statut === "rdv_pris" ? rdv.find((r) => r.source === "widget") : undefined;
    return {
      id: `conv_${i}`,
      prenom: c.prenom,
      telephone: c.telephone,
      qualification: c.qualification,
      messages: c.messages.map((m, k) => ({
        id: `cm_${i}_${k}`,
        role: m.role,
        texte: m.texte,
        biens: m.biens,
        cree_le: new Date(debut.getTime() + k * 45000).toISOString(),
      })),
      statut: c.statut,
      rdv_id: rdvLie?.id,
      accords: c.accords,
      cree_le: debut.toISOString(),
      maj_le: fin,
    };
  });

  // ── Notifications ──
  const notifications: NotificationCorvel[] = [
    { id: nouvelId("n"), type: "correspondance", titre: "Nouveau bien pour Antoine Morel", corps: "Haussmannien rue Le Bastard · 97/100 · message prêt à valider", lien: "/acheteurs/a_morel", image: "B7", lu: false, cree_le: ilYAMinutes(118) },
    { id: nouvelId("n"), type: "conversation", titre: "Hélène discute sur le site", corps: "Maison 4 chambres · 550 000 € · financement à étudier", lien: "/messages", lu: false, cree_le: ilYAMinutes(34) },
    { id: nouvelId("n"), type: "correspondance", titre: "Bien repéré pour la famille Kerbrat", corps: "Maison familiale rue de Fougères · 97/100", lien: "/acheteurs/a_kerbrat", image: "E24", lu: false, cree_le: ilYAMinutes(296) },
    { id: nouvelId("n"), type: "visite", titre: "Visite réservée depuis le site", corps: "Lucie Ferrand · T3 rénové avec terrasse · réservée à 23 h 12", lien: "/agenda", lu: true, cree_le: conversations[0]?.maj_le ?? ilYA(1, "23:12") },
    { id: nouvelId("n"), type: "estimation", titre: "Nouvelle estimation : 6 rue de Vern", corps: "Maison 90 m² · accord e-mail et SMS", lien: "/estimations", lu: true, cree_le: ilYA(1, "21:34") },
  ];

  return {
    version: VERSION_ETAT,
    ancre: jourParis(),
    agence,
    agents,
    biens,
    clients,
    consentements,
    correspondances,
    messages,
    rdv,
    points,
    dossiers,
    estimations,
    conversations,
    notifications,
    journal: journal.sort((a, b) => b.quand.localeCompare(a.quand)),
    demo: { prochain_bien: 0 },
  };
}
