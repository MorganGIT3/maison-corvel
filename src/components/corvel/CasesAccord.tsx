// Demande d'accord de contact : une case par canal, vide par défaut, cochée par la personne elle-même.
import { motion } from "framer-motion";
import { Check, Mail, MessageSquare, Phone } from "lucide-react";
import type { Agence, Canal } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICONES: Record<Canal, typeof Mail> = { telephone: Phone, sms: MessageSquare, email: Mail };

export function CasesAccord({ agence, valeur, surChange, className }: { agence: Agence; valeur: Canal[]; surChange: (v: Canal[]) => void; className?: string }) {
  const t = agence.textes_accord;
  const basculer = (c: Canal) => surChange(valeur.includes(c) ? valeur.filter((x) => x !== c) : [...valeur, c]);
  return (
    <div className={cn("c-carte rounded-3xl border border-sand-200 bg-white p-4 sm:p-5", className)}>
      <p className="text-[13.5px] leading-relaxed text-sand-700">{t.intro}</p>
      <div className="mt-3.5 space-y-2">
        {(["telephone", "sms", "email"] as Canal[]).map((c) => {
          const coche = valeur.includes(c);
          const Icone = ICONES[c];
          return (
            <button
              key={c}
              type="button"
              role="checkbox"
              aria-checked={coche}
              onClick={() => basculer(c)}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition",
                coche ? "border-forest-700 bg-forest-50" : "border-sand-200 bg-cream/50 hover:border-sand-300",
              )}
            >
              <span className={cn("grid size-6 shrink-0 place-items-center rounded-lg border-2 transition", coche ? "border-forest-800 bg-forest-800" : "border-sand-300 bg-white")}>
                {coche && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <Check className="size-4 text-cream" strokeWidth={3} />
                  </motion.span>
                )}
              </span>
              <Icone className="size-4 shrink-0 text-forest-700" />
              <span className="text-[14px] text-forest-900">{t.canaux[c]}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-3.5 text-[12px] leading-relaxed text-sand-500">
        {t.choix} {t.duree} {t.retrait} {t.preuve}
      </p>
    </div>
  );
}
