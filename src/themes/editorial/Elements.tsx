// Éditorial : en-têtes de rubrique, note en chiffres de titrage, filets et astérisque de la rédaction.
import { useLocation } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { NAVIGATION } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useValeurAnimee } from "@/components/corvel/Primitives";
import { deuxChiffres } from "../commun";
import type { ProprietesEntete, ProprietesIcone, ProprietesNote } from "../types";

const EXPO = [0.16, 1, 0.3, 1] as const;

/** Numéro de page de la rubrique courante (« p. 03 »). */
export function useNumeroRubrique() {
  const { pathname } = useLocation();
  const i = NAVIGATION.findIndex((n) => (n.to === "/" ? pathname === "/" || pathname.startsWith("/acheteurs") || pathname.startsWith("/validation") : pathname.startsWith(n.to)));
  return deuxChiffres((i < 0 ? 0 : i) + 1);
}

/** Titre qui monte mot à mot derrière un cache, comme une composition au plomb. */
export function TitreRevele({ texte, className, delai = 0 }: { texte: ReactNode; className?: string; delai?: number }) {
  const reduit = useReducedMotion();
  if (typeof texte !== "string" || reduit) return <span className={className}>{texte}</span>;
  const mots = texte.split(" ");
  return (
    <span className={className} aria-label={texte}>
      {mots.map((m, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden="true">
          <motion.span
            className="inline-block"
            initial={{ y: "105%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 0.9, ease: EXPO, delay: delai + i * 0.06 }}
          >
            {m}
            {i < mots.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function EntetePage({ surtitre, titre, sousTitre, actions, className }: ProprietesEntete) {
  const page = useNumeroRubrique();
  return (
    <header className={cn("mb-8 lg:mb-12", className)}>
      <div className="flex items-baseline justify-between gap-4 border-b border-forest-900 pb-2 text-[10.5px] font-semibold tracking-[0.22em] text-forest-900 uppercase">
        <span className="truncate">{surtitre ?? "Rubrique"}</span>
        <span className="shrink-0 font-display text-[13px] tracking-normal normal-case italic">p. {page}</span>
      </div>
      <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-[46px] leading-[0.94] text-balance text-forest-900 sm:text-[60px] lg:text-[76px]">
            <TitreRevele texte={titre} />
          </h1>
          {sousTitre && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.8 }}
              className="mt-4 max-w-2xl font-display text-[20px] leading-[1.3] text-sand-700 italic text-pretty sm:text-[22px]"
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

/** Note : le chiffre en caractères de titrage, souligné d'un filet qui se remplit. */
export function Note({ note, taille = 64, delai = 0, className, surFond = false }: ProprietesNote) {
  const { valeur } = useValeurAnimee(note, { delai, duree: 1.2 });
  const couleur = note >= 85 ? "var(--gold-500)" : note >= 70 ? "var(--forest-900)" : "var(--sand-400)";
  return (
    <div
      className={cn("relative grid shrink-0 place-items-center", surFond && "bg-cream", className)}
      style={{ width: taille, height: taille }}
      aria-label={`Note ${note} sur 100`}
    >
      <div className="flex flex-col items-center">
        <span className="font-display leading-[0.8] text-forest-900 tabular" style={{ fontSize: taille * 0.6 }}>
          {Math.round(valeur)}
        </span>
        <span className="relative mt-[3px] block h-[2px] bg-sand-200" style={{ width: taille * 0.72 }}>
          <span className="absolute inset-y-0 left-0 block" style={{ width: `${valeur}%`, background: couleur }} />
        </span>
        {taille >= 52 && <span className="mt-1 text-[8.5px] font-semibold tracking-[0.18em] text-sand-500 uppercase">sur 100</span>}
      </div>
    </div>
  );
}

/** L'astérisque de la rédaction. */
export function IconeIA({ className, strokeWidth = 1.8 }: ProprietesIcone) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4", className)} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" aria-hidden="true">
      <path d="M12 3.5v17M4.6 7.75l14.8 8.5M4.6 16.25l14.8-8.5" />
    </svg>
  );
}

/** Pendant la rédaction : un filet vermillon file en haut du bloc. */
export function EnTravail({ actif, children, className }: { actif: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      {actif && (
        <span className="pointer-events-none absolute inset-x-0 -top-px z-10 block h-[2px] overflow-hidden">
          <motion.span
            className="absolute inset-y-0 block w-1/3 bg-gold-500"
            initial={{ left: "-35%" }}
            animate={{ left: ["-35%", "100%"] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: [0.65, 0, 0.35, 1] }}
          />
        </span>
      )}
      {children}
    </div>
  );
}

export function PointsIA({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline font-display text-[1.25em] leading-none italic", className)} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} animate={{ opacity: [0.15, 1, 0.15] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}>
          .
        </motion.span>
      ))}
    </span>
  );
}

/** Le tampon « bon à tirer ». */
export function Coche({ taille = 72, className }: { taille?: number; className?: string }) {
  return (
    <motion.div
      initial={{ scale: 1.25, opacity: 0, rotate: -8 }}
      animate={{ scale: 1, opacity: 1, rotate: -4 }}
      transition={{ type: "spring", stiffness: 260, damping: 16 }}
      className={cn("relative grid place-items-center", className)}
      style={{ width: taille, height: taille }}
    >
      <svg viewBox="0 0 100 100" width={taille} height={taille} fill="none" className="absolute inset-0">
        <motion.circle cx="50" cy="50" r="46" style={{ stroke: "var(--gold-500)" }} strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: EXPO }} />
        <motion.circle cx="50" cy="50" r="39" style={{ stroke: "var(--gold-500)" }} strokeWidth="1" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.1, ease: EXPO }} />
        <motion.path
          d="M31 51l13 13 27-29"
          style={{ stroke: "var(--gold-500)" }}
          strokeWidth="5"
          strokeLinecap="square"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, delay: 0.35, ease: EXPO }}
        />
      </svg>
    </motion.div>
  );
}

export function Chargement() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <div className="w-40 text-center">
        <div className="font-display text-[22px] text-forest-900 italic">Mise en page…</div>
        <div className="relative mt-3 h-px overflow-hidden bg-sand-300">
          <motion.span className="absolute inset-y-0 block w-1/3 bg-forest-900" animate={{ left: ["-35%", "100%"] }} transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }} />
        </div>
      </div>
    </div>
  );
}
