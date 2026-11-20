// Éléments visuels réutilisables du design Corvel.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { Mail, MessageSquare, Phone, Check, X, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { urlPhoto, srcSet } from "@/lib/photos";
import { dateCourte, joursRestants } from "@/lib/format";
import type { Canal, EtatAccord } from "@/lib/types";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// ───────────── En-tête de page ─────────────
export function EntetePage({
  surtitre,
  titre,
  sousTitre,
  actions,
  className,
}: {
  surtitre?: ReactNode;
  titre: ReactNode;
  sousTitre?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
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

// ───────────── Compteur qui monte ─────────────
export function CompteurAnime({ valeur, duree = 1.1, className, format }: { valeur: number; duree?: number; className?: string; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, margin: "-20px" });
  const reduit = useReducedMotion();
  const mv = useMotionValue(reduit ? valeur : 0);
  const [affiche, setAffiche] = useState(reduit ? valeur : 0);
  useEffect(() => {
    if (!visible) return;
    const c = animate(mv, valeur, { duration: reduit ? 0 : duree, ease: [0.22, 1, 0.36, 1] });
    const off = mv.on("change", (v) => setAffiche(Math.round(v)));
    return () => {
      c.stop();
      off();
    };
  }, [visible, valeur, duree, mv, reduit]);
  return (
    <span ref={ref} className={cn("tabular", className)}>
      {format ? format(affiche) : new Intl.NumberFormat("fr-FR").format(affiche)}
    </span>
  );
}

// ───────────── Anneau de note ─────────────
export function couleurNote(note: number) {
  if (note >= 85) return { trait: "#1F3A2E", fond: "#E2EBE5", texte: "text-forest-800" };
  if (note >= 70) return { trait: "#C8A96A", fond: "#F5ECDA", texte: "text-gold-800" };
  return { trait: "#BCB3A5", fond: "#EBE6DE", texte: "text-sand-600" };
}

export function AnneauNote({
  note,
  taille = 64,
  epaisseur = 5,
  delai = 0,
  className,
  surFond = false,
}: {
  note: number;
  taille?: number;
  epaisseur?: number;
  delai?: number;
  className?: string;
  surFond?: boolean;
}) {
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
        <motion.circle
          cx={taille / 2}
          cy={taille / 2}
          r={r}
          fill="none"
          stroke={c.trait}
          strokeWidth={epaisseur}
          strokeLinecap="round"
          style={{ pathLength: longueur }}
        />
      </svg>
      <span className={cn("relative font-display leading-none font-medium tabular", c.texte)} style={{ fontSize: taille * 0.34 }}>
        {n}
      </span>
    </div>
  );
}

// ───────────── Photo de bien ─────────────
export function PhotoBien({
  code,
  alt = "",
  className,
  ratio,
  tailles = "(max-width: 768px) 100vw, 600px",
  zoom = true,
  priorite = false,
  children,
}: {
  code?: string;
  alt?: string;
  className?: string;
  ratio?: number; // hauteur / largeur pour le recadrage
  tailles?: string;
  zoom?: boolean;
  priorite?: boolean;
  children?: ReactNode;
}) {
  const [chargee, setChargee] = useState(false);
  return (
    <div className={cn("group/photo relative overflow-hidden bg-sand-200", className)}>
      {code && (
        <img
          src={urlPhoto(code, 1000, ratio ? Math.round(1000 * ratio) : undefined)}
          srcSet={srcSet(code, [480, 800, 1200, 1600], ratio)}
          sizes={tailles}
          alt={alt}
          loading={priorite ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setChargee(true)}
          className={cn(
            "absolute inset-0 size-full object-cover transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
            chargee ? "opacity-100" : "opacity-0",
            zoom && "group-hover/photo:scale-[1.045] group-hover:scale-[1.045]",
          )}
        />
      )}
      {children}
    </div>
  );
}

// ───────────── IA au travail ─────────────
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

// ───────────── Puces ─────────────
export function Puce({ children, ton = "sable", className, icone }: { children: ReactNode; ton?: "sable" | "foret" | "or" | "argile" | "blanc"; className?: string; icone?: ReactNode }) {
  const tons = {
    sable: "bg-sand-100 text-sand-700",
    foret: "bg-forest-50 text-forest-800",
    or: "bg-gold-100 text-gold-800",
    argile: "bg-clay-50 text-clay-700",
    blanc: "bg-white/90 text-forest-900 shadow-soft backdrop-blur",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-medium whitespace-nowrap", tons[ton], className)}>
      {icone}
      {children}
    </span>
  );
}

// ───────────── Accords de contact ─────────────
const ICONE_CANAL: Record<Canal, typeof Mail> = { telephone: Phone, sms: MessageSquare, email: Mail };
const NOM_CANAL: Record<Canal, string> = { telephone: "Téléphone", sms: "SMS", email: "E-mail" };

export function BadgeAccord({ accord, compact = false }: { accord: EtatAccord; compact?: boolean }) {
  const Icone = ICONE_CANAL[accord.canal];
  const c = accord.consentement;
  const restant = c && accord.valide ? joursRestants(c.expire_le) : 0;
  const bientot = accord.valide && restant <= 30;
  const style = accord.valide
    ? bientot
      ? "border-gold-300 bg-gold-50 text-gold-800"
      : "border-forest-200 bg-forest-50 text-forest-800"
    : "border-sand-200 bg-white text-sand-500";
  const infobulle = accord.valide
    ? `Accord ${NOM_CANAL[accord.canal]} donné le ${dateCourte(c?.recueilli_le)} · expire le ${dateCourte(c?.expire_le)}${bientot ? ` (dans ${restant} j)` : ""}`
    : accord.statut === "retire"
      ? `Accord ${NOM_CANAL[accord.canal]} retiré le ${dateCourte(c?.retire_le)}${c?.retrait_mode === "oral" ? " (à l'oral)" : ""}`
      : accord.statut === "expire"
        ? `Accord ${NOM_CANAL[accord.canal]} expiré le ${dateCourte(c?.expire_le)}`
        : `Aucun accord ${NOM_CANAL[accord.canal]}`;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11.5px] font-semibold", style)}>
          <Icone className="size-3" strokeWidth={2.2} />
          {!compact && NOM_CANAL[accord.canal]}
          {accord.valide ? bientot ? <Clock className="size-3" strokeWidth={2.4} /> : <Check className="size-3" strokeWidth={2.6} /> : <X className="size-3" strokeWidth={2.6} />}
        </span>
      </TooltipTrigger>
      <TooltipContent>{infobulle}</TooltipContent>
    </Tooltip>
  );
}

export function BadgesAccord({ accords, compact = false, className }: { accords: Record<Canal, EtatAccord>; compact?: boolean; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {(["email", "sms", "telephone"] as Canal[]).map((c) => (
        <BadgeAccord key={c} accord={accords[c]} compact={compact} />
      ))}
    </div>
  );
}

// ───────────── Carte ─────────────
export function Carte({ children, className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-3xl border border-sand-200/80 bg-white shadow-soft", className)} {...rest}>
      {children}
    </div>
  );
}

export function TitreSection({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3 flex items-end justify-between gap-3", className)}>
      <h2 className="text-[21px] leading-tight font-normal text-forest-900 sm:text-2xl">{children}</h2>
      {action}
    </div>
  );
}

// ───────────── Coche animée (envoi réussi) ─────────────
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
