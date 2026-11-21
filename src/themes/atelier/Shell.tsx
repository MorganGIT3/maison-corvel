// Atelier : une barre de navigation en texte, sobre ; sur téléphone, les rubriques défilent sous l'en-tête.
import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronDown, Lock, X } from "lucide-react";
import { NAVIGATION, type EntreeNav } from "@/lib/navigation";
import { useSession } from "@/lib/session";
import { pageVariants } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AvatarInitiales } from "@/components/common/Avatar";
import { PanneauNotifications } from "@/components/layout/PanneauNotifications";
import { OutletFige, useCompteurs, useVieDuShell } from "@/components/layout/commun";
import { Logo } from "./Logo";
import { DOUX } from "./Elements";

const PRINCIPALES = ["/", "/tableau-de-bord", "/biens", "/visites", "/agenda", "/estimations", "/messages"];

function Lien({ e, badge, petit }: { e: EntreeNav; badge?: number; petit?: boolean }) {
  return (
    <NavLink to={e.to} end={e.to === "/"} className="relative shrink-0" data-atelier-lien>
      {({ isActive }) => (
        <span className={cn("relative flex items-center gap-1.5 whitespace-nowrap transition-colors duration-300", petit ? "h-11 px-3 text-[13.5px]" : "h-16 px-3 text-[13.5px]", isActive ? "text-forest-900" : "text-sand-500 hover:text-forest-900")} data-actif={isActive}>
          {e.court ?? e.label}
          {badge ? <span className="text-[11.5px] text-gold-600 tabular">{badge}</span> : null}
          {isActive && <motion.span layoutId={petit ? "atelier-souligne-tel" : "atelier-souligne"} className="absolute inset-x-3 bottom-0 h-px bg-forest-900" transition={{ duration: 0.45, ease: DOUX }} />}
        </span>
      )}
    </NavLink>
  );
}

