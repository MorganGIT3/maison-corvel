import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { BIENS, BIENS_AJOUT_DEMO } from "./src/data/biens.ts";
import { PHOTOS } from "./src/data/photos.ts";

const echapper = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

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

export default defineConfig({
  plugins: [react(), tailwindcss(), pagesOpenGraph()],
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
});
