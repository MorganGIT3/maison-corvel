// Doux : « Toc toc ! » La porte dessinée s'ouvre quand le code est bon.
import { useEffect } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowRight, Delete, LoaderCircle } from "lucide-react";
import { AvatarInitiales } from "@/components/common/Avatar";
import { LONGUEUR_CODE, TOUCHES, usePorte } from "@/components/layout/porte";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { MaisonDessinee } from "./Hero";
import { PASTELS } from "./couleurs";
import type { ProprietesPorte } from "../types";

const RESSORT = { type: "spring", stiffness: 300, damping: 20 } as const;

/** La porte : un battant qui pivote, la lumière derrière. */
function Porte3D({ ouverte, taille = 120 }: { ouverte: boolean; taille?: number }) {
  return (
    <div className="relative" style={{ width: taille, height: taille * 1.32, perspective: 600 }}>
      <div className="absolute inset-0 rounded-t-[60px] rounded-b-xl bg-[#2B1E16] p-1.5">
        <div className="relative size-full overflow-hidden rounded-t-[54px] rounded-b-lg bg-[#FFE9A8]">
          <motion.div
            className="absolute inset-0"
            style={{ background: "radial-gradient(circle at 50% 70%, #FFF7D6, #FFD66B 60%, #FFC94D)" }}
            animate={{ opacity: ouverte ? 1 : 0.3 }}
            transition={{ duration: 0.8 }}
          />
        </div>
      </div>
      <motion.div
        className="absolute inset-1.5 origin-left rounded-t-[54px] rounded-b-lg bg-[#F2703A] shadow-[inset_-6px_0_0_rgba(0,0,0,0.12)]"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: ouverte ? -78 : 0 }}
        transition={{ type: "spring", stiffness: 70, damping: 12 }}
      >
        <span className="absolute inset-x-[18%] top-[16%] h-[30%] rounded-t-[40px] rounded-b-md border-[3px] border-[#2B1E16]/20" />
        <span className="absolute inset-x-[18%] top-[54%] h-[30%] rounded-md border-[3px] border-[#2B1E16]/20" />
        <span className="absolute top-[52%] right-[12%] size-[9%] rounded-full bg-[#FFD66B] shadow-[0_2px_0_rgba(0,0,0,0.25)]" />
      </motion.div>
    </div>
  );
}