export function Shell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, fermer } = useSession();
  const compteurs = useCompteurs();
  const [notifs, setNotifs] = useState(false);
  const [plus, setPlus] = useState(false);
  const [menu, setMenu] = useState(false);
  const bande = useRef<HTMLDivElement>(null);
  useVieDuShell();

  useEffect(() => {
    setPlus(false);
    setMenu(false);
    bande.current?.querySelector("[data-actif='true']")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [location.pathname]);

  const verrouiller = () => {
    fermer();
    navigate("/");
  };
  const autres = NAVIGATION.filter((e) => !PRINCIPALES.includes(e.to));
  const autreActive = autres.some((e) => location.pathname.startsWith(e.to));

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-sand-200 bg-cream/90 backdrop-blur-xl">
        <div className="safe-top" />
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-4 px-5 lg:px-10">
          <NavLink to="/" className="shrink-0">
            <Logo compact />
          </NavLink>

          {/* ordinateur : les rubriques en texte */}
          <nav className="mx-auto hidden items-center lg:flex" aria-label="Navigation principale">
            {NAVIGATION.filter((e) => PRINCIPALES.includes(e.to)).map((e) => (
              <Lien key={e.to} e={e} badge={e.badge === "messages" ? compteurs.messages_a_valider : undefined} />
            ))}
            <div className="relative">
              <button onClick={() => setPlus((v) => !v)} className={cn("flex h-16 items-center gap-1 px-3 text-[13.5px] transition-colors", autreActive || plus ? "text-forest-900" : "text-sand-500 hover:text-forest-900")}>
                Plus <ChevronDown className={cn("size-3.5 transition-transform duration-300", plus && "rotate-180")} strokeWidth={1.6} />
              </button>
              <AnimatePresence>
                {plus && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25, ease: DOUX }}
                    className="absolute top-full right-0 w-56 rounded-2xl border border-sand-200 bg-[#F7F5F1] p-1.5 shadow-lift"
                  >
                    {autres.map((e) => (
                      <NavLink key={e.to} to={e.to} className={({ isActive }) => cn("block rounded-xl px-3 py-2 text-[13.5px] transition-colors", isActive ? "bg-sand-100 text-forest-900" : "text-sand-600 hover:bg-sand-100 hover:text-forest-900")}>
                        {e.label}
                      </NavLink>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
            <button onClick={() => setNotifs(true)} className="relative grid size-10 place-items-center rounded-full text-forest-900 transition-colors hover:bg-sand-100" aria-label="Notifications">
              <Bell className="size-[19px]" strokeWidth={1.5} />
              {compteurs.notifications_non_lues > 0 && <span className="absolute top-2 right-2.5 size-[7px] rounded-full bg-gold-500 ring-2 ring-cream" />}
            </button>
            {session && (
              <>
                <AvatarInitiales prenom={session.agent.prenom} nom={session.agent.nom} couleur={session.agent.couleur} taille="sm" className="hidden lg:inline-grid" />
                <button onClick={verrouiller} className="hidden size-10 place-items-center rounded-full text-sand-500 transition-colors hover:bg-sand-100 hover:text-forest-900 lg:grid" aria-label="Verrouiller">
                  <Lock className="size-4" strokeWidth={1.6} />
                </button>
              </>
            )}
            <button onClick={() => setMenu(true)} className="flex h-10 items-center gap-2 rounded-full pr-1 pl-3 text-[13.5px] text-forest-900 lg:hidden" aria-label="Menu">
              Menu
              <span className="flex w-5 flex-col gap-[5px]">
                <span className="h-px w-full bg-forest-900" />
                <span className="h-px w-3/5 self-end bg-forest-900" />
              </span>
            </button>
          </div>
        </div>

        {/* téléphone : les rubriques défilent */}
        <div ref={bande} className="flex overflow-x-auto px-2 no-scrollbar lg:hidden">
          {NAVIGATION.map((e) => (
            <Lien key={e.to} e={e} petit badge={e.badge === "messages" ? compteurs.messages_a_valider : undefined} />
          ))}
        </div>
      </header>

      <PanneauNotifications ouvert={notifs} surFermer={() => setNotifs(false)} />

      {/* Menu plein écran (téléphone) */}
      <AnimatePresence>
        {menu && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="fixed inset-0 z-50 overflow-y-auto bg-cream lg:hidden">
            <div className="flex min-h-full flex-col px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <div className="flex h-12 items-center justify-between">
                <Logo compact />
                <button onClick={() => setMenu(false)} className="grid size-10 place-items-center rounded-full text-forest-900 hover:bg-sand-100" aria-label="Fermer">
                  <X className="size-5" strokeWidth={1.5} />
                </button>
              </div>
              <motion.nav initial="i" animate="a" variants={{ a: { transition: { staggerChildren: 0.035, delayChildren: 0.08 } } }} className="mt-8 flex-1">
                {NAVIGATION.map((e) => (
                  <motion.div key={e.to} variants={{ i: { opacity: 0, y: 10 }, a: { opacity: 1, y: 0, transition: { duration: 0.55, ease: DOUX } } }}>
                    <NavLink to={e.to} end={e.to === "/"} className="flex items-baseline justify-between border-b border-sand-200 py-3.5">
                      {({ isActive }) => (
                        <>
                          <span className={cn("text-[26px] leading-none font-light tracking-[-0.035em]", isActive ? "text-forest-900" : "text-sand-600")}>{e.label}</span>
                          {e.badge === "messages" && compteurs.messages_a_valider > 0 && <span className="text-[13px] text-gold-600 tabular">{compteurs.messages_a_valider} à valider</span>}
                        </>
                      )}
                    </NavLink>
                  </motion.div>
                ))}
              </motion.nav>
              {session && (
                <div className="mt-8 flex items-center gap-3">
                  <AvatarInitiales prenom={session.agent.prenom} nom={session.agent.nom} couleur={session.agent.couleur} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] text-forest-900">
                      {session.agent.prenom} {session.agent.nom}
                    </div>
                    <div className="truncate text-[12.5px] text-sand-500">{session.agent.role}</div>
                  </div>
                  <button onClick={verrouiller} className="inline-flex h-10 items-center gap-2 rounded-full border border-sand-300 px-4 text-[13px] text-forest-900">
                    <Lock className="size-3.5" strokeWidth={1.6} /> Verrouiller
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-[1320px] overflow-x-clip px-5 pt-7 pb-24 lg:px-10 lg:pt-12">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit">
            <OutletFige />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
