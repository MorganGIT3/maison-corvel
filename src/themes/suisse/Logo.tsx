// Suisse : un mot, une marque déposée rouge.
import { cn } from "@/lib/utils";
import type { ProprietesLogo } from "../types";

export function Monogramme({ className, taille = 40 }: { className?: string; taille?: number }) {
  return (
    <span className={cn("relative inline-block shrink-0 bg-forest-900", className)} style={{ width: taille, height: taille }} aria-hidden="true">
      <span className="absolute bottom-[12%] left-[14%] font-display leading-none font-extrabold tracking-[-0.06em] text-white" style={{ fontSize: taille * 0.62 }}>
        C
      </span>
      <span className="absolute top-[14%] right-[14%] block bg-gold-500" style={{ width: taille * 0.2, height: taille * 0.2 }} />
    </span>
  );
}

export function Logo({ className, compact = false, clair = false }: ProprietesLogo) {
  return (
    <div className={cn("leading-none", className)}>
      <div className={cn("font-display font-extrabold tracking-[-0.06em] whitespace-nowrap", compact ? "text-[26px]" : "text-[34px]", clair ? "text-white" : "text-forest-900")}>
        Corvel<sup className="ml-0.5 align-super text-[0.42em] font-bold tracking-normal text-gold-500">®</sup>
      </div>
      {!compact && <div className={cn("mt-1.5 font-mono text-[10px] tracking-[0.02em] whitespace-nowrap", clair ? "text-white/70" : "text-sand-600")}>Maison Corvel Immobilier, Rennes</div>}
    </div>
  );
}
