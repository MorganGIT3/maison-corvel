import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate, useOutlet } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Lock, Menu } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/brand/Logo";
import { AvatarInitiales } from "@/components/common/Avatar";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { NAVIGATION, titrePage, type EntreeNav } from "@/lib/navigation";
import { useSession } from "@/lib/session";
import { jourLong } from "@/lib/format";
import { pageVariants } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useEtat } from "@/demo/store";
import { compteurs as calculerCompteurs } from "@/demo/selecteurs";
import { PanneauNotifications } from "./PanneauNotifications";

export function useCompteurs() {
  const etat = useEtat();
  return useMemo(() => calculerCompteurs(etat), [etat]);
}

function ElementNav({ entree, badge, surClic, groupe }: { entree: EntreeNav; badge?: number; surClic?: () => void; groupe: string }) {
  const Icone = entree.icone;
  return (
    <NavLink
      to={entree.to}
      end={entree.to === "/"}
      onClick={surClic}
      className="group relative block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
    >
      {({ isActive }) => (
        <div className="relative flex items-center gap-3 px-3 py-[7px]">
          {isActive && (
            <motion.span
              layoutId={`nav-actif-${groupe}`}
              className="absolute inset-0 rounded-2xl bg-white shadow-soft"
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
            />
          )}
          <span
            className={cn(
              "relative grid size-9 place-items-center rounded-xl transition-all duration-200",
              isActive
                ? "bg-forest-800 text-cream shadow-[0_8px_18px_-8px_rgb(31_58_46/0.75)]"
                : "bg-sand-100 text-forest-700 group-hover:bg-forest-50 group-hover:text-forest-800",
            )}
          >
            <Icone className="size-[18px]" strokeWidth={isActive ? 2.1 : 1.8} />
          </span>
          <span
            className={cn(
              "relative flex-1 truncate text-[14.5px] transition-colors",
              isActive ? "font-semibold text-forest-900" : "text-sand-700 group-hover:text-forest-900",
            )}
          >
            {entree.label}
          </span>
          {badge ? (
            <motion.span
              key={badge}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative min-w-6 rounded-full bg-gold-500 px-1.5 py-0.5 text-center text-[11px] font-bold text-forest-950 tabular"
            >
              {badge}
            </motion.span>
          ) : null}
        </div>
      )}
    </NavLink>
  );
}

function ListeNav({ aValider, surClic, groupe }: { aValider: number; surClic?: () => void; groupe: string }) {
  return (
    <nav className="space-y-0.5" aria-label="Navigation principale">
      {NAVIGATION.map((e) => (
        <ElementNav key={e.to} entree={e} groupe={groupe} surClic={surClic} badge={e.badge === "messages" ? aValider : undefined} />
      ))}
    </nav>
  );
}

function CarteAgent() {
  const { session, fermer } = useSession();
  const navigate = useNavigate();
  if (!session) return null;
  const a = session.agent;
  return (
    <div className="m-3 flex items-center gap-3 rounded-2xl border border-sand-200 bg-white/70 p-3">
      <AvatarInitiales prenom={a.prenom} nom={a.nom} couleur={a.couleur} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-forest-900">
          {a.prenom} {a.nom}
        </div>
        <div className="truncate text-xs text-sand-600">{a.role}</div>
      </div>
      <button
        onClick={() => {
          fermer();
          navigate("/");
        }}
        className="grid size-9 place-items-center rounded-xl text-sand-600 transition hover:bg-sand-100 hover:text-forest-900"
        title="Verrouiller"
        aria-label="Verrouiller l'espace agence"
      >
        <Lock className="size-4" />
      </button>
    </div>
  );
}

/** Garde le contenu de la page qui sort pendant son animation de sortie. */
function OutletFige() {
  const o = useOutlet();
  const [fige] = useState(o);
  return fige;
}