export function Porte({ mode }: ProprietesPorte) {
  const p = usePorte(mode);
  const secousse = useAnimationControls();
  useEffect(() => {
    if (p.refus) secousse.start({ rotate: [0, -4, 4, -3, 3, 0], transition: { duration: 0.45 } });
  }, [p.refus, secousse]);
  const cases = LONGUEUR_CODE;
  const ouverte = p.etape === "agents";

  return (
    <div className="relative min-h-dvh overflow-hidden lg:grid lg:grid-cols-[1.1fr_1fr]">
      {/* Illustration (ordinateur) */}
      <div className="relative hidden p-5 lg:block">
        <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[40px] bg-[#FFF0BF] p-12">
          <Logo />
          <div className="relative z-10 max-w-[60%]">
            <h2 className="max-w-md font-display text-[64px] leading-[0.92] font-extrabold tracking-[-0.05em] text-forest-900">
              Le bon bien, <span className="text-[#C8501F]">au bon moment.</span>
            </h2>
            <p className="mt-4 max-w-sm text-[17px] font-semibold text-forest-900/70">Vente, location et estimation à Rennes. Une agence qui vous connaît.</p>
          </div>
          <MaisonDessinee className="absolute top-[22%] right-10 w-[44%] max-w-[380px]" />
          <motion.span className="absolute top-14 right-[52%] size-14 rounded-full bg-[#FFE3D3]" animate={{ y: [0, -12, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} />
          <motion.span className="absolute right-16 bottom-24 size-9 rounded-full bg-[#E3EDD8]" animate={{ y: [0, 10, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }} />
        </div>
      </div>

      <div className="relative flex min-h-dvh flex-col items-center px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="w-full lg:hidden">
          <Logo compact />
        </div>
        <div className="flex w-full max-w-[360px] flex-1 flex-col items-center justify-center py-4">
          <motion.div animate={secousse} className="origin-bottom">
            <Porte3D ouverte={ouverte} taille={ouverte ? 92 : 112} />
          </motion.div>

          <AnimatePresence mode="wait">
            {p.etape === "code" ? (
              <motion.div key="code" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={RESSORT} className="flex w-full flex-col items-center">
                <h1 className="mt-5 font-display text-[46px] leading-none font-extrabold tracking-[-0.05em] text-forest-900">Toc toc !</h1>
                <p className="mt-2 text-center text-[15.5px] font-semibold text-sand-600">{mode === "agence" ? "Votre code pour ouvrir l'agence." : "Votre code pour entrer."}</p>

                <div className="mt-6 flex gap-3" aria-live="polite">
                  {Array.from({ length: cases }).map((_, i) => (
                    <motion.span
                      key={i}
                      animate={{ scale: i < p.pin.length ? [1, 1.35, 1] : 1, backgroundColor: i < p.pin.length ? "#F2703A" : "#FFFFFF" }}
                      transition={{ duration: 0.3 }}
                      className="size-4 rounded-full shadow-[inset_0_-2px_0_rgba(0,0,0,0.08)] ring-2 ring-[#E8DCCD]"
                    />
                  ))}
                </div>
                <div className="mt-2 h-5 text-[14px] font-bold text-[#C2324B]">{p.erreur && `${p.erreur} Réessayez !`}</div>

                <div className="mt-3 grid w-full grid-cols-3 gap-2.5">
                  {TOUCHES.map((t) =>
                    t === "effacer" ? (
                      <motion.button key={t} whileTap={{ scale: 0.9 }} onClick={() => p.toucher(t)} className="grid h-[62px] place-items-center rounded-[22px] text-sand-500" aria-label="Effacer">
                        <Delete className="size-6" strokeWidth={2.2} />
                      </motion.button>
                    ) : t === "valider" ? (
                      <motion.button
                        key={t}
                        whileTap={{ scale: 0.9, y: 3 }}
                        onClick={() => p.toucher(t)}
                        disabled={!p.pret || p.chargement}
                        className={cn("doux-touche grid h-[62px] place-items-center rounded-[22px] transition-colors", p.pret ? "bg-[#2B1E16] text-white" : "bg-[#EFE6DA] text-sand-400")}
                        aria-label="Valider"
                      >
                        {p.chargement ? <LoaderCircle className="size-6 animate-spin" /> : <ArrowRight className="size-6" strokeWidth={2.6} />}
                      </motion.button>
                    ) : (
                      <motion.button
                        key={t}
                        whileTap={{ scale: 0.9, y: 3 }}
                        onClick={() => p.toucher(t)}
                        className="doux-touche grid h-[62px] place-items-center rounded-[22px] bg-white font-display text-[28px] font-extrabold text-forest-900"
                      >
                        {t}
                      </motion.button>
                    ),
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div key="agents" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ ...RESSORT, delay: 0.35 }} className="w-full">
                <h1 className="mt-5 text-center font-display text-[42px] leading-none font-extrabold tracking-[-0.05em] text-forest-900">Entrez donc !</h1>
                <p className="mt-2 text-center text-[15.5px] font-semibold text-sand-600">Qui est là ?</p>
                <motion.div initial="i" animate="a" variants={{ a: { transition: { staggerChildren: 0.07, delayChildren: 0.45 } } }} className="mt-6 grid grid-cols-2 gap-2.5">
                  {p.agents.map((a, i) => (
                    <motion.button
                      key={a.id}
                      variants={{ i: { opacity: 0, scale: 0.6, rotate: i % 2 ? 6 : -6 }, a: { opacity: 1, scale: 1, rotate: 0, transition: { type: "spring", stiffness: 380, damping: 18 } } }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => p.choisir(a)}
                      disabled={p.agentEnCours !== null}
                      className="relative flex flex-col items-center rounded-[28px] px-2 pt-5 pb-4 text-center disabled:opacity-70"
                      style={{ background: PASTELS[i % PASTELS.length] }}
                    >
                      <AvatarInitiales prenom={a.prenom} nom={a.nom} couleur={a.couleur} taille="lg" />
                      <span className="mt-2.5 font-display text-[19px] leading-tight font-extrabold tracking-[-0.03em] text-forest-900">{a.prenom}</span>
                      <span className="mt-0.5 text-[11.5px] leading-tight font-semibold text-forest-900/55">{a.role}</span>
                      {p.agentEnCours === a.id && (
                        <span className="absolute inset-0 grid place-items-center rounded-[28px] bg-white/60">
                          <LoaderCircle className="size-6 animate-spin text-forest-900" />
                        </span>
                      )}
                    </motion.button>
                  ))}
                </motion.div>
                <button onClick={p.retour} className="mx-auto mt-5 block text-[14px] font-bold text-sand-500">
                  ← Retour au code
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
