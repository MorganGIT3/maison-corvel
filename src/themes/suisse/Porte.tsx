// Suisse : une affiche typographique et un clavier en grille, chiffres calés en haut à gauche.
import { useEffect } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { LONGUEUR_CODE, TOUCHES, usePorte } from "@/components/layout/porte";
import { cn } from "@/lib/utils";
import { deuxChiffres } from "../commun";
import { Logo } from "./Logo";
import type { ProprietesPorte } from "../types";

const SEC = [0.2, 0, 0, 1] as const;

export function Porte({ mode }: ProprietesPorte) {
  const p = usePorte(mode);
  const secousse = useAnimationControls();
  useEffect(() => {
    if (p.refus) secousse.start({ x: [0, -16, 16, -10, 10, 0], transition: { duration: 0.32 } });
  }, [p.refus, secousse]);
  const cases = LONGUEUR_CODE;

  return (
    <div className="min-h-dvh bg-white text-forest-900 lg:grid lg:grid-cols-[1.15fr_1fr]">
      {/* Affiche (ordinateur) */}
      <div className="relative hidden flex-col justify-between border-r border-forest-900 p-10 lg:flex">
        <div className="flex items-start justify-between font-mono text-[11px] uppercase">
          <span>Maison Corvel Immobilier</span>
          <span>Rennes · 48,11° N 1,68° O</span>
        </div>
        <div>
          {["Le bon", "bien,", "au bon", "moment."].map((m, i) => (
            <div key={m} className="overflow-hidden">
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 + i * 0.07, ease: SEC }}
                className={cn("font-display text-[118px] leading-[0.86] font-extrabold tracking-[-0.07em] xl:text-[150px]", i >= 2 && "text-gold-500")}
              >
                {m}
              </motion.div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 border-t border-forest-900 pt-3 font-mono text-[11px] uppercase">
          <span>01 Vente</span>
          <span>02 Location</span>
          <span>03 Estimation</span>
        </div>
      </div>

      <div className="flex min-h-dvh flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-10">
        <div className="flex items-start justify-between border-b-2 border-forest-900 pb-3">
          <Logo />
          <span className="font-mono text-[11px] text-sand-600 uppercase">{mode === "agence" ? "Équipe" : "Privé"}</span>
        </div>

        <div className="flex flex-1 flex-col justify-center py-6">
          <AnimatePresence mode="wait">
            {p.etape === "code" ? (
              <motion.div key="code" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3, ease: SEC }} className="mx-auto w-full max-w-[420px]">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase">
                  <span className="inline-block size-2.5 bg-gold-500" /> Code d'accès
                </div>
                <h1 className="mt-3 font-display text-[52px] leading-[0.88] font-extrabold tracking-[-0.06em]">
                  Entrez
                  <br />
                  votre code.
                </h1>

                <motion.div animate={secousse} className="mt-7 grid gap-2" style={{ gridTemplateColumns: `repeat(${cases}, minmax(0, 1fr))` }} aria-live="polite">
                  {Array.from({ length: cases }).map((_, i) => {
                    const plein = i < p.pin.length;
                    const courant = i === p.pin.length;
                    return (
                      <span key={i} className={cn("relative flex h-16 items-end border-2 p-2 transition-colors duration-150", courant ? "border-gold-500" : "border-forest-900", plein && "bg-forest-900")}>
                        <span className="absolute top-1.5 left-2 font-mono text-[9.5px] text-sand-500">{deuxChiffres(i + 1)}</span>
                        {plein && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.15 }} className="block size-3 bg-white" />}
                      </span>
                    );
                  })}
                </motion.div>
                <div className="mt-2 h-5 font-mono text-[11px] text-gold-500 uppercase">{p.erreur && `■ ${p.erreur}`}</div>

                <div className="mt-3 grid grid-cols-3 border-t border-l border-forest-900">
                  {TOUCHES.map((t, i) => (
                    <motion.button
                      key={t}
                      whileTap={{ backgroundColor: "var(--gold-500)", color: "#ffffff" }}
                      transition={{ duration: 0.06 }}
                      onClick={() => p.toucher(t)}
                      disabled={t === "valider" && (!p.pret || p.chargement)}
                      aria-label={t === "effacer" ? "Effacer" : t === "valider" ? "Valider" : undefined}
                      className={cn(
                        "relative flex h-[70px] flex-col justify-between border-r border-b border-forest-900 p-2.5 text-left sm:h-[78px]",
                        t === "valider" && (p.pret ? "bg-forest-900 text-white" : "text-sand-300"),
                      )}
                    >
                      <span className="font-mono text-[9.5px] text-sand-500">{deuxChiffres(i + 1)}</span>
                      {t === "effacer" ? (
                        <span className="text-[13px] font-bold tracking-[-0.02em]">Effacer</span>
                      ) : t === "valider" ? (
                        p.chargement ? (
                          <LoaderCircle className="size-5 animate-spin" />
                        ) : (
                          <span className="flex items-center justify-between text-[13px] font-bold">
                            Entrer <ArrowRight className="size-4" />
                          </span>
                        )
                      ) : (
                        <span className="font-display text-[32px] leading-[0.8] font-extrabold tracking-[-0.05em]">{t}</span>
                      )}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div key="agents" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: SEC }} className="mx-auto w-full max-w-[460px]">
                <button onClick={p.retour} className="font-mono text-[11px] uppercase hover:text-gold-500">
                  ← Code
                </button>
                <h1 className="mt-3 font-display text-[52px] leading-[0.88] font-extrabold tracking-[-0.06em]">Qui êtes-vous ?</h1>
                <motion.div initial="i" animate="a" variants={{ a: { transition: { staggerChildren: 0.05 } } }} className="mt-6 border-t-2 border-forest-900">
                  {p.agents.map((a, i) => (
                    <motion.button
                      key={a.id}
                      variants={{ i: { opacity: 0, x: -20 }, a: { opacity: 1, x: 0, transition: { duration: 0.28, ease: SEC } } }}
                      onClick={() => p.choisir(a)}
                      disabled={p.agentEnCours !== null}
                      className="group flex w-full items-center gap-4 border-b border-forest-900 px-1 py-3.5 text-left transition-colors duration-150 hover:bg-forest-900 hover:text-white disabled:opacity-60"
                    >
                      <span className="w-7 font-mono text-[11px] text-sand-500 group-hover:text-white/60">{deuxChiffres(i + 1)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[26px] leading-none font-extrabold tracking-[-0.05em]">
                          {a.prenom} {a.nom}
                        </span>
                        <span className="mt-1 block font-mono text-[10.5px] text-sand-500 uppercase group-hover:text-white/60">{a.role}</span>
                      </span>
                      {p.agentEnCours === a.id ? <LoaderCircle className="size-5 animate-spin" /> : <ArrowRight className="size-5 opacity-0 transition group-hover:opacity-100" />}
                    </motion.button>
                  ))}
                </motion.div>
                {p.erreur && <p className="mt-3 font-mono text-[11px] text-gold-500 uppercase">■ {p.erreur}</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex justify-between border-t border-forest-900 pt-2 font-mono text-[10.5px] text-sand-600 uppercase">
          <span>Corvel® 2026</span>
          <span>Le bon bien, au bon moment</span>
        </div>
      </div>
    </div>
  );
}
