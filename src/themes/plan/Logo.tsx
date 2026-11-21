// Plan : un cartouche d'architecte en guise de logo.
import { cn } from "@/lib/utils";
import type { ProprietesLogo } from "../types";

export function Monogramme({ className, taille = 40 }: { className?: string; taille?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={taille} height={taille} className={cn("shrink-0", className)} fill="none" aria-hidden="true">
      <rect x="0.75" y="0.75" width="46.5" height="46.5" fill="#0C3170" stroke="#EAF2FF" strokeOpacity="0.55" strokeWidth="1.5" />
      <path d="M10 22 L24 11 L38 22 V38 H10 Z" stroke="#EAF2FF" strokeWidth="2" strokeLinejoin="miter" />
      <path d="M20 38 V29 H28 V38" stroke="#FFDD4A" strokeWidth="2" />
      <path d="M4 44 H44 M4 42 V46 M44 42 V46" stroke="#EAF2FF" strokeOpacity="0.6" strokeWidth="1" />
    </svg>
  );
}

export function Logo({ className, compact = false, clair = false }: ProprietesLogo) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Monogramme taille={compact ? 32 : 38} />
      <div className="leading-none">
        <div className={cn("font-display font-semibold tracking-[0.06em] whitespace-nowrap uppercase [font-stretch:122%]", compact ? "text-[14px]" : "text-[16px]", clair ? "text-white" : "text-forest-900")}>
          Maison Corvel
        </div>
        <div className="mt-1 font-mono text-[9.5px] tracking-[0.12em] whitespace-nowrap text-gold-500 uppercase">Plans · Rennes · 1:100</div>
      </div>
    </div>
  );
}
