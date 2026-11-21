// Doux : une petite maison dessinée, un nom en minuscules bien grasses.
import { cn } from "@/lib/utils";
import type { ProprietesLogo } from "../types";

export function Monogramme({ className, taille = 40 }: { className?: string; taille?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={taille} height={taille} className={cn("shrink-0", className)} aria-hidden="true">
      <rect width="48" height="48" rx="15" fill="#F2703A" />
      <path d="M12 23.5 24 13l12 10.5" fill="none" stroke="#FFF7EE" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.5 21.5V35h17V21.5" fill="none" stroke="#FFF7EE" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 35v-6.5a3 3 0 0 1 6 0V35" fill="#FFD66B" stroke="#FFF7EE" strokeWidth="2.6" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className, compact = false, clair = false }: ProprietesLogo) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Monogramme taille={compact ? 34 : 40} />
      <div className="leading-none">
        <div className={cn("font-display font-extrabold tracking-[-0.04em] whitespace-nowrap", compact ? "text-[22px]" : "text-[25px]", clair ? "text-white" : "text-forest-900")}>
          corvel
        </div>
        {!compact && <div className={cn("mt-0.5 text-[11.5px] font-semibold whitespace-nowrap", clair ? "text-white/70" : "text-sand-500")}>maison immobilière · Rennes</div>}
      </div>
    </div>
  );
}
