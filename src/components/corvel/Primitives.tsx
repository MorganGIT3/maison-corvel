// Éléments de base communs à tous les designs : leur apparence vient des jetons du thème
// (couleurs, polices, arrondis, ombres) et des classes d'accroche c-* que chaque design peut habiller.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { Mail, MessageSquare, Phone, Check, X, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { urlPhoto, srcSet } from "@/lib/photos";
import { dateCourte, joursRestants } from "@/lib/format";
import type { Canal, EtatAccord } from "@/lib/types";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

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

/** Valeur animée de 0 à `cible` (pour les jauges des différents designs). */
export function useValeurAnimee(cible: number, { duree = 1.05, delai = 0 }: { duree?: number; delai?: number } = {}) {
  const reduit = useReducedMotion();
  const mv = useMotionValue(reduit ? cible : 0);
  const [v, setV] = useState(reduit ? cible : 0);
  useEffect(() => {
    const a = animate(mv, cible, { duration: reduit ? 0 : duree, delay: reduit ? 0 : delai, ease: [0.22, 1, 0.36, 1] });
    const off = mv.on("change", (x) => setV(x));
    return () => {
      a.stop();
      off();
    };
  }, [cible, duree, delai, mv, reduit]);
  return { valeur: v, mv };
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
    <div className={cn("c-photo group/photo relative overflow-hidden bg-sand-200", className)}>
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
            "c-photo-img absolute inset-0 size-full object-cover transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
            chargee ? "opacity-100" : "opacity-0",
            zoom && "group-hover/photo:scale-[1.045] group-hover:scale-[1.045]",
          )}
        />
      )}
      {children}
    </div>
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
    <span className={cn("c-puce inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-medium whitespace-nowrap", `c-puce-${ton}`, tons[ton], className)}>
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
        <span className={cn("c-accord inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11.5px] font-semibold", accord.valide ? "c-accord-ok" : "c-accord-non", style)}>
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
    <div className={cn("c-carte rounded-3xl border border-sand-200/80 bg-white shadow-soft", className)} {...rest}>
      {children}
    </div>
  );
}

export function TitreSection({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("c-titre-section mb-3 flex items-end justify-between gap-3", className)}>
      <h2 className="text-[21px] leading-tight font-normal text-forest-900 sm:text-2xl">{children}</h2>
      {action}
    </div>
  );
}
