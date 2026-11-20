import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowRight, Delete, LoaderCircle, ChevronLeft } from "lucide-react";
import { Logo, Monogramme } from "@/components/brand/Logo";
import { AvatarInitiales } from "@/components/common/Avatar";
import { useSession } from "@/lib/session";
import type { Agent } from "@/lib/types";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { urlPhoto } from "@/lib/photos";

const TOUCHES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "effacer", "0", "valider"] as const;

export default function Connexion() {
  const { verifierPin, ouvrir } = useSession();
  const [pin, setPin] = useState("");
  const [etape, setEtape] = useState<"pin" | "agents">("pin");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [chargement, setChargement] = useState(false);
  const [agentEnCours, setAgentEnCours] = useState<string | null>(null);
  const [erreur, setErreur] = useState<Error | null>(null);
  const secousse = useAnimationControls();

  const valider = useCallback(async () => {
    if (pin.length < 4 || chargement) return;
    setChargement(true);
    setErreur(null);
    try {
      const liste = await verifierPin(pin);
      setAgents(liste);
      setEtape("agents");
    } catch (e) {
      setErreur(e as Error);
      setPin("");
      secousse.start({ x: [0, -12, 12, -9, 9, -4, 4, 0], transition: { duration: 0.42 } });
    } finally {
      setChargement(false);
    }
  }, [pin, chargement, verifierPin, secousse]);

  const toucher = useCallback(
    (t: (typeof TOUCHES)[number]) => {
      if (t === "effacer") return setPin((p) => p.slice(0, -1));
      if (t === "valider") return void valider();
      setErreur(null);
      setPin((p) => (p.length >= 8 ? p : p + t));
    },
    [valider],
  );

  useEffect(() => {
    if (etape !== "pin") return;
    const clavier = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) toucher(e.key as (typeof TOUCHES)[number]);
      else if (e.key === "Backspace") toucher("effacer");
      else if (e.key === "Enter") toucher("valider");
    };
    window.addEventListener("keydown", clavier);
    return () => window.removeEventListener("keydown", clavier);
  }, [etape, toucher]);

  const choisir = async (a: Agent) => {
    setAgentEnCours(a.id);
    setErreur(null);
    try {
      await ouvrir(a);
    } catch (e) {
      setErreur(e as Error);
      setAgentEnCours(null);
    }
  };

  const nbPoints = Math.max(6, pin.length);

  return (
    <div className="relative min-h-dvh overflow-hidden bg-cream lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Visuel (ordinateur) */}
      <div className="relative hidden p-4 lg:block">
        <div className="relative h-full overflow-hidden rounded-[2rem] bg-forest-900">
          <motion.img
            src={urlPhoto("E33", 1400)}
            alt=""
            initial={{ scale: 1.08, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.4, ease: EASE }}
            className="absolute inset-0 size-full object-cover"
            onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/30 to-forest-950/10" />
          <div className="absolute inset-x-0 top-0 p-10">
            <Logo clair />
          </div>
          <div className="absolute inset-x-0 bottom-0 p-10 xl:p-14">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6, ease: EASE }}
              className="max-w-lg font-display text-5xl leading-[1.05] font-light text-cream xl:text-6xl"
            >
              Le bon bien,
              <br />
              <em className="font-normal text-gold-300">au bon moment.</em>
            </motion.p>
            <p className="mt-5 max-w-md text-[15px] text-cream/75">
              Vente et location à Rennes depuis le Thabor jusqu'aux bords de Vilaine. Espace réservé à l'équipe.
            </p>
          </div>
        </div>
      </div>

      {/* Code PIN */}
      <div className="relative flex min-h-dvh flex-col items-center justify-center px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="pointer-events-none absolute -top-40 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-gold-200/40 blur-3xl lg:hidden" />
        <AnimatePresence mode="wait">
          {etape === "pin" ? (
            <motion.div
              key="pin"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.32, ease: EASE }}
              className="relative flex w-full max-w-[340px] flex-col items-center"
            >
              <Monogramme taille={64} className="drop-shadow-[0_14px_24px_rgb(31_58_46/0.35)]" />
              <h1 className="mt-6 text-center text-[32px] leading-tight font-normal text-forest-900">Espace agence</h1>
              <p className="mt-1.5 text-center text-[15px] text-sand-600">Saisissez votre code PIN</p>

              <motion.div animate={secousse} className="mt-8 flex h-5 items-center justify-center gap-3.5" aria-live="polite">
                {Array.from({ length: nbPoints }).map((_, i) => (
                  <motion.span
                    key={i}
                    animate={{
                      scale: i < pin.length ? 1 : 0.82,
                      backgroundColor: i < pin.length ? "#1F3A2E" : "rgba(31,58,46,0)",
                    }}
                    transition={{ type: "spring", stiffness: 500, damping: 28 }}
                    className="size-3.5 rounded-full border-[1.5px] border-forest-800/70"
                  />
                ))}
              </motion.div>

              <div className="mt-4 h-6 text-center text-sm">
                {erreur && <span className="text-clay-600">{erreur.message}</span>}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-x-6 gap-y-4">
                {TOUCHES.map((t) =>
                  t === "effacer" ? (
                    <button
                      key={t}
                      onClick={() => toucher(t)}
                      className="grid size-[74px] place-items-center rounded-full text-sand-600 transition active:scale-90 hover:bg-sand-100"
                      aria-label="Effacer"
                    >
                      <Delete className="size-6" strokeWidth={1.6} />
                    </button>
                  ) : t === "valider" ? (
                    <button
                      key={t}
                      onClick={() => toucher(t)}
                      disabled={pin.length < 4 || chargement}
                      className={cn(
                        "grid size-[74px] place-items-center rounded-full transition active:scale-90",
                        pin.length >= 4 ? "bg-forest-800 text-cream shadow-lift" : "bg-sand-100 text-sand-400",
                      )}
                      aria-label="Valider"
                    >
                      {chargement ? <LoaderCircle className="size-6 animate-spin" /> : <ArrowRight className="size-6" />}
                    </button>
                  ) : (
                    <motion.button
                      key={t}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => toucher(t)}
                      className="grid size-[74px] place-items-center rounded-full bg-white font-display text-[30px] font-light text-forest-900 shadow-soft transition hover:shadow-lift"
                    >
                      {t}
                    </motion.button>
                  ),
                )}
              </div>

              <p className="mt-10 text-center text-xs text-sand-500 lg:hidden">Maison Corvel Immobilier · Le bon bien, au bon moment</p>
            </motion.div>
          ) : (
            <motion.div
              key="agents"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.32, ease: EASE }}
              className="relative w-full max-w-[440px]"
            >
              <button
                onClick={() => {
                  setEtape("pin");
                  setPin("");
                }}
                className="mb-6 flex items-center gap-1 text-sm text-sand-600 hover:text-forest-900"
              >
                <ChevronLeft className="size-4" /> Code PIN
              </button>
              <h1 className="text-[32px] leading-tight font-normal text-forest-900">Qui êtes-vous ?</h1>
              <p className="mt-1.5 text-[15px] text-sand-600">Chaque validation est enregistrée à votre nom.</p>
              <motion.div
                initial="initial"
                animate="animate"
                variants={{ animate: { transition: { staggerChildren: 0.07 } } }}
                className="mt-7 grid grid-cols-2 gap-3"
              >
                {agents.map((a) => (
                  <motion.button
                    key={a.id}
                    variants={{ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0, transition: { duration: 0.34, ease: EASE } } }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => choisir(a)}
                    disabled={agentEnCours !== null}
                    className="group relative flex flex-col items-center rounded-3xl border border-sand-200 bg-white px-3 pt-6 pb-5 text-center shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift disabled:opacity-70"
                  >
                    <AvatarInitiales prenom={a.prenom} nom={a.nom} couleur={a.couleur} taille="xl" />
                    <span className="mt-3 font-display text-lg leading-tight text-forest-900">
                      {a.prenom} {a.nom}
                    </span>
                    <span className="mt-1 text-xs text-sand-600">{a.role}</span>
                    {agentEnCours === a.id && (
                      <span className="absolute inset-0 grid place-items-center rounded-3xl bg-white/70">
                        <LoaderCircle className="size-6 animate-spin text-forest-800" />
                      </span>
                    )}
                  </motion.button>
                ))}
              </motion.div>
              {erreur && <p className="mt-4 text-sm text-clay-600">{erreur.message}</p>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
