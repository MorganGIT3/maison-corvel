// Nuit : un sigle en capitales très espacées, un losange champagne.
import { cn } from "@/lib/utils";
import type { ProprietesLogo } from "../types";

export function Monogramme({ className, taille = 40 }: { className?: string; taille?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={taille} height={taille} className={cn("shrink-0", className)} aria-hidden="true">
      <defs>
        <linearGradient id="nuit-champagne" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1DFB6" />
          <stop offset="1" stopColor="#A9874F" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="47" height="47" rx="12" fill="#12100C" stroke="url(#nuit-champagne)" strokeOpacity="0.55" />
      <path d="M24 9.5 L33.5 24 L24 38.5 L14.5 24 Z" fill="none" stroke="url(#nuit-champagne)" strokeWidth="1.4" />
      <path d="M24 17 L28.6 24 L24 31 L19.4 24 Z" fill="url(#nuit-champagne)" />
    </svg>
  );
}

export function Logo({ className, compact = false, clair = false }: ProprietesLogo) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Monogramme taille={compact ? 30 : 36} />
      <div className="leading-none">
        <div className={cn("font-sans font-normal tracking-[0.52em] whitespace-nowrap uppercase", compact ? "text-[13px]" : "text-[14.5px]", clair ? "text-white" : "text-forest-900")}>
          Corvel
        </div>
        <div className="mt-1.5 text-[8.5px] font-medium tracking-[0.42em] whitespace-nowrap text-gold-500 uppercase">Maison · Rennes</div>
      </div>
    </div>
  );
}
