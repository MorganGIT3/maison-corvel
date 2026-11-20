import { cn } from "@/lib/utils";

export function Monogramme({ className, taille = 40 }: { className?: string; taille?: number }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={taille}
      height={taille}
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="14" fill="#1F3A2E" />
      <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="13.25" fill="none" stroke="#C8A96A" strokeOpacity="0.28" strokeWidth="1.5" />
      <path d="M12.5 22 L24 12.6 L35.5 22" stroke="#C8A96A" strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.6 35.6 V27 a5.4 5.4 0 0 1 10.8 0 V35.6" stroke="#E7D3A6" strokeWidth="2.3" fill="none" strokeLinecap="round" />
      <circle cx="26.5" cy="31.4" r="1.3" fill="#C8A96A" />
    </svg>
  );
}

export function Logo({ className, compact = false, clair = false }: { className?: string; compact?: boolean; clair?: boolean }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Monogramme taille={compact ? 34 : 42} />
      <div className="leading-none">
        <div
          className={cn(
            "font-display font-medium tracking-[-0.02em]",
            compact ? "text-[19px]" : "text-[22px]",
            clair ? "text-cream" : "text-forest-900",
          )}
        >
          Maison Corvel
        </div>
        <div
          className={cn(
            "mt-1 font-sans text-[9.5px] font-semibold whitespace-nowrap uppercase tracking-[0.26em]",
            clair ? "text-gold-300" : "text-gold-700",
          )}
        >
          Immobilier · Rennes
        </div>
      </div>
    </div>
  );
}
