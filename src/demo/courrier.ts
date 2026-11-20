// Courrier papier pour les personnes sans accord de contact : texte « IA » + PDF soigné (pdf-lib).
import type { Agence, Agent, Bien, Client } from "../lib/types.ts";
import { urlPhoto } from "../lib/photos.ts";

export function redigerCourrier(opts: { client: Client; bien?: Bien; agence: Agence; agent: Agent; acquereurs: number }): string {
  const { client, bien, agence, agent, acquereurs } = opts;
  const salutation = client.civilite === "Mme" ? "Madame," : client.civilite === "M." ? "Monsieur," : "Madame, Monsieur,";
  const rue = (bien?.adresse ?? client.adresse ?? "").replace(/^\d+\s*/, "").split(",")[0];
  const nature = bien ? (bien.type === "maison" ? "maison" : "appartement") : "bien";
  const atouts = bien
    ? [bien.chambres ? `${bien.chambres} chambres` : "", bien.exterieurs[0] ? `un ${bien.exterieurs[0].type}` : "", (bien.annee ?? 2000) < 1950 ? "le charme de l'ancien" : ""]
        .filter(Boolean)
        .join(", ")
    : "";
  return [
    salutation,
    `Votre ${nature} ${rue ? `de la ${rue.charAt(0).toLowerCase()}${rue.slice(1)}` : ""} a retenu toute notre attention. ${acquereurs > 1 ? `${acquereurs} acquéreurs` : "Des acquéreurs"} que nous accompagnons en ce moment recherchent précisément dans votre quartier un bien de ce type${atouts ? ` : ${atouts}` : ""}.`,
    `Nous avons fait le choix de ne pas vous solliciter par téléphone, SMS ou e-mail sans votre accord : nous préférons vous écrire. Si vous le souhaitez, nous pouvons vous présenter ces acquéreurs, vous remettre un avis de valeur argumenté par les ventes récentes de votre rue, ou simplement répondre à vos questions sur la vente entre particuliers.`,
    `Il vous suffit de nous appeler au ${agence.telephone}, d'écrire à ${agence.email} ou de passer nous voir, ${agence.adresse}. Sans réponse de votre part, nous ne vous relancerons pas.`,
    `Avec nos sentiments les meilleurs,`,
    `${agent.prenom} ${agent.nom}\n${agent.role}`,
  ].join("\n\n");
}

