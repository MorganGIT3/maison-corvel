// Atelier : une photo d'intérieur, un clavier discret, rien qui crie.
import { useEffect } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { AvatarInitiales } from "@/components/common/Avatar";
import { LONGUEUR_CODE, TOUCHES, usePorte } from "@/components/layout/porte";
import { urlPhoto } from "@/lib/photos";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { DOUX } from "./Elements";
import type { ProprietesPorte } from "../types";

const PHOTO = "L16";

export function Porte({ mode }: ProprietesPorte) {
  const p = usePorte(mode);
  const secousse = useAnimationControls();
  useEffect(() => {
    if (p.refus) secousse.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.4 } });
  }, [p.refus, secousse]);
  const cases = LONGUEUR_CODE;

  return (
    <div className="min-h-dvh bg-cream lg:grid lg:grid-cols-[1.15fr_1fr]">
      {/* la photo */}
      <div className="relative h-[34vh] overflow-hidden lg:h-auto lg:p-4">
        <div className="relative size-full overflow-hidden lg:rounded-2xl">
          <motion.img
            src={urlPhoto(PHOTO, 1600)}
            alt=""
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.8, ease: DOUX }}
            className="absolute inset-0 size-full object-cover"
            onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-cream lg:hidden" />
          <div className="absolute inset-0 hidden bg-gradient-to-t from-black/45 via-transparent to-transparent lg:block" />
          <div className="absolute inset-x-0 bottom-0 hidden p-8 text-white lg:block">
            <p className="text-[30px] leading-[1.1] font-light tracking-[-0.035em]">Le bon bien, au bon moment.</p>
            <p className="mt-2 text-[13px] text-white/75">Vente, location et estimation à Rennes.</p>
          </div>
        </div>
      </div>

      <div className="relative -mt-10 flex flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:mt-0 lg:min-h-dvh lg:justify-center lg:px-16">
        <div className="mx-auto w-full max-w-[340px]">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
            <Logo />
          </motion.div>

          <AnimatePresence mode="wait">
            {p.etape === "code" ? (
              <motion.div key="code" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5, ease: DOUX }}>
                <h1 className="mt-9 text-[34px] leading-[1.05] font-normal tracking-[-0.035em] text-forest-900">{mode === "agence" ? "Bonjour." : "Accès privé."}</h1>
                <p className="mt-2 text-[15px] text-sand-600">Saisissez votre code d'accès.</p>

                <motion.div animate={secousse} className="mt-8 flex gap-3" aria-live="polite">
                  {Array.from({ length: cases }).map((_, i) => (
                    <span key={i} className={cn("relative grid h-12 flex-1 place-items-center border-b transition-colors duration-300", i === p.pin.length ? "border-gold-500" : i < p.pin.length ? "border-forest-900" : "border-sand-300")}>
                      <AnimatePresence>
                        {i < p.pin.length && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ duration: 0.25, ease: DOUX }} className="block size-2 rounded-full bg-forest-900" />}
                      </AnimatePresence>
                    </span>
                  ))}
                </motion.div>
                <div className="mt-2 h-5 text-[13px] text-clay-600">{p.erreur}</div>

                <div className="mt-4 grid grid-cols-3 gap-1.5">
                  {TOUCHES.map((t) =>
                    t === "valider" ? (
                      <button
                        key={t}
                        onClick={() => p.toucher(t)}
                        disabled={!p.pret || p.chargement}
                        className={cn("flex h-14 items-center justify-center gap-1.5 rounded-full text-[14px] font-medium transition-colors duration-300", p.pret ? "bg-forest-900 text-white hover:bg-gold-600" : "text-sand-400")}
                        aria-label="Valider"
                      >
                        {p.chargement ? <LoaderCircle className="size-4 animate-spin" /> : <>Entrer <ArrowRight className="size-4" strokeWidth={1.8} /></>}
                      </button>
                    ) : t === "effacer" ? (
                      <button key={t} onClick={() => p.toucher(t)} className="h-14 rounded-full text-[13.5px] text-sand-500 transition-colors hover:text-forest-900" aria-label="Effacer">
                        Effacer
                      </button>
                    ) : (
                      <motion.button
                        key={t}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => p.toucher(t)}
                        className="h-14 rounded-full text-[26px] font-light tracking-[-0.03em] text-forest-900 transition-colors duration-200 hover:bg-sand-100 active:bg-sand-200"
                      >
                        {t}
                      </motion.button>
                    ),
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div key="agents" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: DOUX }}>
                <h1 className="mt-9 text-[34px] leading-[1.05] font-normal tracking-[-0.035em] text-forest-900">Qui êtes-vous ?</h1>
                <p className="mt-2 text-[15px] text-sand-600">Chaque validation est enregistrée à votre nom.</p>
                <motion.ul initial="i" animate="a" variants={{ a: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }} className="mt-7 border-t border-sand-200">
                  {p.agents.map((a) => (
                    <motion.li key={a.id} variants={{ i: { opacity: 0, y: 8 }, a: { opacity: 1, y: 0, transition: { duration: 0.5, ease: DOUX } } }}>
                      <button onClick={() => p.choisir(a)} disabled={p.agentEnCours !== null} className="group flex w-full items-center gap-3.5 border-b border-sand-200 py-3.5 text-left disabled:opacity-60">
                        <AvatarInitiales prenom={a.prenom} nom={a.nom} couleur={a.couleur} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[16px] tracking-[-0.02em] text-forest-900">
                            {a.prenom} {a.nom}
                          </span>
                          <span className="block text-[13px] text-sand-500">{a.role}</span>
                        </span>
                        {p.agentEnCours === a.id ? (
                          <LoaderCircle className="size-4 animate-spin text-sand-500" />
                        ) : (
                          <ArrowRight className="size-4 text-sand-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-forest-900" strokeWidth={1.6} />
                        )}
                      </button>
                    </motion.li>
                  ))}
                </motion.ul>
                <button onClick={p.retour} className="mt-4 text-[13px] text-sand-500 hover:text-forest-900">
                  ← Code d'accès
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
