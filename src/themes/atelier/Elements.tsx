// Atelier : des en-têtes calmes, une note en dix traits, une pastille olive pour l'IA.
import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { motion } from "framer-motion";
import { NAVIGATION } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useValeurAnimee } from "@/components/corvel/Primitives";
import type { ProprietesEntete, ProprietesIcone, ProprietesNote } from "../types";

export const DOUX = [0.2, 0.7, 0.2, 1] as const;

export function useLibelleRubrique() {
  const { pathname } = useLocation();
  const e = NAVIGATION.find((n) => (n.to === "/" ? pathname === "/" || pathname.startsWith("/acheteurs") || pathname.startsWith("/validation") : pathname.startsWith(n.to)));
  return e?.label ?? "Corvel";
}

export function EntetePage({ surtitre, titre, sousTitre, actions, className }: ProprietesEntete) {
  const rubrique = useLibelleRubrique();
  return (
    <header className={cn("mb-8 flex flex-col gap-5 border-b border-sand-200 pb-7 sm:flex-row sm:items-end sm:justify-between lg:mb-10 lg:pb-9", className)}>
      <div className="min-w-0">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="mb-3 flex items-center gap-2 text-[12.5px] text-sand-500">
          <span>{rubrique}</span>
          {surtitre && surtitre !== rubrique && (
            <>
              <span className="h-px w-3 bg-sand-300" />
              <span className="text-sand-600">{surtitre}</span>
            </>
          )}
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: DOUX }}
          className="text-[36px] leading-[1.04] text-forest-900 sm:text-[46px] lg:text-[54px]"
        >
          {titre}
        </motion.h1>
        {sousTitre && (
          <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: 0.7, ease: DOUX }} className="mt-3 max-w-[620px] text-[15.5px] leading-relaxed text-sand-600 text-pretty">
            {sousTitre}
          </motion.p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

/** Note : le chiffre, puis dix traits qui se remplissent. */
export function Note({ note, taille = 64, delai = 0, className, surFond = false }: ProprietesNote) {
  const { valeur } = useValeurAnimee(note, { delai, duree: 0.9 });
  const pleins = Math.round(valeur / 10);
  const couleur = note >= 85 ? "bg-gold-500" : note >= 70 ? "bg-forest-900" : "bg-sand-400";
  return (
    <div
      className={cn("relative flex shrink-0 flex-col items-center justify-center gap-[6%]", surFond && "rounded-xl bg-[#F7F5F1]/95 backdrop-blur", className)}
      style={{ width: taille, height: taille }}
      aria-label={`Note ${note} sur 100`}
    >
      <span className="leading-none font-normal tracking-[-0.04em] text-forest-900 tabular" style={{ fontSize: taille * 0.38 }}>
        {Math.round(valeur)}
      </span>
      <span className="flex items-end gap-[2px]" style={{ height: taille * 0.16 }}>
        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={i}
            className={cn("block rounded-[1px] transition-colors duration-300", i < pleins ? couleur : "bg-sand-200")}
            style={{ width: Math.max(2, taille * 0.042), height: `${45 + i * 5.5}%` }}
          />
        ))}
      </span>
    </div>
  );
}

/** Une pastille olive cerclée. */
export function IconeIA({ className }: ProprietesIcone) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4", className)} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="4" fill="currentColor" />
    </svg>
  );
}

/** Pendant la rédaction : un fin trait olive file en haut du bloc. */
export function EnTravail({ actif, children, className }: { actif: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative rounded-3xl", className)}>
      {actif && (
        <span className="pointer-events-none absolute inset-x-4 top-0 z-10 block h-[2px] overflow-hidden rounded-full bg-sand-200">
          <motion.span className="absolute inset-y-0 block w-1/3 rounded-full bg-gold-500" animate={{ left: ["-33%", "100%"] }} transition={{ duration: 1.4, repeat: Infinity, ease: [0.65, 0, 0.35, 1] }} />
        </span>
      )}
      {children}
    </div>
  );
}

export function PointsIA({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="size-1 rounded-full bg-gold-500" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.18 }} />
      ))}
    </span>
  );
}

export function Coche({ taille = 72, className }: { taille?: number; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: DOUX }} className={cn("relative grid place-items-center", className)} style={{ width: taille, height: taille }}>
      <svg viewBox="0 0 100 100" width={taille} height={taille} fill="none">
        <circle cx="50" cy="50" r="46" stroke="#E3E6D6" strokeWidth="2" />
        <motion.circle cx="50" cy="50" r="46" stroke="#586239" strokeWidth="2" strokeLinecap="round" transform="rotate(-90 50 50)" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: DOUX }} />
        <motion.path d="M33 51l11 11 23-25" stroke="#1D1C19" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.4, ease: DOUX }} />
      </svg>
    </motion.div>
  );
}

export function Chargement() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <div className="w-32">
        <div className="relative h-[2px] overflow-hidden rounded-full bg-sand-200">
          <motion.span className="absolute inset-y-0 block w-1/3 rounded-full bg-forest-900" animate={{ left: ["-33%", "100%"] }} transition={{ duration: 1.1, repeat: Infinity, ease: [0.65, 0, 0.35, 1] }} />
        </div>
      </div>
    </div>
  );
}
