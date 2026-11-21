// Suisse : en-têtes numérotés, note en barre, carré rouge, coche pleine.
import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { motion } from "framer-motion";
import { NAVIGATION } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useValeurAnimee } from "@/components/corvel/Primitives";
import { deuxChiffres } from "../commun";
import type { ProprietesEntete, ProprietesIcone, ProprietesNote } from "../types";

const SEC = [0.2, 0, 0, 1] as const;

export function useIndexRubrique() {
  const { pathname } = useLocation();
  const i = NAVIGATION.findIndex((n) => (n.to === "/" ? pathname === "/" || pathname.startsWith("/acheteurs") || pathname.startsWith("/validation") : pathname.startsWith(n.to)));
  return deuxChiffres((i < 0 ? 0 : i) + 1);
}

export function EntetePage({ surtitre, titre, sousTitre, actions, className }: ProprietesEntete) {
  const index = useIndexRubrique();
  return (
    <header className={cn("mb-8 border-t-2 border-forest-900 pt-3 lg:mb-12", className)}>
      <div className="flex items-start justify-between gap-4 font-mono text-[11px] tracking-[0.02em] text-forest-900 uppercase">
        <span className="flex items-center gap-2">
          <span className="inline-block size-2.5 bg-gold-500" />
          {index} — {surtitre ?? "Rubrique"}
        </span>
        <span className="text-sand-500">Corvel / {index}</span>
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="min-w-0">
          <motion.h1
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, ease: SEC }}
            className="text-[44px] leading-[0.9] text-balance text-forest-900 sm:text-[64px] lg:text-[84px]"
          >
            {titre}
          </motion.h1>
          {sousTitre && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.3 }}
              className="mt-5 max-w-2xl text-[16px] leading-[1.45] font-medium text-sand-600 text-pretty lg:columns-2 lg:max-w-4xl lg:gap-8"
            >
              {sousTitre}
            </motion.p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

/** Note : le chiffre en gras dans un cadre, une barre pleine. */
export function Note({ note, taille = 64, delai = 0, className, surFond = false }: ProprietesNote) {
  const { valeur } = useValeurAnimee(note, { delai, duree: 0.9 });
  const fort = note >= 85;
  return (
    <div
      className={cn("relative flex shrink-0 flex-col justify-between border border-forest-900 bg-white p-[6%]", surFond && "shadow-none", className)}
      style={{ width: taille, height: taille }}
      aria-label={`Note ${note} sur 100`}
    >
      <span className={cn("font-display leading-[0.8] font-extrabold tracking-[-0.06em] tabular", fort ? "text-gold-500" : "text-forest-900")} style={{ fontSize: taille * 0.46 }}>
        {Math.round(valeur)}
      </span>
      <span className="relative block h-[3px] w-full bg-sand-200">
        <span className={cn("absolute inset-y-0 left-0 block", fort ? "bg-gold-500" : "bg-forest-900")} style={{ width: `${valeur}%` }} />
      </span>
    </div>
  );
}

/** Le carré rouge. */
export function IconeIA({ className }: ProprietesIcone) {
  return (
    <span className={cn("inline-grid size-4 shrink-0 place-items-center", className)} aria-hidden="true">
      <span className="block size-[55%] bg-gold-500" />
    </span>
  );
}

export function EnTravail({ actif, children, className }: { actif: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative", actif && "outline-2 outline-offset-0 outline-gold-500", className)}>
      {actif && (
        <span className="pointer-events-none absolute inset-x-0 top-0 z-10 block h-1 overflow-hidden">
          <motion.span className="absolute inset-y-0 block w-1/4 bg-gold-500" animate={{ left: ["-25%", "100%"] }} transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }} />
        </span>
      )}
      {children}
    </div>
  );
}

export function PointsIA({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-[3px]", className)} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="block size-1.5 bg-gold-500" animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, times: [0, 0.1, 0.6, 0.7] }} />
      ))}
    </span>
  );
}

export function Coche({ taille = 72, className }: { taille?: number; className?: string }) {
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.3, ease: SEC }}
      className={cn("relative grid place-items-center bg-gold-500", className)}
      style={{ width: taille, height: taille }}
    >
      <svg viewBox="0 0 24 24" width={taille * 0.56} height={taille * 0.56} fill="none">
        <motion.path d="M4.5 12.5l5 5L19.5 7" stroke="#fff" strokeWidth={3.2} strokeLinecap="square" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3, delay: 0.2, ease: SEC }} />
      </svg>
    </motion.div>
  );
}

export function Chargement() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <div className="w-48">
        <div className="flex justify-between font-mono text-[11px] text-forest-900 uppercase">
          <span>Chargement</span>
          <span className="text-gold-500">■</span>
        </div>
        <div className="relative mt-2 h-1 overflow-hidden bg-sand-200">
          <motion.span className="absolute inset-y-0 block w-1/3 bg-forest-900" animate={{ left: ["-33%", "100%"] }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
        </div>
      </div>
    </div>
  );
}