async function octets(url: string): Promise<Uint8Array> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Téléchargement impossible : ${url}`);
  return new Uint8Array(await r.arrayBuffer());
}

export async function genererCourrierPdf(opts: { client: Client; bien?: Bien; agence: Agence; agent: Agent; texte: string }): Promise<Blob> {
  const { PDFDocument, rgb } = await import("pdf-lib");
  const fontkit = (await import("@pdf-lib/fontkit")).default;
  const { client, bien, agence, texte } = opts;

  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`Courrier — ${client.nom_affiche}`);
  pdf.setAuthor(agence.nom);
  const [fr4, fr6, frI, in4, in6] = await Promise.all(
    ["fraunces-400", "fraunces-600", "fraunces-400-italic", "inter-400", "inter-600"].map((n) => octets(`/fonts/${n}.ttf`)),
  );
  const F = {
    titre: await pdf.embedFont(fr6, { subset: true }),
    serif: await pdf.embedFont(fr4, { subset: true }),
    italique: await pdf.embedFont(frI, { subset: true }),
    texte: await pdf.embedFont(in4, { subset: true }),
    gras: await pdf.embedFont(in6, { subset: true }),
  };
  const FORET = rgb(31 / 255, 58 / 255, 46 / 255);
  const OR = rgb(200 / 255, 169 / 255, 106 / 255);
  const CREME = rgb(250 / 255, 248 / 255, 245 / 255);
  const ENCRE = rgb(26 / 255, 26 / 255, 26 / 255);
  const GRIS = rgb(116 / 255, 108 / 255, 96 / 255);

  let page = pdf.addPage([595.28, 841.89]);
  const { width: L, height: H } = page.getSize();
  const marge = 56;

  // Bandeau
  page.drawRectangle({ x: 0, y: H - 104, width: L, height: 104, color: FORET });
  page.drawRectangle({ x: 0, y: H - 107, width: L, height: 3, color: OR });
  const mx = marge;
  const my = H - 52;
  page.drawSvgPath("M14 0 H34 A14 14 0 0 1 48 14 V34 A14 14 0 0 1 34 48 H14 A14 14 0 0 1 0 34 V14 A14 14 0 0 1 14 0 Z", {
    x: mx,
    y: my + 24,
    scale: 0.85,
    borderColor: OR,
    borderWidth: 1.2,
    borderOpacity: 0.6,
  });
  page.drawSvgPath("M12.5 22 L24 12.6 L35.5 22", { x: mx, y: my + 24, scale: 0.85, borderColor: OR, borderWidth: 2.2 });
  page.drawSvgPath("M18.6 35.6 V27 A5.4 5.4 0 0 1 29.4 27 V35.6", { x: mx, y: my + 24, scale: 0.85, borderColor: rgb(0.906, 0.827, 0.65), borderWidth: 2.2 });
  page.drawText("Maison Corvel", { x: mx + 54, y: my + 2, size: 22, font: F.titre, color: CREME });
  page.drawText("I M M O B I L I E R   ·   R E N N E S", { x: mx + 55, y: my - 14, size: 6.8, font: F.gras, color: OR });
  const coord = [agence.adresse, agence.ville, agence.telephone, agence.email];
  coord.forEach((l, i) => {
    const w = F.texte.widthOfTextAtSize(l, 8.5);
    page.drawText(l, { x: L - marge - w, y: H - 34 - i * 12, size: 8.5, font: F.texte, color: rgb(0.86, 0.84, 0.8) });
  });

  // Destinataire
  let y = H - 160;
  const dest = [
    `${client.civilite ? `${client.civilite === "M." ? "Monsieur" : client.civilite === "Mme" ? "Madame" : client.civilite} ` : ""}${client.prenom} ${client.nom}`.trim(),
    ...(client.adresse ?? "").split(",").map((s) => s.trim()),
  ];
  dest.forEach((l, i) => page.drawText(l, { x: L / 2 + 30, y: y - i * 14, size: 10.5, font: i === 0 ? F.gras : F.texte, color: ENCRE }));
  y -= dest.length * 14 + 26;
  const dateTxt = `Rennes, le ${new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date())}`;
  page.drawText(dateTxt, { x: L / 2 + 30, y, size: 10, font: F.texte, color: GRIS });
  y -= 34;
  if (bien) {
    page.drawText(`Objet : votre ${bien.type === "maison" ? "maison" : "appartement"}, ${bien.adresse.replace(/^\d+\s*/, "")}`, { x: marge, y, size: 11, font: F.gras, color: FORET });
    y -= 20;
  }

  // Photo
  if (bien?.photos[0]) {
    try {
      const img = await pdf.embedJpg(await octets(urlPhoto(bien.photos[0], 1200, 520).replace("auto=format", "fm=jpg")));
      const h = 150;
      page.drawImage(img, { x: marge, y: y - h, width: L - 2 * marge, height: h });
      page.drawRectangle({ x: marge, y: y - h, width: L - 2 * marge, height: h, borderColor: OR, borderWidth: 0.6, borderOpacity: 0.5 });
      y -= h + 24;
    } catch {
      /* sans photo si le réseau ne répond pas */
    }
  }

  // Corps
  const largeur = L - 2 * marge;
  const taille = 10.3;
  const interligne = 14.8;
  const limiteBas = 150;
  const sautSiBesoin = () => {
    if (y < limiteBas) {
      page = pdf.addPage([595.28, 841.89]);
      page.drawRectangle({ x: 0, y: H - 6, width: L, height: 6, color: FORET });
      y = H - 64;
    }
  };
  const paragraphes = texte.split(/\n{2,}/);
  for (let p = 0; p < paragraphes.length; p++) {
    const para = paragraphes[p];
    const signature = p === paragraphes.length - 1;
    for (const ligneBrute of para.split("\n")) {
      const mots = ligneBrute.split(" ");
      let ligne = "";
      const police = signature ? (ligneBrute === para.split("\n")[0] ? F.serif : F.texte) : F.texte;
      const tailleL = signature && ligneBrute === para.split("\n")[0] ? 14 : taille;
      for (const m of mots) {
        const essai = ligne ? `${ligne} ${m}` : m;
        if (police.widthOfTextAtSize(essai, tailleL) > largeur) {
          sautSiBesoin();
          page.drawText(ligne, { x: marge, y, size: tailleL, font: police, color: ENCRE });
          y -= interligne;
          ligne = m;
        } else ligne = essai;
      }
      if (ligne) {
        sautSiBesoin();
        page.drawText(ligne, { x: marge, y, size: tailleL, font: police, color: signature && ligneBrute !== para.split("\n")[0] ? GRIS : ENCRE });
        y -= signature && ligneBrute === para.split("\n")[0] ? 18 : interligne;
      }
    }
    y -= 9;
  }

  // Pied : refus des prochains courriers
  const pied = 92;
  page.drawRectangle({ x: marge, y: pied + 40, width: largeur, height: 0.8, color: OR });
  page.drawText("Vous ne souhaitez plus recevoir nos courriers ?", { x: marge, y: pied + 22, size: 9, font: F.gras, color: FORET });
  const mention = `Dites-le-nous simplement : par téléphone au ${agence.telephone}, par e-mail à ${agence.email}, ou en nous renvoyant ce courrier avec la mention « STOP COURRIER ». Nous vous retirerons immédiatement de nos envois.`;
  let l2 = "";
  let yy = pied + 8;
  for (const m of mention.split(" ")) {
    const essai = l2 ? `${l2} ${m}` : m;
    if (F.texte.widthOfTextAtSize(essai, 8.4) > largeur) {
      page.drawText(l2, { x: marge, y: yy, size: 8.4, font: F.texte, color: GRIS });
      yy -= 11.5;
      l2 = m;
    } else l2 = essai;
  }
  if (l2) page.drawText(l2, { x: marge, y: yy, size: 8.4, font: F.texte, color: GRIS });
  const legal = `${agence.nom} · ${agence.adresse}, ${agence.ville} · Carte professionnelle ${agence.carte_pro} · Agence fictive (démonstration)`;
  page.drawText(legal, { x: marge, y: 36, size: 7, font: F.texte, color: rgb(0.6, 0.57, 0.52) });

  const enregistre = await pdf.save();
  return new Blob([enregistre as BlobPart], { type: "application/pdf" });
}
