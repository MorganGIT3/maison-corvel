// Nuit : la maison au crépuscule, un clavier de verre, des losanges qui s'allument.
import { useEffect } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowRight, Delete, LoaderCircle } from "lucide-react";
import { AvatarInitiales } from "@/components/common/Avatar";
import { LONGUEUR_CODE, TOUCHES, usePorte } from "@/components/layout/porte";
import { urlPhoto } from "@/lib/photos";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import type { ProprietesPorte } from "../types";

const EXPO = [0.16, 1, 0.3, 1] as const;

function soiree() {
  const h = new Date().getHours();
  return h >= 18 || h < 5;
}

function salut() {
  return soiree() ? "Bonsoir." : "Bonjour.";
}

export function Porte({ mode }: ProprietesPorte) {
  const p = usePorte(mode);
  const secousse = useAnimationControls();
  useEffect(() => {
    if (p.refus) secousse.start({ x: [0, -10, 10, -7, 7, -3, 0], transition: { duration: 0.5 } });
  }, [p.refus, secousse]);
  const cases = LONGUEUR_CODE;

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#0B0A08] text-white">
      <motion.img
        src={urlPhoto("E14", 1600)}
        alt=""
        initial={{ scale: 1.2, opacity: 0 }}
        animate={{ scale: 1.04, opacity: 1 }}
        transition={{ duration: 3, ease: EXPO }}
        className="absolute inset-0 size-full object-cover"
        onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B0A08]/70 via-[#0B0A08]/55 to-[#0B0A08]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_10%,#0B0A08_85%)]" />
      <motion.div
        className="pointer-events-none absolute top-1/4 left-1/2 size-[640px] -translate-x-1/2 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(214,189,141,0.16), transparent 62%)" }}
        animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative flex min-h-dvh flex-col items-center px-6 pt-[max(1.75rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease: EXPO }}>
          <Logo clair />
        </motion.div>

        <div className="flex w-full flex-1 flex-col items-center justify-center py-8">
          <AnimatePresence mode="wait">
            {p.etape === "code" ? (
              <motion.div
                key="code"
                initial={{ opacity: 0, filter: "blur(12px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(12px)", scale: 1.04 }}
                transition={{ duration: 0.9, ease: EXPO }}
                className="flex w-full max-w-[330px] flex-col items-center"
              >
                <h1 className="font-display text-[54px] leading-none font-light italic">{salut()}</h1>
                <p className="mt-3 text-[11px] font-medium tracking-[0.42em] text-gold-300/90 uppercase">{mode === "agence" ? "Espace de l'agence" : "Accès privé"}</p>

                <motion.div animate={secousse} className="mt-10 flex h-6 items-center justify-center gap-5" aria-live="polite">
                  {Array.from({ length: cases }).map((_, i) => {
                    const plein = i < p.pin.length;
                    return (
                      <motion.span
                        key={i}
                        animate={{
                          scale: plein ? 1 : 0.8,
                          backgroundColor: plein ? "rgba(226,203,155,1)" : "rgba(226,203,155,0)",
                          boxShadow: plein ? "0 0 16px rgba(226,203,155,0.85)" : "0 0 0 rgba(0,0,0,0)",
                        }}
                        transition={{ duration: 0.45, ease: EXPO }}
                        className="size-2.5 rotate-45 border border-gold-300/70"
                      />
                    );
                  })}
                </motion.div>
                <div className="mt-4 h-5 text-[13px] tracking-[0.06em] text-[#F0A089]">{p.erreur}</div>

                <div className="mt-5 grid grid-cols-3 gap-x-5 gap-y-4">
                  {TOUCHES.map((t) =>
                    t === "effacer" ? (
                      <button key={t} onClick={() => p.toucher(t)} className="grid size-[72px] place-items-center rounded-full text-white/55 transition hover:text-white" aria-label="Effacer">
                        <Delete className="size-5" strokeWidth={1.2} />
                      </button>
                    ) : t === "valider" ? (
                      <motion.button
                        key={t}
                        whileTap={{ scale: 0.92 }}
                        onClick={() => p.toucher(t)}
                        disabled={!p.pret || p.chargement}
                        className={cn("grid size-[72px] place-items-center rounded-full transition-all duration-700", p.pret ? "nuit-bouton-or" : "border border-white/10 text-white/25")}
                        aria-label="Valider"
                      >
                        {p.chargement ? <LoaderCircle className="size-5 animate-spin" /> : <ArrowRight className="size-5" strokeWidth={1.4} />}
                      </motion.button>
                    ) : (
                      <motion.button
                        key={t}
                        whileTap={{ scale: 0.92, backgroundColor: "rgba(226,203,155,0.18)" }}
                        onClick={() => p.toucher(t)}
                        className="grid size-[72px] place-items-center rounded-full border border-white/[0.14] bg-white/[0.04] font-display text-[30px] font-light backdrop-blur-md transition hover:border-gold-300/50"
                      >
                        {t}
                      </motion.button>
                    ),
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="agents"
                initial={{ opacity: 0, filter: "blur(12px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: EXPO }}
                className="w-full max-w-[420px]"
              >
                <button onClick={p.retour} className="text-[10.5px] tracking-[0.3em] text-white/50 uppercase hover:text-white">
                  ← Code
                </button>
                <h1 className="mt-4 font-display text-[46px] leading-none font-light">
                  Qui entre <em className="nuit-dore">{soiree() ? "ce soir" : "aujourd'hui"}</em> ?
                </h1>
                <motion.div initial="i" animate="a" variants={{ a: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } } }} className="mt-8 space-y-2.5">
                  {p.agents.map((a) => (
                    <motion.button
                      key={a.id}
                      variants={{ i: { opacity: 0, x: -16, filter: "blur(6px)" }, a: { opacity: 1, x: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EXPO } } }}
                      onClick={() => p.choisir(a)}
                      disabled={p.agentEnCours !== null}
                      className="group flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3 pr-5 text-left backdrop-blur-md transition duration-500 hover:border-gold-300/40 hover:bg-white/[0.07] disabled:opacity-60"
                    >
                      <AvatarInitiales prenom={a.prenom} nom={a.nom} couleur={a.couleur} taille="lg" className="ring-1 ring-gold-300/40" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[24px] leading-tight font-light">
                          {a.prenom} {a.nom}
                        </span>
                        <span className="block text-[11px] tracking-[0.18em] text-white/45 uppercase">{a.role}</span>
                      </span>
                      {p.agentEnCours === a.id ? <LoaderCircle className="size-5 animate-spin text-gold-300" /> : <ArrowRight className="size-4 text-white/30 transition group-hover:translate-x-1 group-hover:text-gold-300" />}
                    </motion.button>
                  ))}
                </motion.div>
                {p.erreur && <p className="mt-4 text-[13px] text-[#F0A089]">{p.erreur}</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="text-center text-[10px] tracking-[0.34em] text-white/35 uppercase">Le bon bien, au bon moment</p>
      </div>
    </div>
  );
}
