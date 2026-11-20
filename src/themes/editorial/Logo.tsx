// Éditorial : le titre du journal.
import { cn } from "@/lib/utils";
import type { ProprietesLogo } from "../types";

export function Monogramme({ className, taille = 40 }: { className?: string; taille?: number }) {
  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center bg-forest-900 font-display text-cream italic", className)}
      style={{ width: taille, height: taille, fontSize: taille * 0.82, lineHeight: 1 }}
      aria-hidden="true"
    >
      <span style={{ transform: "translateY(4%)" }}>C</span>
      <span className="absolute rounded-full bg-gold-500" style={{ width: taille * 0.11, height: taille * 0.11, right: taille * 0.16, bottom: taille * 0.2 }} />
    </span>
  );
}

export function Logo({ className, compact = false, clair = false }: ProprietesLogo) {
  return (
    <div className={cn("leading-none", className)}>
      <div className={cn("font-display whitespace-nowrap", compact ? "text-[24px]" : "text-[30px]", clair ? "text-cream" : "text-forest-900")}>
        Maison <em>Corvel</em>
      </div>
      <div className={cn("mt-1 text-[9.5px] font-semibold tracking-[0.32em] whitespace-nowrap uppercase", clair ? "text-cream/70" : "text-sand-600")}>
        Immobilier <span className="text-gold-500">·</span> Rennes
      </div>
    </div>
  );
}
