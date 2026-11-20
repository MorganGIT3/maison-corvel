// Design d'origine (Corvel) : en-tête de page, anneau de note, IA au travail, coche d'envoi.
import { useEffect, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProprietesEntete, ProprietesIcone, ProprietesNote } from "../types";

export function EntetePage({ surtitre, titre, sousTitre, actions, className }: ProprietesEntete) {
  return (
    <div className={cn("mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:mb-8", className)}>
      <div className="min-w-0">
        {surtitre && <div className="mb-2 text-[11.5px] font-semibold tracking-[0.18em] text-gold-700 uppercase">{surtitre}</div>}
        <h1 className="text-[30px] leading-[1.08] font-normal text-forest-900 sm:text-[38px] lg:text-[42px]">{titre}</h1>
        {sousTitre && <p className="mt-2 max-w-2xl text-[15px] text-sand-600 text-pretty">{sousTitre}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function couleurNote(note: number) {
  if (note >= 85) return { trait: "#1F3A2E", fond: "#E2EBE5", texte: "text-forest-800" };
  if (note >= 70) return { trait: "#C8A96A", fond: "#F5ECDA", texte: "text-gold-800" };
  return { trait: "#BCB3A5", fond: "#EBE6DE", texte: "text-sand-600" };
}

export function AnneauNote({ note, taille = 64, epaisseur = 5, delai = 0, className, surFond = false }: ProprietesNote) {
  const reduit = useReducedMotion();
  const r = (taille - epaisseur) / 2;
  const c = couleurNote(note);
  const progression = useMotionValue(reduit ? note : 0);
  const [n, setN] = useState(reduit ? note : 0);
  const longueur = useTransform(progression, (v) => v / 100);
  useEffect(() => {
    const a = animate(progression, note, { duration: reduit ? 0 : 1.05, delay: reduit ? 0 : delai, ease: [0.22, 1, 0.36, 1] });
    const off = progression.on("change", (v) => setN(Math.round(v)));
    return () => {
      a.stop();
      off();
    };
  }, [note, delai, progression, reduit]);
  return (
    <div
      className={cn("relative grid shrink-0 place-items-center rounded-full", surFond && "bg-white/90 shadow-lift backdrop-blur", className)}
      style={{ width: taille, height: taille }}
      aria-label={`Note ${note} sur 100`}
    >
      <svg width={taille} height={taille} className="absolute inset-0 -rotate-90">
        <circle cx={taille / 2} cy={taille / 2} r={r} fill="none" stroke={c.fond} strokeWidth={epaisseur} />
        <motion.circle cx={taille / 2} cy={taille / 2} r={r} fill="none" stroke={c.trait} strokeWidth={epaisseur} strokeLinecap="round" style={{ pathLength: longueur }} />
      </svg>
      <span className={cn("relative font-display leading-none font-medium tabular", c.texte)} style={{ fontSize: taille * 0.34 }}>
        {n}
      </span>
    </div>
  );
}

export function IconeIA({ className, strokeWidth }: ProprietesIcone) {
  return <Sparkles className={className} strokeWidth={strokeWidth} />;
}

export function IAEnTravail({ actif, children, className }: { actif: boolean; children: ReactNode; className?: string }) {
  return <div className={cn("relative rounded-3xl", actif && "ai-shimmer", className)}>{children}</div>;
}

export function PointsIA({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-1.5 rounded-full bg-gold-500"
          animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.16, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}

export function CocheAnimee({ taille = 72, className }: { taille?: number; className?: string }) {
  return (
    <motion.div
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 20 }}
      className={cn("relative grid place-items-center rounded-full bg-forest-800 shadow-lift", className)}
      style={{ width: taille, height: taille }}
    >
      <motion.span
        className="absolute inset-0 rounded-full border-2 border-gold-400"
        initial={{ scale: 1, opacity: 0.9 }}
        animate={{ scale: 1.7, opacity: 0 }}
        transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
      />
      <svg viewBox="0 0 24 24" width={taille * 0.48} height={taille * 0.48} fill="none">
        <motion.path
          d="M5 12.5l4.2 4.2L19 7"
          stroke="#FAF8F5"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </motion.div>
  );
}
