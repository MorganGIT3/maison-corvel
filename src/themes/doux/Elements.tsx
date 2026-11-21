// Doux : en-têtes avec pastille de couleur, beignet de note, plume, coche qui fait des confettis.
import { useId, type ReactNode } from "react";
import { useLocation } from "react-router";
import { motion } from "framer-motion";
import { Feather } from "lucide-react";
import { NAVIGATION } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useValeurAnimee } from "@/components/corvel/Primitives";
import { COULEURS_RUBRIQUES } from "./couleurs";
import type { ProprietesEntete, ProprietesIcone, ProprietesNote } from "../types";

const RESSORT = { type: "spring", stiffness: 320, damping: 22 } as const;

export function useRubrique() {
  const { pathname } = useLocation();
  const e = NAVIGATION.find((n) => (n.to === "/" ? pathname === "/" || pathname.startsWith("/acheteurs") || pathname.startsWith("/validation") : pathname.startsWith(n.to)));
  return { entree: e, couleurs: COULEURS_RUBRIQUES[e?.to ?? "/"] ?? COULEURS_RUBRIQUES["/"] };
}

export function EntetePage({ surtitre, titre, sousTitre, actions, className }: ProprietesEntete) {
  const { entree, couleurs } = useRubrique();
  const I = entree?.icone;
  return (
    <header className={cn("mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:mb-9", className)}>
      <div className="min-w-0">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={RESSORT} className="mb-3 inline-flex items-center gap-2 rounded-full py-1 pr-3.5 pl-1 text-[13px] font-bold" style={{ background: couleurs.fond, color: couleurs.encre }}>
          <span className="grid size-7 place-items-center rounded-full bg-white/70">{I && <I className="size-4" strokeWidth={2.2} />}</span>
          {surtitre ?? entree?.label}
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...RESSORT, delay: 0.05 }} className="text-[38px] leading-[0.98] text-forest-900 sm:text-[48px] lg:text-[56px]">
          {titre}
        </motion.h1>
        {sousTitre && (
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...RESSORT, delay: 0.12 }} className="mt-3 max-w-2xl text-[16px] leading-relaxed font-medium text-sand-600 text-pretty">
            {sousTitre}
          </motion.p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

/** Note : un beignet épais aux bouts ronds. */
export function Note({ note, taille = 64, epaisseur, delai = 0, className, surFond = false }: ProprietesNote) {
  const { valeur } = useValeurAnimee(note, { delai, duree: 1.1 });
  const ep = Math.max(5, (epaisseur ?? 5) * 1.5);
  const r = (taille - ep) / 2;
  const couleur = note >= 85 ? { trait: "#4A7639", fond: "#E3EDD8", texte: "#3A5E2C" } : note >= 70 ? { trait: "#F2703A", fond: "#FFE3D3", texte: "#B04A1C" } : { trait: "#BBA791", fond: "#F3EADF", texte: "#7C6855" };
  return (
    <div className={cn("relative grid shrink-0 place-items-center rounded-full", surFond && "bg-white shadow-lift", className)} style={{ width: taille, height: taille }} aria-label={`Note ${note} sur 100`}>
      <svg width={taille} height={taille} className="absolute inset-0 -rotate-90">
        <circle cx={taille / 2} cy={taille / 2} r={r} fill="none" stroke={couleur.fond} strokeWidth={ep} />
        <motion.circle
          cx={taille / 2}
          cy={taille / 2}
          r={r}
          fill="none"
          stroke={couleur.trait}
          strokeWidth={ep}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: note / 100 }}
          transition={{ type: "spring", stiffness: 60, damping: 14, delay: delai }}
        />
      </svg>
      <span className="relative font-display leading-none font-extrabold tabular" style={{ fontSize: taille * 0.33, color: couleur.texte }}>
        {Math.round(valeur)}
      </span>
    </div>
  );
}

/** La plume : l'IA écrit pour vous. */
export function IconeIA({ className, strokeWidth = 2 }: ProprietesIcone) {
  return <Feather className={className} strokeWidth={strokeWidth} />;
}

export function EnTravail({ actif, children, className }: { actif: boolean; children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={cn("relative rounded-3xl", actif && "doux-ecrit", className)}
      animate={actif ? { scale: [1, 1.008, 1] } : { scale: 1 }}
      transition={actif ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}

export function PointsIA({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-end gap-1", className)} aria-hidden="true">
      {["#F2703A", "#FFC94D", "#7FA86C"].map((c, i) => (
        <motion.span key={c} className="size-2 rounded-full" style={{ background: c }} animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }} />
      ))}
    </span>
  );
}

export function Coche({ taille = 72, className }: { taille?: number; className?: string }) {
  const uid = useId();
  return (
    <div className={cn("relative grid place-items-center", className)} style={{ width: taille, height: taille }}>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <motion.span
            key={`${uid}-${i}`}
            className="absolute size-2.5 rounded-full"
            style={{ background: ["#F2703A", "#FFC94D", "#7FA86C", "#A78BE0"][i % 4] }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{ x: Math.cos(a) * taille * 0.85, y: Math.sin(a) * taille * 0.85, scale: [0, 1.2, 0.6], opacity: [1, 1, 0] }}
            transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
          />
        );
      })}
      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 14 }}
        className="relative grid size-full place-items-center rounded-full bg-[#7FA86C] shadow-[inset_0_-5px_0_rgba(0,0,0,0.15)]"
      >
        <svg viewBox="0 0 24 24" width={taille * 0.5} height={taille * 0.5} fill="none">
          <motion.path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.25 }} />
        </svg>
      </motion.div>
    </div>
  );
}

export function Chargement() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <span className="inline-flex items-end gap-2" aria-label="Chargement">
        {["#F2703A", "#FFC94D", "#7FA86C"].map((c, i) => (
          <motion.span key={c} className="size-3.5 rounded-full" style={{ background: c }} animate={{ y: [0, -14, 0], scaleY: [1, 1.1, 0.9, 1] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }} />
        ))}
      </span>
    </div>
  );
}
