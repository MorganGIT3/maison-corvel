import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { BIENS, BIENS_AJOUT_DEMO } from "./src/data/biens.ts";
import { PHOTOS } from "./src/data/photos.ts";

const echapper = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Couleurs d'écran d'accueil (iPhone / Android) de chaque design. */
const DESIGNS: Record<string, { nom: string; couleur: string; sombre?: boolean }> = {
  corvel: { nom: "Corvel", couleur: "#FAF8F5" },
  editorial: { nom: "Corvel", couleur: "#F3EFE7" },
  nuit: { nom: "Corvel", couleur: "#0B0A08", sombre: true },
  suisse: { nom: "Corvel", couleur: "#FFFFFF" },
  doux: { nom: "Corvel", couleur: "#F5EEE4" },
  plan: { nom: "Corvel", couleur: "#0A2A5E", sombre: true },
};

/**
 * Design actif et code d'accès, lus au build (variables d'environnement Vercel VITE_THEME et CODE_ACCES).
 * Le code n'est jamais écrit dans le site : seule son empreinte SHA-256 l'est.
 */
function designEtAcces(theme: string, code: string): Plugin {
  const d = DESIGNS[theme] ?? DESIGNS.corvel;
  const icones = existsSync(fileURLToPath(new URL(`./public/icons/${theme}/apple-touch-icon.png`, import.meta.url))) ? `/icons/${theme}` : "/icons";
  return {
    name: "corvel-design-et-acces",
    config: () => ({
      define: {
        __ACCES_EMPREINTE__: JSON.stringify(code ? createHash("sha256").update(`corvel·acces·${code}`).digest("hex") : ""),
      },
    }),
    transformIndexHtml(html) {
      return html
        .replace('<html lang="fr">', `<html lang="fr" data-theme="${theme}">`)
        .replace(/<meta name="theme-color" content="[^"]*" \/>/, `<meta name="theme-color" content="${d.couleur}" />`)
        .replace(
          '<meta name="apple-mobile-web-app-status-bar-style" content="default" />',
          `<meta name="apple-mobile-web-app-status-bar-style" content="${d.sombre ? "black-translucent" : "default"}" />`,
        )
        .replace('href="/icons/apple-touch-icon.png"', `href="${icones}/apple-touch-icon.png"`);
    },
    closeBundle() {
      const dist = fileURLToPath(new URL("./dist/", import.meta.url));
      if (!existsSync(`${dist}manifest.webmanifest`)) return;
      const m = JSON.parse(readFileSync(`${dist}manifest.webmanifest`, "utf8"));
      m.theme_color = d.couleur;
      m.background_color = d.couleur;
      m.icons = (m.icons ?? []).map((i: { src: string }) => ({ ...i, src: i.src.replace(/^\/icons\//, `${icones}/`) }));
      writeFileSync(`${dist}manifest.webmanifest`, JSON.stringify(m, null, 2));
    },
  };
}

/**
 * Génère une page statique par bien (/b/MC-2401) avec ses balises Open Graph :
 * dans un SMS, sur WhatsApp ou iMessage, le lien s'affiche avec la photo principale, le titre et le prix.
 */
function pagesOpenGraph(): Plugin {
  return {
    name: "corvel-pages-open-graph",
    apply: "build",
    closeBundle() {
      const dist = fileURLToPath(new URL("./dist/", import.meta.url));
      const modele = readFileSync(`${dist}index.html`, "utf8");
      mkdirSync(`${dist}b`, { recursive: true });
      const nf = new Intl.NumberFormat("fr-FR");
      for (const b of [...BIENS, ...BIENS_AJOUT_DEMO]) {
        const image = `https://images.unsplash.com/photo-${PHOTOS[b.photos[0]]}?w=1200&h=630&fit=crop&q=80&fm=jpg`;
        const prix = b.transaction === "location" ? `${nf.format(b.prix)} €/mois` : `${nf.format(b.prix)} €`;
        const titre = `${b.titre} · ${prix}`;
        const meta = [
          `<meta property="og:type" content="website" />`,
          `<meta property="og:site_name" content="Maison Corvel Immobilier" />`,
          `<meta property="og:title" content="${echapper(titre)}" />`,
          `<meta property="og:description" content="${echapper(`${b.accroche} ${b.quartier}, Rennes.`)}" />`,
          `<meta property="og:image" content="${image}" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta property="og:locale" content="fr_FR" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
        ].join("\n    ");
        const html = modele
          .split("\n")
          .filter((l) => !/property="og:|name="twitter:card"/.test(l))
          .join("\n")
          .replace("<!--og-->", meta)
          .replace(/<title>.*<\/title>/, `<title>${echapper(titre)}</title>`);
        writeFileSync(`${dist}b/${b.reference}.html`, html);
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const theme = (env.VITE_THEME || "corvel").trim();
  const code = (env.CODE_ACCES || "").trim();
  return {
    plugins: [react(), tailwindcss(), designEtAcces(theme, code), pagesOpenGraph()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: {
      host: true,
      port: 5173,
    },
    build: {
      // pdf-lib (≈1,1 Mo) n'est chargé qu'au moment de générer un courrier.
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules/leaflet") || id.includes("node_modules/react-leaflet")) return "carte";
            if (id.includes("node_modules/recharts") || id.includes("node_modules/d3-")) return "graphiques";
            if (id.includes("node_modules/pdf-lib") || id.includes("node_modules/@pdf-lib")) return "pdf";
            if (id.includes("node_modules/framer-motion") || id.includes("node_modules/motion-")) return "animations";
            return undefined;
          },
        },
      },
    },
  };
});
