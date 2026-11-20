// Convertit les polices WOFF (Fontsource) en TTF pour le courrier PDF (pdf-lib).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { inflateSync } from "node:zlib";

function woffVersTtf(woff) {
  const v = new DataView(woff.buffer, woff.byteOffset, woff.byteLength);
  const flavor = v.getUint32(4);
  const nb = v.getUint16(12);
  const tables = [];
  for (let i = 0; i < nb; i++) {
    const o = 44 + i * 20;
    const tag = v.getUint32(o);
    const offset = v.getUint32(o + 4);
    const comp = v.getUint32(o + 8);
    const orig = v.getUint32(o + 12);
    const checksum = v.getUint32(o + 16);
    let data = woff.subarray(offset, offset + comp);
    if (comp < orig) data = inflateSync(data);
    tables.push({ tag, checksum, data });
  }
  let entrySelector = 0;
  while (1 << (entrySelector + 1) <= nb) entrySelector++;
  const searchRange = (1 << entrySelector) * 16;
  const tete = 12 + nb * 16;
  let total = tete;
  for (const t of tables) total += (t.data.length + 3) & ~3;
  const sortie = new Uint8Array(total);
  const d = new DataView(sortie.buffer);
  d.setUint32(0, flavor);
  d.setUint16(4, nb);
  d.setUint16(6, searchRange);
  d.setUint16(8, entrySelector);
  d.setUint16(10, nb * 16 - searchRange);
  let pos = tete;
  tables.forEach((t, i) => {
    const o = 12 + i * 16;
    d.setUint32(o, t.tag);
    d.setUint32(o + 4, t.checksum);
    d.setUint32(o + 8, pos);
    d.setUint32(o + 12, t.data.length);
    sortie.set(t.data, pos);
    pos += (t.data.length + 3) & ~3;
  });
  return sortie;
}

const sources = {
  "fraunces-400.ttf": "@fontsource/fraunces/files/fraunces-latin-400-normal.woff",
  "fraunces-600.ttf": "@fontsource/fraunces/files/fraunces-latin-600-normal.woff",
  "fraunces-400-italic.ttf": "@fontsource/fraunces/files/fraunces-latin-400-italic.woff",
  "inter-400.ttf": "@fontsource/inter/files/inter-latin-400-normal.woff",
  "inter-600.ttf": "@fontsource/inter/files/inter-latin-600-normal.woff",
};
mkdirSync(new URL("../public/fonts/", import.meta.url), { recursive: true });
for (const [nom, src] of Object.entries(sources)) {
  const ttf = woffVersTtf(readFileSync(new URL(`../node_modules/${src}`, import.meta.url)));
  writeFileSync(new URL(`../public/fonts/${nom}`, import.meta.url), ttf);
  console.log(`✓ ${nom} (${Math.round(ttf.length / 1024)} Ko)`);
}
