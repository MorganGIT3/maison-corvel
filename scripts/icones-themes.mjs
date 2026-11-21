// Icônes d'écran d'accueil de chaque design (public/icons/<design>/…).
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DESIGNS = {
  editorial: (m) => `<rect x="${-m}" y="${-m}" width="${48 + 2 * m}" height="${48 + 2 * m}" fill="#16130F"/>
    <path d="M32.5 15.5a12 12 0 1 0 0 17" fill="none" stroke="#F3EFE7" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="35" cy="33" r="2.6" fill="#D2421C"/>`,
  nuit: (m) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F1DFB6"/><stop offset="1" stop-color="#A9874F"/></linearGradient></defs>
    <rect x="${-m}" y="${-m}" width="${48 + 2 * m}" height="${48 + 2 * m}" fill="#0B0A08"/>
    <path d="M24 9.5 L33.5 24 L24 38.5 L14.5 24 Z" fill="none" stroke="url(#g)" stroke-width="1.6"/>
    <path d="M24 17 L28.6 24 L24 31 L19.4 24 Z" fill="url(#g)"/>`,
  suisse: (m) => `<rect x="${-m}" y="${-m}" width="${48 + 2 * m}" height="${48 + 2 * m}" fill="#0A0A0A"/>
    <path d="M30 17.5a10 10 0 1 0 0 13" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="butt"/>
    <rect x="33" y="10" width="6" height="6" fill="#FF3B14"/>`,
  doux: (m) => `<rect x="${-m}" y="${-m}" width="${48 + 2 * m}" height="${48 + 2 * m}" fill="#F2703A"/>
    <path d="M12 23.5 24 13l12 10.5" fill="none" stroke="#FFF7EE" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M15.5 21.5V35h17V21.5" fill="none" stroke="#FFF7EE" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M21 35v-6.5a3 3 0 0 1 6 0V35" fill="#FFD66B" stroke="#FFF7EE" stroke-width="2.6" stroke-linejoin="round"/>`,
  plan: (m) => `<rect x="${-m}" y="${-m}" width="${48 + 2 * m}" height="${48 + 2 * m}" fill="#0A2A5E"/>
    <path d="M10 22 L24 11 L38 22 V38 H10 Z" fill="none" stroke="#EAF2FF" stroke-width="2"/>
    <path d="M20 38 V29 H28 V38" fill="none" stroke="#FFDD4A" stroke-width="2"/>
    <path d="M6 43 H42 M6 41 V45 M42 41 V45" stroke="#EAF2FF" stroke-opacity="0.6" stroke-width="1"/>`,
};

const svg = (taille, marge, corps) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${taille}" height="${taille}" viewBox="${-marge} ${-marge} ${48 + 2 * marge} ${48 + 2 * marge}">${corps(marge)}</svg>`);

const sorties = [
  ["apple-touch-icon.png", 180, 4],
  ["icon-192.png", 192, 4],
  ["icon-512.png", 512, 4],
  ["icon-maskable-512.png", 512, 12],
];
for (const [design, corps] of Object.entries(DESIGNS)) {
  const dossier = fileURLToPath(new URL(`../public/icons/${design}/`, import.meta.url));
  mkdirSync(dossier, { recursive: true });
  for (const [nom, taille, marge] of sorties) await sharp(svg(taille, marge, corps)).png().toFile(dossier + nom);
  console.log("✓", design);
}
