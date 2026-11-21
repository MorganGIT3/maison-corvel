// Atelier : un nom, un point olive. Rien de plus.
import { cn } from "@/lib/utils";
import type { ProprietesLogo } from "../types";

export function Monogramme({ className, taille = 40 }: { className?: string; taille?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={taille} height={taille} className={cn("shrink-0", className)} aria-hidden="true">
      <rect width="48" height="48" rx="11" fill="#1D1C19" />
      <path d="M31 16.6a10.2 10.2 0 1 0 0 14.8" fill="none" stroke="#EEEBE5" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="34.2" cy="32.6" r="2.3" fill="#8A9565" />
    </svg>
  );
}

export function Logo({ className, compact = false, clair = false }: ProprietesLogo) {
  return (
    <div className={cn("leading-none", className)}>
      <div className={cn("flex items-baseline gap-[3px] font-sans font-medium tracking-[-0.045em] whitespace-nowrap", compact ? "text-[21px]" : "text-[24px]", clair ? "text-white" : "text-forest-900")}>
        Corvel
        <span className="inline-block size-[5px] translate-y-[-1px] rounded-full bg-gold-500" />
      </div>
      {!compact && <div className={cn("mt-1 text-[11.5px] font-normal tracking-[-0.005em] whitespace-nowrap", clair ? "text-white/70" : "text-sand-500")}>Atelier immobilier · Rennes</div>}
    </div>
  );
}
