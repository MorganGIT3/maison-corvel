// Prépare un extrait compact des vraies ventes (DVF géolocalisé, data.gouv.fr) pour Rennes.
// Usage : npm run dvf:preparer   →   public/data/dvf-rennes.json
import { writeFileSync, mkdirSync } from "node:fs";

const ANNEES = [2023, 2024, 2025, 2026];
const SOURCE = (a) => `https://files.data.gouv.fr/geo-dvf/latest/csv/${a}/communes/35/35238.csv`;

function lireCsv(texte) {
  const lignes = [];
  let champ = "";
  let ligne = [];
  let guillemets = false;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (guillemets) {
      if (c === '"' && texte[i + 1] === '"') {
        champ += '"';
        i++;
      } else if (c === '"') guillemets = false;
      else champ += c;
    } else if (c === '"') guillemets = true;
    else if (c === ",") {
      ligne.push(champ);
      champ = "";
    } else if (c === "\n") {
      ligne.push(champ);
      lignes.push(ligne);
      ligne = [];
      champ = "";
    } else if (c !== "\r") champ += c;
  }
  if (champ || ligne.length) {
    ligne.push(champ);
    lignes.push(ligne);
  }
  return lignes;
}

const PETITS = new Set(["de", "du", "des", "la", "le", "les", "et", "aux", "au", "sur", "en", "a"]);
function joliNom(voie) {
  return voie
    .toLowerCase()
    .split(/\s+/)
    .map((m, i) => {
      if (/^(l|d)'/.test(m)) return m.slice(0, 2) + (m[2] ?? "").toUpperCase() + m.slice(3);
      if (i > 0 && PETITS.has(m)) return m;
      return m.charAt(0).toUpperCase() + m.slice(1);
    })
    .join(" ")
    .replace(/\bSt\b/g, "Saint")
    .replace(/\bAv\b/g, "Avenue")
    .replace(/\bBd\b/g, "Boulevard");
}

const sortie = [];
for (const annee of ANNEES) {
  const r = await fetch(SOURCE(annee));
  if (!r.ok) {
    console.log(`  ${annee} : indisponible (${r.status})`);
    continue;
  }
  const lignes = lireCsv(await r.text());
  const entete = lignes.shift();
  const idx = Object.fromEntries(entete.map((n, i) => [n, i]));
  const parMutation = new Map();
  for (const l of lignes) {
    if (l.length < entete.length) continue;
    const id = l[idx.id_mutation];
    if (!parMutation.has(id)) parMutation.set(id, []);
    parMutation.get(id).push(l);
  }
  let gardees = 0;
  for (const [id, rangs] of parMutation) {
    const ventes = rangs.filter((x) => x[idx.nature_mutation] === "Vente");
    if (ventes.length !== rangs.length) continue;
    const locaux = rangs.filter((x) => x[idx.type_local] === "Maison" || x[idx.type_local] === "Appartement");
    if (locaux.length !== 1) continue;
    const l = locaux[0];
    const valeur = Number(l[idx.valeur_fonciere]);
    const surface = Number(l[idx.surface_reelle_bati]);
    const lat = Number(l[idx.latitude]);
    const lng = Number(l[idx.longitude]);
    if (!valeur || !surface || surface < 9 || !lat || !lng) continue;
    const m2 = valeur / surface;
    if (m2 < 1200 || m2 > 14000) continue;
    const num = `${l[idx.adresse_numero]}${l[idx.adresse_suffixe] ? " " + l[idx.adresse_suffixe].toLowerCase() : ""}`.trim();
    const adresse = `${num ? num + " " : ""}${joliNom(l[idx.adresse_nom_voie] ?? "")}`.trim();
    sortie.push([
      id,
      l[idx.date_mutation],
      Math.round(valeur),
      l[idx.type_local] === "Maison" ? "m" : "a",
      Math.round(surface),
      Number(l[idx.nombre_pieces_principales]) || 0,
      adresse,
      Number(lat.toFixed(5)),
      Number(lng.toFixed(5)),
    ]);
    gardees++;
  }
  console.log(`  ${annee} : ${gardees} ventes retenues`);
}

sortie.sort((a, b) => b[1].localeCompare(a[1]));
mkdirSync(new URL("../public/data/", import.meta.url), { recursive: true });
writeFileSync(
  new URL("../public/data/dvf-rennes.json", import.meta.url),
  JSON.stringify({ source: "DVF géolocalisé — data.gouv.fr (Etalab)", genere_le: new Date().toISOString().slice(0, 10), ventes: sortie }),
);
console.log(`\n✓ ${sortie.length} ventes réelles écrites dans public/data/dvf-rennes.json`);
