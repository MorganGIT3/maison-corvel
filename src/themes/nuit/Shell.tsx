// Nuit : un dock flottant en verre fumé, un halo de lumière qui respire derrière les pages.
import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Lock, MoreHorizontal, X } from "lucide-react";
import { NAVIGATION, titrePage, type EntreeNav } from "@/lib/navigation";
import { useSession } from "@/lib/session";
import { jourLong } from "@/lib/format";
import { pageVariants } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AvatarInitiales } from "@/components/common/Avatar";
import { PanneauNotifications } from "@/components/layout/PanneauNotifications";
import { OutletFige, useCompteurs, useVieDuShell } from "@/components/layout/commun";
import { Logo } from "./Logo";
import { IconeIA } from "./Elements";

const EXPO = [0.16, 1, 0.3, 1] as const;
const DOCK_TELEPHONE = ["/", "/biens", "/visites", "/agenda"];

function IconeNav({ e, className }: { e: EntreeNav; className?: string }) {
  if (e.to === "/") return <IconeIA className={className} strokeWidth={1.4} />;
  const I = e.icone;
  return <I className={className} strokeWidth={1.3} />;
}

function ElementDock({ e, badge, avecLibelle }: { e: EntreeNav; badge?: number; avecLibelle?: boolean }) {
  return (
    <NavLink to={e.to} end={e.to === "/"} className="group relative flex flex-col items-center" aria-label={e.label}>
      {({ isActive }) => (
        <>
          <span className={cn("relative grid size-11 place-items-center rounded-full transition-colors duration-500", isActive ? "text-gold-300" : "text-white/55 group-hover:text-white")}>
            {isActive && (
              <motion.span
                layoutId="nuit-dock-actif"
                className="absolute inset-0 rounded-full bg-white/[0.07] ring-1 ring-gold-400/30"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            <IconeNav e={e} className="relative size-[19px]" />
            {badge ? <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-gold-400 shadow-[0_0_10px_rgba(214,189,141,0.9)]" /> : null}
          </span>
          {avecLibelle && <span className={cn("mt-0.5 text-[9px] tracking-[0.16em] uppercase transition-colors", isActive ? "text-gold-300" : "text-white/40")}>{e.court ?? e.label.split(" ")[0]}</span>}
          {!avecLibelle && (
            <span className="pointer-events-none absolute -top-9 rounded-full border border-white/10 bg-[#14120E] px-3 py-1 text-[11px] tracking-[0.08em] whitespace-nowrap text-white/85 opacity-0 transition group-hover:opacity-100">
              {e.label}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

export function Shell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, fermer } = useSession();
  const compteurs = useCompteurs();
  const [plus, setPlus] = useState(false);
  const [notifs, setNotifs] = useState(false);
  useVieDuShell();
  useEffect(() => setPlus(false), [location.pathname]);

  const verrouiller = () => {
    fermer();
    navigate("/");
  };

  return (
    <div className="nuit-scene min-h-dvh bg-cream">
      <div className="nuit-halo pointer-events-none fixed inset-x-0 top-0 z-0 h-[70vh]" aria-hidden="true" />

      <header className="sticky top-0 z-30">
        <div className="safe-top bg-[#0B0A08]/70 backdrop-blur-xl" />
        <div className="border-b border-white/[0.06] bg-[#0B0A08]/70 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-4 px-5 lg:h-20 lg:px-10">
            <NavLink to="/">
              <Logo compact />
            </NavLink>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={titrePage(location.pathname)}
                initial={{ opacity: 0, filter: "blur(6px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="hidden flex-1 text-center font-display text-[22px] font-light text-white/80 italic lg:block"
              >
                {titrePage(location.pathname)}
              </motion.span>
            </AnimatePresence>
            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <span className="mr-2 hidden text-[11px] tracking-[0.2em] text-white/40 uppercase first-letter:uppercase xl:inline">{jourLong(new Date())}</span>
              <button onClick={() => setNotifs(true)} className="relative grid size-10 place-items-center rounded-full text-white/70 transition hover:bg-white/5 hover:text-white" aria-label="Notifications">
                <Bell className="size-[19px]" strokeWidth={1.3} />
                {compteurs.notifications_non_lues > 0 && (
                  <span className="absolute top-1.5 right-1 grid min-w-[17px] place-items-center rounded-full bg-gold-400 px-1 text-[9.5px] font-semibold text-[#0B0A08] tabular">
                    {compteurs.notifications_non_lues}
                  </span>
                )}
              </button>
              {session && (
                <>
                  <AvatarInitiales prenom={session.agent.prenom} nom={session.agent.nom} couleur={session.agent.couleur} taille="sm" className="ring-1 ring-gold-400/40" />
                  <button onClick={verrouiller} className="hidden size-10 place-items-center rounded-full text-white/50 transition hover:text-gold-300 lg:grid" aria-label="Verrouiller">
                    <Lock className="size-4" strokeWidth={1.4} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <PanneauNotifications ouvert={notifs} surFermer={() => setNotifs(false)} />

      <main className="relative z-10 mx-auto max-w-[1240px] overflow-x-clip px-4 pt-6 pb-36 sm:px-6 lg:px-10 lg:pt-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit">
            <OutletFige />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Le dock */}
      <motion.nav
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 1, ease: EXPO }}
        className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(14px,env(safe-area-inset-bottom))]"
        aria-label="Navigation principale"
      >
        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-[#14120E]/75 px-2 py-1.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl">
          {/* téléphone : 4 rubriques + « plus » */}
          <div className="flex items-center gap-1 lg:hidden">
            {NAVIGATION.filter((e) => DOCK_TELEPHONE.includes(e.to)).map((e) => (
              <ElementDock key={e.to} e={e} avecLibelle badge={e.badge === "messages" ? compteurs.messages_a_valider : undefined} />
            ))}
            <button onClick={() => setPlus(true)} className="flex flex-col items-center text-white/55" aria-label="Toutes les rubriques">
              <span className="grid size-11 place-items-center">
                <MoreHorizontal className="size-[19px]" strokeWidth={1.3} />
              </span>
              <span className="mt-0.5 text-[9px] tracking-[0.16em] text-white/40 uppercase">Plus</span>
            </button>
          </div>
          {/* ordinateur : tout le dock */}
          <div className="hidden items-center gap-1 lg:flex">
            {NAVIGATION.map((e, i) => (
              <div key={e.to} className="flex items-center">
                {i === NAVIGATION.length - 1 && <span className="mx-1.5 h-6 w-px bg-white/10" />}
                <ElementDock e={e} badge={e.badge === "messages" ? compteurs.messages_a_valider : undefined} />
              </div>
            ))}
          </div>
        </div>
      </motion.nav>

      {/* Toutes les rubriques (téléphone) */}
      <AnimatePresence>
        {plus && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="fixed inset-0 z-50 bg-[#0B0A08]/92 backdrop-blur-2xl lg:hidden">
            <div className="nuit-halo pointer-events-none absolute inset-x-0 top-0 h-2/3" />
            <div className="relative flex h-full flex-col px-7 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <div className="flex items-center justify-between">
                <Logo compact />
                <button onClick={() => setPlus(false)} className="grid size-11 place-items-center rounded-full border border-white/10 text-white/80" aria-label="Fermer">
                  <X className="size-5" strokeWidth={1.3} />
                </button>
              </div>
              <motion.ul initial="i" animate="a" variants={{ a: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } }} className="mt-10 flex-1 space-y-1 overflow-y-auto">
                {NAVIGATION.map((e) => (
                  <motion.li key={e.to} variants={{ i: { opacity: 0, y: 16, filter: "blur(6px)" }, a: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: EXPO } } }}>
                    <NavLink to={e.to} end={e.to === "/"} className="flex items-center gap-4 py-2">
                      {({ isActive }) => (
                        <>
                          <IconeNav e={e} className={cn("size-5", isActive ? "text-gold-300" : "text-white/40")} />
                          <span className={cn("font-display text-[32px] leading-tight font-light", isActive ? "nuit-dore italic" : "text-white/90")}>{e.label}</span>
                          {e.badge === "messages" && compteurs.messages_a_valider > 0 && (
                            <span className="ml-auto rounded-full border border-gold-400/40 px-2.5 py-0.5 text-[11px] text-gold-300">{compteurs.messages_a_valider}</span>
                          )}
                        </>
                      )}
                    </NavLink>
                  </motion.li>
                ))}
              </motion.ul>
              {session && (
                <div className="flex items-center gap-3 border-t border-white/10 pt-5">
                  <AvatarInitiales prenom={session.agent.prenom} nom={session.agent.nom} couleur={session.agent.couleur} taille="md" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] text-white">
                      {session.agent.prenom} {session.agent.nom}
                    </div>
                    <div className="truncate text-[12px] text-white/45">{session.agent.role}</div>
                  </div>
                  <button onClick={verrouiller} className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 px-4 text-[11px] tracking-[0.16em] text-white/70 uppercase">
                    <Lock className="size-3.5" strokeWidth={1.4} /> Verrouiller
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
