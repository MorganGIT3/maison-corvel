// Éditorial : la couverture du numéro, puis un pavé numérique composé comme une grille de journal.
import { useEffect } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { AvatarInitiales } from "@/components/common/Avatar";
import { LONGUEUR_CODE, TOUCHES, usePorte } from "@/components/layout/porte";
import { urlPhoto } from "@/lib/photos";
import { cn } from "@/lib/utils";
import { deuxChiffres, numeroSemaine, useAccueil } from "../commun";
import { TitreRevele } from "./Elements";
import type { ProprietesPorte } from "../types";

const EXPO = [0.16, 1, 0.3, 1] as const;

function moment() {
  const h = new Date().getHours();
  return h < 12 ? "ce matin" : h < 18 ? "cet après-midi" : "ce soir";
}

export function Porte({ mode }: ProprietesPorte) {
  const p = usePorte(mode);
  const { c } = useAccueil();
  const secousse = useAnimationControls();
  useEffect(() => {
    if (p.refus) secousse.start({ x: [0, -14, 12, -8, 6, -3, 0], transition: { duration: 0.45 } });
  }, [p.refus, secousse]);
  const cases = LONGUEUR_CODE;
  const mois = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date());

  return (
    <div className="min-h-dvh bg-cream text-forest-900 lg:grid lg:grid-cols-[1.1fr_1fr]">
      {/* Couverture (ordinateur) */}
      <div className="relative hidden overflow-hidden bg-forest-900 lg:block">
        <motion.img
          src={urlPhoto("E33", 1600)}
          alt=""
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.2, ease: EXPO }}
          className="absolute inset-0 size-full object-cover"
          style={{ filter: "grayscale(0.35) contrast(1.05)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/5 to-black/60" />
        <div className="absolute inset-x-0 top-0 px-10 pt-9 text-[#F3EFE7]">
          <div className="flex items-center justify-between border-b border-[#F3EFE7]/60 pb-2 text-[11px] font-semibold tracking-[0.24em] uppercase">
            <span>N° {numeroSemaine()}</span>
            <span>{mois}</span>
            <span>Édition réservée</span>
          </div>
          <div className="mt-3 font-display text-[118px] leading-[0.84] tracking-[-0.03em] xl:text-[140px]">
            <TitreRevele texte="Maison" />
            <br />
            <em>
              <TitreRevele texte="Corvel" delai={0.12} />
            </em>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 px-10 pb-10 text-[#F3EFE7]">
          <div className="max-w-md border-t border-[#F3EFE7]/60 pt-4">
            <div className="text-[11px] font-semibold tracking-[0.24em] text-[#F3EFE7]/80 uppercase">Dans ce numéro</div>
            <p className="mt-2 font-display text-[34px] leading-[1.05] italic">« Le bon bien, au bon moment. »</p>
            <p className="mt-3 text-[14px] leading-relaxed text-[#F3EFE7]/80">
              {c.biens_trouves} biens trouvés pour nos acheteurs, {c.messages_a_valider} lettres à relire avant envoi, et l'estimation en deux minutes.
            </p>
          </div>
        </div>
      </div>

      {/* Code d'accès */}
      <div className="relative flex min-h-dvh flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-10 lg:px-14">
        <div className="border-y-[3px] border-double border-forest-900 py-2 text-center lg:hidden">
          <div className="font-display text-[46px] leading-[0.95]">
            Maison <em>Corvel</em>
          </div>
        </div>
        <div className="mt-2 flex justify-between text-[10.5px] font-semibold tracking-[0.2em] text-sand-600 uppercase lg:mt-0">
          <span>N° {numeroSemaine()}</span>
          <span>{mode === "agence" ? "Espace de l'équipe" : "Accès réservé"}</span>
        </div>

        <div className="flex flex-1 flex-col justify-center py-6">
          <AnimatePresence mode="wait">
            {p.etape === "code" ? (
              <motion.div key="code" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.4 }} className="mx-auto w-full max-w-[420px]">
                <h1 className="font-display text-[44px] leading-[0.98] sm:text-[54px]">
                  <TitreRevele texte="Votre code," />
                  <br />
                  <em className="text-sand-600">
                    <TitreRevele texte="s'il vous plaît." delai={0.1} />
                  </em>
                </h1>

                <motion.div animate={secousse} className="mt-8 flex items-end gap-3" aria-live="polite">
                  {Array.from({ length: cases }).map((_, i) => (
                    <span key={i} className="relative flex h-14 w-11 items-end justify-center border-b-2 border-forest-900 pb-1">
                      <AnimatePresence>
                        {i < p.pin.length && (
                          <motion.span
                            initial={{ y: -18, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.35, ease: EXPO }}
                            className="font-display text-[44px] leading-none"
                          >
                            •
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  ))}
                </motion.div>
                <div className="mt-3 h-6 font-display text-[18px] italic">{p.erreur && <span className="text-gold-600">{p.erreur}</span>}</div>

                <div className="mt-4 grid grid-cols-3 border-t border-l border-forest-900">
                  {TOUCHES.map((t) => (
                    <motion.button
                      key={t}
                      whileTap={{ backgroundColor: "var(--forest-900)", color: "var(--cream)" }}
                      transition={{ duration: 0.08 }}
                      onClick={() => p.toucher(t)}
                      disabled={t === "valider" && (!p.pret || p.chargement)}
                      aria-label={t === "effacer" ? "Effacer" : t === "valider" ? "Valider" : undefined}
                      className={cn(
                        "flex h-[68px] items-center justify-center border-r border-b border-forest-900 transition-colors sm:h-[76px]",
                        t === "valider" && p.pret ? "bg-forest-900 text-cream" : "",
                        t === "valider" && !p.pret && "text-sand-400",
                      )}
                    >
                      {t === "effacer" ? (
                        <span className="text-[11px] font-semibold tracking-[0.2em] uppercase">Effacer</span>
                      ) : t === "valider" ? (
                        p.chargement ? (
                          <LoaderCircle className="size-5 animate-spin" />
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.2em] uppercase">
                            Entrer <ArrowRight className="size-3.5" />
                          </span>
                        )
                      ) : (
                        <span className="font-display text-[36px] leading-none">{t}</span>
                      )}
                    </motion.button>
                  ))}
                </div>
                <p className="mt-6 font-display text-[16px] text-sand-600 italic">« Le bon bien, au bon moment. » — Rennes, depuis le Thabor.</p>
              </motion.div>
            ) : (
              <motion.div key="agents" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto w-full max-w-[460px]">
                <button onClick={p.retour} className="text-[11px] font-semibold tracking-[0.2em] text-sand-600 uppercase hover:text-forest-900">
                  ← Code d'accès
                </button>
                <h1 className="mt-4 font-display text-[44px] leading-[0.98] sm:text-[54px]">
                  <TitreRevele texte="Qui signe" />
                  <br />
                  <em className="text-sand-600">
                    <TitreRevele texte={`${moment()} ?`} delai={0.1} />
                  </em>
                </h1>
                <p className="mt-3 text-[15px] text-sand-700">Chaque message validé porte votre nom dans l'historique.</p>
                <motion.ul initial="i" animate="a" variants={{ a: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } } }} className="mt-7 border-t border-forest-900">
                  {p.agents.map((a, i) => (
                    <motion.li key={a.id} variants={{ i: { opacity: 0, y: 20 }, a: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EXPO } } }}>
                      <button
                        onClick={() => p.choisir(a)}
                        disabled={p.agentEnCours !== null}
                        className="group flex w-full items-center gap-4 border-b border-sand-300 py-4 text-left disabled:opacity-60"
                      >
                        <span className="w-7 font-display text-[15px] text-gold-600 italic">{deuxChiffres(i + 1)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-[30px] leading-none transition-all group-hover:italic">
                            {a.prenom} {a.nom}
                          </span>
                          <span className="mt-1 block text-[13px] text-sand-600">{a.role}</span>
                        </span>
                        {p.agentEnCours === a.id ? <LoaderCircle className="size-5 animate-spin" /> : <AvatarInitiales prenom={a.prenom} nom={a.nom} couleur={a.couleur} taille="md" />}
                      </button>
                    </motion.li>
                  ))}
                </motion.ul>
                {p.erreur && <p className="mt-4 font-display text-[18px] text-gold-600 italic">{p.erreur}</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex justify-between border-t border-forest-900 pt-2 text-[10.5px] font-semibold tracking-[0.2em] text-sand-600 uppercase">
          <span>Maison Corvel Immobilier</span>
          <span>Rennes</span>
        </div>
      </div>
    </div>
  );
}
