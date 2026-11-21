// Doux : une barre d'onglets flottante qui s'étire sur l'onglet actif, des tuiles de couleur pour tout le reste.
import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, LayoutGrid, Lock, X } from "lucide-react";
import { NAVIGATION, titrePage, type EntreeNav } from "@/lib/navigation";
import { useSession } from "@/lib/session";
import { pageVariants } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AvatarInitiales } from "@/components/common/Avatar";
import { PanneauNotifications } from "@/components/layout/PanneauNotifications";
import { OutletFige, useCompteurs, useVieDuShell } from "@/components/layout/commun";
import { Logo } from "./Logo";
import { IconeIA } from "./Elements";
import { COULEURS_RUBRIQUES } from "./couleurs";

const RESSORT = { type: "spring", stiffness: 380, damping: 30 } as const;
const ONGLETS = ["/", "/biens", "/visites", "/agenda"];

function Icone({ e, className }: { e: EntreeNav; className?: string }) {
  if (e.to === "/") return <IconeIA className={className} strokeWidth={2.2} />;
  const I = e.icone;
  return <I className={className} strokeWidth={2.2} />;
}


export function Shell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, fermer } = useSession();
  const compteurs = useCompteurs();
  const [tuiles, setTuiles] = useState(false);
  const [notifs, setNotifs] = useState(false);
  useVieDuShell();
  useEffect(() => setTuiles(false), [location.pathname]);

  const verrouiller = () => {
    fermer();
    navigate("/");
  };

  return (
    <div className="min-h-dvh">
      {/* Barre latérale (ordinateur) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[268px] flex-col p-4 lg:flex">
        <div className="flex h-full flex-col rounded-panneau bg-white/80 p-3 shadow-soft backdrop-blur">
          <div className="px-3 pt-3 pb-5">
            <Logo />
          </div>
          <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar" aria-label="Navigation principale">
            {NAVIGATION.map((e) => {
              const c = COULEURS_RUBRIQUES[e.to];
              return (
                <NavLink key={e.to} to={e.to} end={e.to === "/"} className="block">
                  {({ isActive }) => (
                    <motion.span whileTap={{ scale: 0.96 }} className={cn("relative flex items-center gap-3 rounded-2xl p-1.5 pr-3 transition-colors", isActive ? "" : "hover:bg-[#F5EEE4]")}>
                      {isActive && <motion.span layoutId="doux-lateral" className="absolute inset-0 rounded-2xl" style={{ background: c.fond }} transition={RESSORT} />}
                      <span className="relative grid size-9 place-items-center rounded-xl" style={{ background: isActive ? "rgba(255,255,255,0.75)" : c.fond, color: c.encre }}>
                        <Icone e={e} className="size-[18px]" />
                      </span>
                      <span className={cn("relative flex-1 truncate text-[14.5px]", isActive ? "font-extrabold text-forest-900" : "font-semibold text-sand-700")}>{e.label}</span>
                      {e.badge === "messages" && compteurs.messages_a_valider > 0 && (
                        <span className="relative grid min-w-6 place-items-center rounded-full bg-[#F2703A] px-1.5 text-[11.5px] font-extrabold text-white">{compteurs.messages_a_valider}</span>
                      )}
                    </motion.span>
                  )}
                </NavLink>
              );
            })}
          </nav>
          {session && (
            <div className="mt-2 flex items-center gap-2.5 rounded-2xl bg-[#F5EEE4] p-2.5">
              <AvatarInitiales prenom={session.agent.prenom} nom={session.agent.nom} couleur={session.agent.couleur} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-extrabold text-forest-900">{session.agent.prenom}</div>
                <div className="truncate text-[12px] font-semibold text-sand-500">{session.agent.role}</div>
              </div>
              <button onClick={verrouiller} className="grid size-9 place-items-center rounded-xl bg-white text-sand-600 hover:text-forest-900" aria-label="Verrouiller">
                <Lock className="size-4" strokeWidth={2.2} />
              </button>
            </div>
          )}
        </div>
      </aside>

      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-20">
          <div className="safe-top bg-[#F5EEE4]/85 backdrop-blur-xl" />
          <div className="flex h-16 items-center gap-3 bg-[#F5EEE4]/85 px-4 backdrop-blur-xl sm:px-6 lg:h-20 lg:bg-transparent lg:px-10 lg:backdrop-blur-none">
            <NavLink to="/" className="lg:hidden">
              <Logo compact />
            </NavLink>
            <div className="hidden items-center gap-2.5 lg:flex">
              <span className="size-2.5 rounded-full" style={{ background: (COULEURS_RUBRIQUES[NAVIGATION.find((n) => (n.to === "/" ? location.pathname === "/" || location.pathname.startsWith("/acheteurs") || location.pathname.startsWith("/validation") : location.pathname.startsWith(n.to)))?.to ?? "/"] ?? COULEURS_RUBRIQUES["/"]).encre }} />
              <span className="font-display text-[22px] font-extrabold tracking-[-0.04em] text-forest-900">{titrePage(location.pathname)}</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => setNotifs(true)} className="relative grid size-11 place-items-center rounded-full bg-white text-forest-900 shadow-soft" aria-label="Notifications">
                <Bell className="size-5" strokeWidth={2.2} />
                {compteurs.notifications_non_lues > 0 && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }} className="absolute -top-0.5 -right-0.5 grid min-w-5 place-items-center rounded-full bg-[#F2703A] px-1 text-[11px] font-extrabold text-white ring-2 ring-[#F5EEE4]">
                    {compteurs.notifications_non_lues}
                  </motion.span>
                )}
              </motion.button>
              {session && <AvatarInitiales prenom={session.agent.prenom} nom={session.agent.nom} couleur={session.agent.couleur} taille="md" className="lg:hidden" />}
            </div>
          </div>
        </header>

        <PanneauNotifications ouvert={notifs} surFermer={() => setNotifs(false)} />

        <main className="mx-auto max-w-[1280px] overflow-x-clip px-4 pt-3 pb-32 sm:px-6 lg:px-10 lg:pt-4 lg:pb-16">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit">
              <OutletFige />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Onglets flottants (téléphone) */}
      <motion.nav
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ ...RESSORT, delay: 0.2 }}
        className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden"
        aria-label="Navigation principale"
      >
        <div className="mx-auto flex max-w-md items-center justify-between rounded-full bg-white p-1.5 shadow-[0_18px_40px_-16px_rgba(90,55,25,0.45)]">
          {NAVIGATION.filter((e) => ONGLETS.includes(e.to)).map((e) => {
            const c = COULEURS_RUBRIQUES[e.to];
            return (
              <NavLink key={e.to} to={e.to} end={e.to === "/"} className="relative">
                {({ isActive }) => (
                  <motion.span whileTap={{ scale: 0.88 }} className="relative flex h-12 items-center gap-1.5 rounded-full px-3.5" style={{ color: isActive ? c.encre : "#9B8670" }}>
                    {isActive && <motion.span layoutId="doux-onglet" className="absolute inset-0 rounded-full" style={{ background: c.fond }} transition={RESSORT} />}
                    <Icone e={e} className="relative size-5" />
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.span initial={{ width: 0, opacity: 0 }} animate={{ width: "auto", opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={RESSORT} className="relative overflow-hidden text-[13px] font-extrabold whitespace-nowrap">
                          {e.court ?? e.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {e.badge === "messages" && compteurs.messages_a_valider > 0 && !isActive && <span className="absolute top-2 right-2 size-2.5 rounded-full bg-[#F2703A] ring-2 ring-white" />}
                  </motion.span>
                )}
              </NavLink>
            );
          })}
          <motion.button whileTap={{ scale: 0.88 }} onClick={() => setTuiles(true)} className="grid size-12 place-items-center rounded-full text-[#9B8670]" aria-label="Toutes les rubriques">
            <LayoutGrid className="size-5" strokeWidth={2.2} />
          </motion.button>
        </div>
      </motion.nav>

      {/* Toutes les rubriques en tuiles (téléphone) */}
      <AnimatePresence>
        {tuiles && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setTuiles(false)} className="fixed inset-0 z-50 bg-[#2B1E16]/35 backdrop-blur-sm lg:hidden" />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
              className="fixed inset-x-0 bottom-0 z-50 rounded-t-[36px] bg-[#FFFDF9] px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:hidden"
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-sand-300" />
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="font-display text-[24px] font-extrabold tracking-[-0.04em] text-forest-900">Tout Corvel</span>
                <button onClick={() => setTuiles(false)} className="grid size-10 place-items-center rounded-full bg-[#F5EEE4]" aria-label="Fermer">
                  <X className="size-5" strokeWidth={2.4} />
                </button>
              </div>
              <motion.div initial="i" animate="a" variants={{ a: { transition: { staggerChildren: 0.03 } } }} className="grid grid-cols-3 gap-2.5">
                {NAVIGATION.map((e) => {
                  const c = COULEURS_RUBRIQUES[e.to];
                  return (
                    <motion.div key={e.to} variants={{ i: { opacity: 0, scale: 0.7, y: 20 }, a: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 400, damping: 22 } } }}>
                      <NavLink to={e.to} end={e.to === "/"} className="relative flex aspect-square flex-col justify-between rounded-[24px] p-3" style={{ background: c.fond, color: c.encre }}>
                        <Icone e={e} className="size-6" />
                        <span className="text-[13px] leading-tight font-extrabold text-forest-900">{e.court ?? e.label}</span>
                        {e.badge === "messages" && compteurs.messages_a_valider > 0 && (
                          <span className="absolute top-2.5 right-2.5 grid min-w-6 place-items-center rounded-full bg-[#F2703A] px-1.5 text-[11.5px] font-extrabold text-white">{compteurs.messages_a_valider}</span>
                        )}
                      </NavLink>
                    </motion.div>
                  );
                })}
                <motion.button
                  variants={{ i: { opacity: 0, scale: 0.7 }, a: { opacity: 1, scale: 1 } }}
                  onClick={verrouiller}
                  className="flex aspect-square flex-col justify-between rounded-[24px] bg-[#2B1E16] p-3 text-left text-white"
                >
                  <Lock className="size-6" strokeWidth={2.2} />
                  <span className="text-[13px] leading-tight font-extrabold">Verrouiller</span>
                </motion.button>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
