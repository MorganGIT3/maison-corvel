// Plan : un cartouche d'architecte à gauche, des onglets de planches en haut, une mire qui suit la souris.
import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { NAVIGATION } from "@/lib/navigation";
import { useSession } from "@/lib/session";
import { pageVariants } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { PanneauNotifications } from "@/components/layout/PanneauNotifications";
import { OutletFige, useCompteurs, useVieDuShell } from "@/components/layout/commun";
import { deuxChiffres } from "../commun";
import { Logo } from "./Logo";
import { usePlanche } from "./Elements";

const SEC = [0.2, 0, 0, 1] as const;

/** Deux traits fins qui suivent le pointeur (ordinateur). */
function Mire() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 900, damping: 60 });
  const sy = useSpring(y, { stiffness: 900, damping: 60 });
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const f = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", f);
    return () => window.removeEventListener("pointermove", f);
  }, [x, y]);
  return (
    <div className="pointer-events-none fixed inset-0 z-[5] hidden lg:block" aria-hidden="true">
      <motion.span className="absolute inset-y-0 w-px bg-white/[0.07]" style={{ x: sx }} />
      <motion.span className="absolute inset-x-0 h-px bg-white/[0.07]" style={{ y: sy }} />
    </div>
  );
}

function Ligne({ libelle, valeur }: { libelle: string; valeur: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/20 px-4 py-1.5 font-mono text-[10.5px] tracking-[0.06em] uppercase">
      <span className="text-forest-500">{libelle}</span>
      <span className="truncate text-forest-900">{valeur}</span>
    </div>
  );
}

export function Shell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, fermer } = useSession();
  const compteurs = useCompteurs();
  const planche = usePlanche();
  const [notifs, setNotifs] = useState(false);
  useVieDuShell();

  // l'onglet actif reste visible dans la barre des planches (téléphone)
  useEffect(() => {
    document.querySelector("[data-planche-active='true']")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [location.pathname]);

  const verrouiller = () => {
    fermer();
    navigate("/");
  };
  const date = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());

  return (
    <div className="min-h-dvh">
      <Mire />

      {/* Cartouche (ordinateur) */}
      <aside className="fixed top-4 bottom-4 left-4 z-30 hidden w-[272px] flex-col border border-white/35 bg-[#0A2A5E]/95 lg:flex">
        <div className="border-b border-white/35 p-4">
          <NavLink to="/">
            <Logo />
          </NavLink>
        </div>
        <Ligne libelle="Planche" valeur={<span className="text-gold-400">{planche}</span>} />
        <Ligne libelle="Échelle" valeur="1:100" />
        <Ligne libelle="Date" valeur={date} />
        <nav className="flex-1 overflow-y-auto py-2 no-scrollbar" aria-label="Planches">
          {NAVIGATION.map((e, i) => (
            <NavLink key={e.to} to={e.to} end={e.to === "/"} className="block px-4">
              {({ isActive }) => (
                <span className="relative flex items-center gap-3 py-[7px]">
                  <span className={cn("w-9 font-mono text-[10.5px]", isActive ? "text-gold-400" : "text-forest-500")}>A-{deuxChiffres(i + 1)}</span>
                  <span className="relative">
                    {isActive && <motion.span layoutId="plan-surligne" className="absolute -inset-x-1.5 inset-y-0 -skew-x-6 bg-gold-400" transition={{ duration: 0.3, ease: SEC }} />}
                    <span className={cn("relative text-[14px]", isActive ? "font-semibold text-[#061B40]" : "text-forest-800 hover:text-white")}>{e.label}</span>
                  </span>
                  {e.badge === "messages" && compteurs.messages_a_valider > 0 && <span className="ml-auto font-note text-[19px] leading-none text-gold-400">{compteurs.messages_a_valider} !</span>}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        {session && (
          <div className="border-t border-white/35">
            <Ligne libelle="Dessiné par" valeur={`${session.agent.prenom[0]}. ${session.agent.nom}`} />
            <div className="flex">
              <button onClick={() => setNotifs(true)} className="flex-1 border-r border-white/20 py-2.5 font-mono text-[10.5px] tracking-[0.08em] text-forest-800 uppercase hover:bg-white/5">
                Avis ({compteurs.notifications_non_lues})
              </button>
              <button onClick={verrouiller} className="flex-1 py-2.5 font-mono text-[10.5px] tracking-[0.08em] text-forest-800 uppercase hover:bg-white/5">
                Verrouiller
              </button>
            </div>
          </div>
        )}
      </aside>

      <div className="lg:pl-[300px]">
        {/* Téléphone : en-tête et onglets de planches */}
        <header className="sticky top-0 z-20 border-b border-white/25 bg-[#0A2A5E]/92 backdrop-blur-md lg:hidden">
          <div className="safe-top" />
          <div className="flex h-14 items-center gap-3 px-4">
            <NavLink to="/">
              <Logo compact />
            </NavLink>
            <button onClick={() => setNotifs(true)} className="ml-auto border border-white/30 px-2.5 py-1 font-mono text-[10.5px] tracking-[0.08em] text-forest-900 uppercase" aria-label="Notifications">
              Avis <span className="text-gold-400">{deuxChiffres(compteurs.notifications_non_lues)}</span>
            </button>
          </div>
          <nav className="flex overflow-x-auto border-t border-white/20 no-scrollbar" aria-label="Planches">
            {NAVIGATION.map((e, i) => (
              <NavLink key={e.to} to={e.to} end={e.to === "/"} className="shrink-0">
                {({ isActive }) => (
                  <span data-planche-active={isActive} className={cn("relative flex h-11 items-center gap-1.5 border-r border-white/15 px-3.5 text-[13px] whitespace-nowrap", isActive ? "text-forest-900" : "text-forest-500")}>
                    <span className={cn("font-mono text-[10px]", isActive && "text-gold-400")}>A-{deuxChiffres(i + 1)}</span>
                    {e.court ?? e.label}
                    {e.badge === "messages" && compteurs.messages_a_valider > 0 && <span className="font-note text-[17px] leading-none text-gold-400">{compteurs.messages_a_valider}</span>}
                    {isActive && <motion.span layoutId="plan-onglet" className="absolute inset-x-0 bottom-0 h-[3px] bg-gold-400" transition={{ duration: 0.3, ease: SEC }} />}
                  </span>
                )}
              </NavLink>
            ))}
            {session && (
              <button onClick={verrouiller} className="flex h-11 shrink-0 items-center px-3.5 font-mono text-[10.5px] tracking-[0.08em] text-forest-500 uppercase">
                Verrouiller
              </button>
            )}
          </nav>
        </header>

        <PanneauNotifications ouvert={notifs} surFermer={() => setNotifs(false)} />

        <main className="relative z-10 mx-auto max-w-[1240px] overflow-x-clip px-4 pt-6 pb-24 sm:px-6 lg:px-10 lg:pt-8">
          {/* balayage à chaque changement de planche */}
          <motion.span
            key={`scan-${location.pathname}`}
            className="pointer-events-none fixed inset-x-0 z-30 block h-px bg-gold-400 shadow-[0_0_14px_2px_rgba(255,221,74,0.55)] lg:left-[300px]"
            initial={{ top: "0%", opacity: 1 }}
            animate={{ top: "100%", opacity: 0 }}
            transition={{ duration: 0.9, ease: SEC }}
          />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit">
              <OutletFige />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
