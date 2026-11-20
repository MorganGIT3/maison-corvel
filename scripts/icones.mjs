// Génère les icônes de l'application (écran d'accueil iPhone / Android) à partir du monogramme.
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const svg = (taille, marge = 0) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${taille}" height="${taille}" viewBox="${-marge} ${-marge} ${48 + 2 * marge} ${48 + 2 * marge}">
  <rect x="${-marge}" y="${-marge}" width="${48 + 2 * marge}" height="${48 + 2 * marge}" fill="#1F3A2E"/>
  <path d="M12.5 22 L24 12.6 L35.5 22" stroke="#C8A96A" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M18.6 35.6 V27 a5.4 5.4 0 0 1 10.8 0 V35.6" stroke="#E7D3A6" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <circle cx="26.5" cy="31.4" r="1.4" fill="#C8A96A"/>
</svg>`);

mkdirSync(new URL("../public/icons/", import.meta.url), { recursive: true });
const sorties = [
  ["apple-touch-icon.png", 180, 4],
  ["icon-192.png", 192, 4],
  ["icon-512.png", 512, 4],
  ["icon-maskable-512.png", 512, 12],
];
for (const [nom, taille, marge] of sorties) {
  await sharp(svg(taille, marge)).png().toFile(fileURLToPath(new URL(`../public/icons/${nom}`, import.meta.url)));
  console.log("✓", nom);
}