export function AppShell() {
  const location = useLocation();
  const [tiroir, setTiroir] = useState(false);
  const [notifs, setNotifs] = useState(false);
  const etat = useEtat();
  const compteurs = useCompteurs();
  const { session } = useSession();
  const navigate = useNavigate();
  const derniere = useRef<string | undefined>(etat.notifications[0]?.id);

  // Toast quand une nouvelle notification arrive (bien repéré, visite réservée…)
  useEffect(() => {
    const n = etat.notifications[0];
    if (!n || n.id === derniere.current) return;
    derniere.current = n.id;
    if (!n.lu) {
      toast(n.titre, {
        description: n.corps,
        action: n.lien ? { label: "Voir", onClick: () => navigate(n.lien!) } : undefined,
        duration: 6000,
      });
    }
  }, [etat.notifications, navigate]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="min-h-dvh bg-background">
      {/* Barre latérale (ordinateur) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[272px] flex-col border-r border-sand-200/70 bg-cream lg:flex">
        <div className="px-6 pt-7 pb-6">
          <Logo />
        </div>
        <div className="flex-1 overflow-y-auto px-3 pb-4 no-scrollbar">
          <ListeNav aValider={compteurs.messages_a_valider} groupe="lateral" />
        </div>
        <CarteAgent />
      </aside>

      {/* Tiroir (téléphone) */}
      <Sheet open={tiroir} onOpenChange={setTiroir}>
        <SheetContent side="left" className="w-[86vw] max-w-[340px] border-r-0 bg-cream p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <div className="flex h-full flex-col">
            <div className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-5">
              <Logo />
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-3 no-scrollbar">
              <ListeNav aValider={compteurs.messages_a_valider} surClic={() => setTiroir(false)} groupe="tiroir" />
            </div>
            <div className="pb-[env(safe-area-inset-bottom)]">
              <CarteAgent />
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <PanneauNotifications ouvert={notifs} surFermer={() => setNotifs(false)} />

      <div className="overflow-x-clip lg:pl-[272px]">
        <header className="sticky top-0 z-20 border-b border-sand-200/60 bg-cream/80 backdrop-blur-xl">
          <div className="safe-top" />
          <div className="mx-auto flex h-14 max-w-[1320px] items-center gap-2 px-3 sm:px-6 lg:h-16 lg:px-10">
            <button
              onClick={() => setTiroir(true)}
              className="grid size-10 place-items-center rounded-xl text-forest-900 transition hover:bg-sand-100 lg:hidden"
              aria-label="Ouvrir la navigation"
            >
              <Menu className="size-[22px]" />
            </button>
            <div className="min-w-0 flex-1">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={titrePage(location.pathname)}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="truncate font-display text-[19px] font-medium text-forest-900 lg:hidden"
                >
                  {titrePage(location.pathname)}
                </motion.div>
              </AnimatePresence>
              <div className="hidden text-sm text-sand-600 first-letter:uppercase lg:block">{jourLong(new Date())}</div>
            </div>
            <button
              onClick={() => setNotifs(true)}
              className="relative grid size-10 place-items-center rounded-xl text-forest-900 transition hover:bg-sand-100"
              aria-label="Notifications"
            >
              <Bell className="size-[21px]" strokeWidth={1.8} />
              <AnimatePresence>
                {compteurs.notifications_non_lues > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute top-1.5 right-1.5 grid min-w-[18px] place-items-center rounded-full bg-clay-500 px-1 text-[10px] font-bold text-white ring-2 ring-cream tabular"
                  >
                    {compteurs.notifications_non_lues > 9 ? "9+" : compteurs.notifications_non_lues}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            {session && (
              <AvatarInitiales prenom={session.agent.prenom} nom={session.agent.nom} couleur={session.agent.couleur} taille="sm" className="ml-1" />
            )}
          </div>
        </header>

        <main className="mx-auto max-w-[1320px] px-4 pt-5 pb-28 sm:px-6 lg:px-10 lg:pt-8">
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
