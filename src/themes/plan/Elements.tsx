// Plan : en-têtes de planche, rapporteur pour la note, mire, ligne de balayage, visa.
import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { motion } from "framer-motion";
import { NAVIGATION } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useValeurAnimee } from "@/components/corvel/Primitives";
import { deuxChiffres } from "../commun";
import type { ProprietesEntete, ProprietesIcone, ProprietesNote } from "../types";

const SEC = [0.2, 0, 0, 1] as const;

export function usePlanche() {
  const { pathname } = useLocation();
  const i = NAVIGATION.findIndex((n) => (n.to === "/" ? pathname === "/" || pathname.startsWith("/acheteurs") || pathname.startsWith("/validation") : pathname.startsWith(n.to)));
  return `A-${deuxChiffres((i < 0 ? 0 : i) + 1)}`;
}

/** Une cote : trait fin, flèches aux bouts, mesure au milieu. */
export function Cote({ texte, className, delai = 0 }: { texte: string; className?: string; delai?: number }) {
  return (
    <div className={cn("relative flex items-center gap-2 text-gold-400", className)}>
      <svg className="h-3 flex-1" preserveAspectRatio="none" viewBox="0 0 100 12" fill="none" stroke="currentColor" strokeWidth="1">
        <motion.path d="M0 6 H100" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: delai, ease: SEC }} />
        <path d="M0 1 V11" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="shrink-0 font-mono text-[10.5px] tracking-[0.06em] uppercase">{texte}</span>
      <svg className="h-3 flex-1" preserveAspectRatio="none" viewBox="0 0 100 12" fill="none" stroke="currentColor" strokeWidth="1">
        <motion.path d="M0 6 H100" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: delai, ease: SEC }} />
        <path d="M100 1 V11" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

export function EntetePage({ surtitre, titre, sousTitre, actions, className }: ProprietesEntete) {
  const planche = usePlanche();
  return (
    <header className={cn("mb-8 lg:mb-10", className)}>
      <div className="flex items-center justify-between gap-3 border-y border-white/25 py-1.5 font-mono text-[10.5px] tracking-[0.08em] text-forest-600 uppercase">
        <span>
          Planche <span className="text-gold-400">{planche}</span>
        </span>
        <span className="truncate">{surtitre ?? "Relevé"}</span>
        <span className="hidden sm:inline">Éch. 1:100</span>
      </div>
      <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <motion.h1
            initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
            transition={{ duration: 0.7, ease: SEC }}
            className="text-[30px] leading-[1.02] text-forest-900 sm:text-[40px] lg:text-[48px]"
          >
            {titre}
          </motion.h1>
          {sousTitre && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-3 max-w-2xl text-[15px] leading-relaxed text-sand-600 text-pretty">
              {sousTitre}
            </motion.p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

/** Note : un rapporteur, l'aiguille s'arrête sur la note. */
export function Note({ note, taille = 64, delai = 0, className, surFond = false }: ProprietesNote) {
  const { valeur } = useValeurAnimee(note, { delai, duree: 1.1 });
  const w = taille;
  const cx = w / 2;
  const cy = w * 0.58;
  const r = w * 0.42;
  const angle = Math.PI * (1 - valeur / 100);
  const fort = note >= 85;
  return (
    <div className={cn("relative shrink-0", surFond && "bg-[#0A2A5E]/90", className)} style={{ width: w, height: w }} aria-label={`Note ${note} sur 100`}>
      <svg width={w} height={w} className="absolute inset-0" fill="none">
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} stroke="rgba(234,242,255,0.35)" strokeWidth="1" />
        {Array.from({ length: 11 }).map((_, i) => {
          const a = Math.PI * (1 - i / 10);
          const l = i % 5 === 0 ? w * 0.1 : w * 0.055;
          return <line key={i} x1={cx + Math.cos(a) * r} y1={cy - Math.sin(a) * r} x2={cx + Math.cos(a) * (r - l)} y2={cy - Math.sin(a) * (r - l)} stroke="rgba(234,242,255,0.6)" strokeWidth="1" />;
        })}
        <line x1={cx} y1={cy} x2={cx + Math.cos(angle) * (r - 2)} y2={cy - Math.sin(angle) * (r - 2)} stroke={fort ? "#FFDD4A" : "#EAF2FF"} strokeWidth="1.6" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={w * 0.035} fill={fort ? "#FFDD4A" : "#EAF2FF"} />
      </svg>
      <span className={cn("absolute inset-x-0 bottom-[4%] text-center font-mono leading-none font-semibold tabular", fort ? "text-gold-400" : "text-forest-900")} style={{ fontSize: Math.max(10, w * 0.24) }}>
        {Math.round(valeur)}
      </span>
    </div>
  );
}

/** La mire. */
export function IconeIA({ className, strokeWidth = 1.6 }: ProprietesIcone) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4", className)} fill="none" stroke="currentColor" strokeWidth={strokeWidth} aria-hidden="true">
      <circle cx="12" cy="12" r="6.5" />
      <path d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Pendant le calcul : une ligne de balayage descend sur le bloc. */
export function EnTravail({ actif, children, className }: { actif: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative", actif && "outline-1 outline-gold-400/60", className)}>
      {actif && (
        <span className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <motion.span
            className="absolute inset-x-0 block h-px bg-gold-400 shadow-[0_0_12px_2px_rgba(255,221,74,0.6)]"
            animate={{ top: ["0%", "100%"] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
          />
        </span>
      )}
      {children}
    </div>
  );
}

export function PointsIA({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 font-mono text-[10px] text-gold-400 uppercase", className)} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="block size-1.5 border border-gold-400" animate={{ backgroundColor: ["rgba(255,221,74,0)", "rgba(255,221,74,1)", "rgba(255,221,74,0)"] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }} />
      ))}
    </span>
  );
}

/** Le visa de l'architecte. */
export function Coche({ taille = 72, className }: { taille?: number; className?: string }) {
  return (
    <motion.div
      initial={{ scale: 1.6, rotate: -14, opacity: 0 }}
      animate={{ scale: 1, rotate: -6, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 18 }}
      className={cn("relative grid place-items-center border-2 border-gold-400 text-gold-400", className)}
      style={{ width: taille, height: taille }}
    >
      <span className="absolute inset-1 border border-gold-400/60" />
      <svg viewBox="0 0 24 24" width={taille * 0.46} height={taille * 0.46} fill="none" className="-mt-2">
        <motion.path d="M4.5 12.5l5 5L19.5 7" stroke="currentColor" strokeWidth={2.6} strokeLinecap="square" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.2 }} />
      </svg>
      <span className="absolute bottom-[10%] font-mono text-[9px] font-semibold tracking-[0.2em]" style={{ fontSize: Math.max(8, taille * 0.12) }}>
        VISA
      </span>
    </motion.div>
  );
}

export function Chargement() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <div className="relative size-24 border border-white/30">
        <motion.span className="absolute inset-x-0 block h-px bg-gold-400 shadow-[0_0_10px_rgba(255,221,74,0.8)]" animate={{ top: ["0%", "100%", "0%"] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} />
        <span className="absolute inset-0 grid place-items-center font-mono text-[10px] tracking-[0.1em] text-forest-600 uppercase">Relevé</span>
      </div>
    </div>
  );
}
