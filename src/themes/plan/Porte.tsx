// Plan : le plan de la maison se trace, le code se saisit dans le cartouche.
import { useEffect } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { TOUCHES, usePorte } from "@/components/layout/porte";
import { cn } from "@/lib/utils";
import { deuxChiffres } from "../commun";
import { Logo } from "./Logo";
import { PlanDessine } from "./PlanDessine";
import type { ProprietesPorte } from "../types";

const SEC = [0.2, 0, 0, 1] as const;

export function Porte({ mode }: ProprietesPorte) {
  const p = usePorte(mode);
  const secousse = useAnimationControls();
  useEffect(() => {
    if (p.refus) secousse.start({ x: [0, -12, 12, -8, 8, 0], transition: { duration: 0.35 } });
  }, [p.refus, secousse]);
  const cases = Math.max(4, p.pin.length);
  const date = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());

  return (
    <div className="relative min-h-dvh overflow-hidden text-forest-900">
      <div className="relative mx-auto flex min-h-dvh max-w-[1240px] flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] lg:grid lg:grid-cols-[1.25fr_1fr] lg:gap-10 lg:px-10">
        {/* le plan */}
        <div className="relative flex flex-col lg:justify-center">
          <div className="flex items-center justify-between font-mono text-[10.5px] tracking-[0.08em] text-forest-500 uppercase lg:absolute lg:inset-x-0 lg:top-8">
            <Logo compact />
            <span className="hidden sm:inline">Rez-de-chaussée · Éch. 1:100</span>
          </div>
          <PlanDessine valide={p.etape === "agents"} className="mx-auto mt-6 w-full max-w-[560px] lg:mt-0" />
        </div>

        {/* le cartouche */}
        <div className="flex flex-1 flex-col justify-center py-4 lg:py-10">
          <div className="c-carte border border-white/35 bg-[#0A2A5E]/95">
            <div className="grid grid-cols-2 border-b border-white/30 font-mono text-[10px] tracking-[0.08em] uppercase">
              <span className="border-r border-white/30 px-3 py-1.5 text-forest-500">
                Projet <span className="block text-forest-900">Maison Corvel</span>
              </span>
              <span className="px-3 py-1.5 text-forest-500">
                Date <span className="block text-forest-900">{date}</span>
              </span>
            </div>

            <AnimatePresence mode="wait">
              {p.etape === "code" ? (
                <motion.div key="code" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="p-4 sm:p-5">
                  <div className="flex items-baseline justify-between">
                    <h1 className="text-[22px] leading-none">Code d'accès</h1>
                    <span className="font-note text-[19px] text-gold-400 -rotate-2">{mode === "agence" ? "réservé à l'équipe" : "accès privé"}</span>
                  </div>

                  <motion.div animate={secousse} className="mt-4 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cases}, minmax(0, 1fr))` }} aria-live="polite">
                    {Array.from({ length: cases }).map((_, i) => (
                      <span key={i} className={cn("relative grid h-14 place-items-center border", i === p.pin.length ? "border-gold-400" : "border-white/40")}>
                        <span className="absolute top-0.5 left-1 font-mono text-[8.5px] text-forest-500">{deuxChiffres(i + 1)}</span>
                        {i < p.pin.length && <motion.span initial={{ scale: 0, rotate: 45 }} animate={{ scale: 1, rotate: 45 }} className="block size-3 bg-gold-400" />}
                      </span>
                    ))}
                  </motion.div>
                  <div className="mt-1.5 h-5 font-mono text-[11px] tracking-[0.06em] text-[#FF967A] uppercase">{p.erreur}</div>

                  <div className="mt-2 grid grid-cols-3 border-t border-l border-white/30">
                    {TOUCHES.map((t) => (
                      <motion.button
                        key={t}
                        whileTap={{ backgroundColor: "rgba(255,221,74,0.9)", color: "#061B40" }}
                        transition={{ duration: 0.06 }}
                        onClick={() => p.toucher(t)}
                        disabled={t === "valider" && (!p.pret || p.chargement)}
                        aria-label={t === "effacer" ? "Effacer" : t === "valider" ? "Valider" : undefined}
                        className={cn(
                          "plan-touche relative grid h-[60px] place-items-center border-r border-b border-white/30 sm:h-[66px]",
                          t === "valider" && (p.pret ? "bg-gold-400 text-[#061B40]" : "text-forest-500/50"),
                        )}
                      >
                        {t === "effacer" ? (
                          <span className="font-mono text-[10.5px] tracking-[0.1em] uppercase">Effacer</span>
                        ) : t === "valider" ? (
                          p.chargement ? (
                            <LoaderCircle className="size-5 animate-spin" />
                          ) : (
                            <span className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold tracking-[0.1em] uppercase">
                              Entrer <ArrowRight className="size-3.5" />
                            </span>
                          )
                        ) : (
                          <span className="font-display text-[26px] leading-none font-medium [font-stretch:120%]">{t}</span>
                        )}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div key="agents" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="p-4 sm:p-5">
                  <div className="flex items-baseline justify-between">
                    <h1 className="text-[22px] leading-none">Dessinateur</h1>
                    <motion.span initial={{ scale: 1.8, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: -8, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 16 }} className="border-2 border-gold-400 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-gold-400">
                      ACCÈS AUTORISÉ
                    </motion.span>
                  </div>
                  <div className="mt-4 border-t border-white/30">
                    {p.agents.map((a, i) => (
                      <motion.button
                        key={a.id}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 + i * 0.07, duration: 0.4, ease: SEC }}
                        onClick={() => p.choisir(a)}
                        disabled={p.agentEnCours !== null}
                        className="group flex w-full items-center gap-3 border-b border-white/30 py-3 text-left disabled:opacity-60"
                      >
                        <span className="font-mono text-[10.5px] text-forest-500">{deuxChiffres(i + 1)}</span>
                        <span className="grid size-9 place-items-center border border-white/40 font-mono text-[12px]">
                          {a.prenom[0]}
                          {a.nom[0]}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="relative inline-block text-[16px] font-medium">
                            <span className="absolute -inset-x-1 inset-y-0 origin-left scale-x-0 -skew-x-6 bg-gold-400 transition-transform duration-300 group-hover:scale-x-100" />
                            <span className="relative group-hover:text-[#061B40]">
                              {a.prenom} {a.nom}
                            </span>
                          </span>
                          <span className="block font-mono text-[10px] tracking-[0.06em] text-forest-500 uppercase">{a.role}</span>
                        </span>
                        {p.agentEnCours === a.id ? <LoaderCircle className="size-4 animate-spin text-gold-400" /> : <ArrowRight className="size-4 text-forest-500 group-hover:text-gold-400" />}
                      </motion.button>
                    ))}
                  </div>
                  <button onClick={p.retour} className="mt-3 font-mono text-[10.5px] tracking-[0.08em] text-forest-500 uppercase hover:text-forest-900">
                    ← Code
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <p className="mt-3 text-center font-note text-[20px] text-forest-600 lg:text-left">Le bon bien, au bon moment — Rennes</p>
        </div>
      </div>
    </div>
  );
}
