// Nuit : cadran de montre, balayage de lumière, coche dorée.
import { useId, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useValeurAnimee } from "@/components/corvel/Primitives";
import type { ProprietesEntete, ProprietesIcone, ProprietesNote } from "../types";

const EXPO = [0.16, 1, 0.3, 1] as const;

export function EntetePage({ surtitre, titre, sousTitre, actions, className }: ProprietesEntete) {
  return (
    <header className={cn("mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between lg:mb-10", className)}>
      <div className="min-w-0">
        {surtitre && (
          <motion.div
            initial={{ opacity: 0, letterSpacing: "0.6em" }}
            animate={{ opacity: 1, letterSpacing: "0.36em" }}
            transition={{ duration: 1.2, ease: EXPO }}
            className="mb-3 flex items-center gap-3 text-[10.5px] font-medium text-gold-500 uppercase"
          >
            <span className="h-px w-8 bg-gold-500/60" />
            {surtitre}
          </motion.div>
        )}
        <motion.h1
          initial={{ opacity: 0, y: 14, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.1, ease: EXPO }}
          className="text-[40px] leading-[1] font-light text-forest-900 sm:text-[52px] lg:text-[60px]"
        >
          {titre}
        </motion.h1>
        {sousTitre && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 1 }}
            className="mt-3 max-w-2xl text-[15px] leading-relaxed font-light text-sand-600 text-pretty"
          >
            {sousTitre}
          </motion.p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

/** Note : un cadran à 60 index ; une lumière révèle les index jusqu'à la note. */
export function Note({ note, taille = 64, delai = 0, className, surFond = false }: ProprietesNote) {
  const { valeur } = useValeurAnimee(note, { delai, duree: 1.4 });
  const uid = useId().replace(/:/g, "");
  const c = taille / 2;
  const rIndex = c - 2;
  const fort = note >= 85;
  const index = (eclat: boolean) =>
    Array.from({ length: 60 }).map((_, i) => {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const long = i % 5 === 0 ? taille * 0.11 : taille * 0.06;
      return (
        <line
          key={i}
          x1={c + Math.cos(a) * rIndex}
          y1={c + Math.sin(a) * rIndex}
          x2={c + Math.cos(a) * (rIndex - long)}
          y2={c + Math.sin(a) * (rIndex - long)}
          stroke={eclat ? `url(#g${uid})` : "rgba(241,233,218,0.13)"}
          strokeWidth={i % 5 === 0 ? 1.4 : 0.9}
          strokeLinecap="round"
        />
      );
    });
  return (
    <div
      className={cn("relative grid shrink-0 place-items-center rounded-full", surFond && "bg-[#0B0A08]/80 backdrop-blur", className)}
      style={{ width: taille, height: taille }}
      aria-label={`Note ${note} sur 100`}
    >
      <svg width={taille} height={taille} className="absolute inset-0">
        <defs>
          <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F3E2BB" />
            <stop offset="1" stopColor="#A9874F" />
          </linearGradient>
          <mask id={`m${uid}`}>
            <motion.circle
              cx={c}
              cy={c}
              r={rIndex - taille * 0.05}
              fill="none"
              stroke="white"
              strokeWidth={taille * 0.22}
              transform={`rotate(-90 ${c} ${c})`}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: note / 100 }}
              transition={{ duration: 1.4, delay: delai, ease: EXPO }}
            />
          </mask>
        </defs>
        <g>{index(false)}</g>
        <g mask={`url(#m${uid})`}>{index(true)}</g>
      </svg>
      <span
        className={cn("relative font-display leading-none font-light tabular", fort ? "text-gold-400" : "text-forest-900")}
        style={{ fontSize: taille * 0.36, textShadow: fort ? "0 0 18px rgba(214,189,141,0.45)" : undefined }}
      >
        {Math.round(valeur)}
      </span>
    </div>
  );
}

/** La veille : un point et deux ondes. */
export function IconeIA({ className, strokeWidth = 1.5 }: ProprietesIcone) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4", className)} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
      <path d="M7.4 7.4a6.5 6.5 0 0 0 0 9.2M16.6 7.4a6.5 6.5 0 0 1 0 9.2" />
      <path d="M4.6 4.6a10.5 10.5 0 0 0 0 14.8M19.4 4.6a10.5 10.5 0 0 1 0 14.8" opacity=".5" />
    </svg>
  );
}

/** Pendant la rédaction : une lumière balaie le bloc. */
export function EnTravail({ actif, children, className }: { actif: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative rounded-3xl", actif && "nuit-veille", className)}>
      {actif && (
        <span className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit]">
          <motion.span
            className="absolute inset-y-0 block w-1/2"
            style={{ background: "linear-gradient(100deg, transparent, rgba(232,212,168,0.10), rgba(232,212,168,0.22), rgba(232,212,168,0.10), transparent)" }}
            initial={{ left: "-60%" }}
            animate={{ left: ["-60%", "120%"] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }}
          />
        </span>
      )}
      {children}
    </div>
  );
}

export function PointsIA({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-1 rounded-full bg-gold-400"
          animate={{ opacity: [0.2, 1, 0.2], boxShadow: ["0 0 0px rgba(214,189,141,0)", "0 0 8px rgba(214,189,141,0.9)", "0 0 0px rgba(214,189,141,0)"] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.25 }}
        />
      ))}
    </span>
  );
}

export function Coche({ taille = 72, className }: { taille?: number; className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: EXPO }}
      className={cn("relative grid place-items-center", className)}
      style={{ width: taille, height: taille }}
    >
      <motion.span
        className="absolute inset-0 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(214,189,141,0.45), transparent 70%)" }}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1.8, opacity: [0, 1, 0] }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      />
      <svg viewBox="0 0 100 100" width={taille} height={taille} fill="none" className="relative">
        <defs>
          <linearGradient id={`c${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F3E2BB" />
            <stop offset="1" stopColor="#A9874F" />
          </linearGradient>
        </defs>
        <motion.circle cx="50" cy="50" r="46" stroke={`url(#c${uid})`} strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: EXPO }} />
        <motion.path
          d="M32 51l12 12 25-27"
          stroke={`url(#c${uid})`}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.45, ease: EXPO }}
        />
      </svg>
    </motion.div>
  );
}

export function Chargement() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <div className="flex gap-[0.5em] text-[13px] tracking-[0.2em] text-gold-400 uppercase">
        {"Corvel".split("").map((l, i) => (
          <motion.span key={i} animate={{ opacity: [0.15, 1, 0.15] }} transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.12 }}>
            {l}
          </motion.span>
        ))}
      </div>
    </div>
  );
}
