// Éditorial : un bandeau de journal (titre, date, numéro d'édition, sommaire), un sommaire plein écran sur téléphone.
import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { NAVIGATION, titrePage } from "@/lib/navigation";
import { useSession } from "@/lib/session";
import { jourLong } from "@/lib/format";
import { pageVariants } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { PanneauNotifications } from "@/components/layout/PanneauNotifications";
import { OutletFige, useCompteurs, useVieDuShell } from "@/components/layout/commun";
import { deuxChiffres, numeroSemaine } from "../commun";

const EXPO = [0.16, 1, 0.3, 1] as const;

function useDefile(seuil: number) {
  const [defile, setDefile] = useState(false);
  useEffect(() => {
    const f = () => setDefile(window.scrollY > seuil);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, [seuil]);
  return defile;
}

function Avis({ nombre, surClic, className }: { nombre: number; surClic: () => void; className?: string }) {
  return (
    <button onClick={surClic} className={cn("group inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-forest-900 uppercase", className)} aria-label="Notifications">
      Avis
      <span className={cn("grid min-w-[20px] place-items-center rounded-full px-1 text-[10.5px] tracking-normal tabular", nombre > 0 ? "bg-gold-500 text-cream" : "border border-sand-300 text-sand-500")}>
        {nombre > 9 ? "9+" : nombre}
      </span>
    </button>
  );
}

function Sommaire({ aValider, horizontal, surClic }: { aValider: number; horizontal?: boolean; surClic?: () => void }) {
  return (
    <nav aria-label="Sommaire" className={cn(horizontal ? "flex flex-wrap items-center justify-center gap-x-5 gap-y-1" : "")}>
      {NAVIGATION.map((e, i) => (
        <motion.div key={e.to} variants={horizontal ? undefined : { i: { opacity: 0, y: 34 }, a: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EXPO } } }} className={horizontal ? "inline-block" : undefined}>
        <NavLink to={e.to} end={e.to === "/"} onClick={surClic} className="group relative block">
          {({ isActive }) =>
            horizontal ? (
              <span className={cn("relative inline-flex items-baseline gap-1.5 py-2 text-[11.5px] font-semibold tracking-[0.14em] uppercase transition-colors", isActive ? "text-forest-900" : "text-sand-600 hover:text-forest-900")}>
                <span className="font-display text-[13px] tracking-normal text-gold-600 normal-case italic">{deuxChiffres(i + 1)}</span>
                {e.court ?? e.label}
                {e.badge === "messages" && aValider > 0 && <span className="text-gold-600">({aValider})</span>}
                {isActive && <motion.span layoutId="filet-sommaire" className="absolute inset-x-0 -bottom-px h-[2px] bg-gold-500" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
              </span>
            ) : (
              <span className="flex items-baseline gap-4 border-b border-sand-300 py-3">
                <span className="w-7 shrink-0 font-display text-[15px] text-gold-600 italic">{deuxChiffres(i + 1)}</span>
                <span className={cn("flex-1 font-display text-[34px] leading-[1.02] transition-colors", isActive ? "text-forest-900 italic" : "text-forest-900/85 group-hover:italic")}>{e.label}</span>
                {e.badge === "messages" && aValider > 0 && <span className="text-[12px] font-semibold tracking-[0.14em] text-gold-600 uppercase">{aValider} à lire</span>}
              </span>
            )
          }
        </NavLink>
        </motion.div>
      ))}
    </nav>
  );
}

export function Shell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, fermer } = useSession();
  const compteurs = useCompteurs();
  const [menu, setMenu] = useState(false);
  const [notifs, setNotifs] = useState(false);
  const defile = useDefile(170);
  useVieDuShell();

  useEffect(() => setMenu(false), [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menu]);

  const verrouiller = () => {
    fermer();
    navigate("/");
  };
  const edition = `N° ${numeroSemaine()} · ${new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date())}`;

  return (
    <div className="min-h-dvh bg-cream text-forest-900">
      {/* Bandeau compact (téléphone, et ordinateur une fois la une passée) */}
      <header
        className={cn(
          "sticky top-0 z-30 border-b border-forest-900 bg-cream/95 backdrop-blur-sm transition-transform duration-300 lg:fixed lg:inset-x-0",
          defile ? "lg:translate-y-0" : "lg:-translate-y-full",
        )}
      >
        <div className="safe-top" />
        <div className="mx-auto flex h-14 max-w-[1180px] items-center gap-3 px-4 lg:px-10">
          <button onClick={() => setMenu(true)} className="text-[11px] font-semibold tracking-[0.2em] uppercase lg:hidden" aria-label="Ouvrir le sommaire">
            Sommaire
          </button>
          <NavLink to="/" className="font-display text-[24px] leading-none whitespace-nowrap max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2">
            Maison <em>Corvel</em>
          </NavLink>
          <span className="hidden min-w-0 flex-1 truncate text-center font-display text-[17px] text-sand-600 italic lg:block">{titrePage(location.pathname)}</span>
          <div className="ml-auto flex items-center gap-4">
            <Avis nombre={compteurs.notifications_non_lues} surClic={() => setNotifs(true)} />
            {session && (
              <button onClick={verrouiller} className="hidden text-[11px] font-semibold tracking-[0.18em] text-sand-600 uppercase hover:text-forest-900 lg:inline">
                Verrouiller
              </button>
            )}
          </div>
        </div>
      </header>

      {/* La une (ordinateur) */}
      <div className="mx-auto hidden max-w-[1180px] px-10 pt-6 lg:block">
        <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.2em] text-forest-900 uppercase">
          <span className="first-letter:uppercase">Rennes — {jourLong(new Date())}</span>
          <span className="flex items-center gap-6">
            <span className="text-sand-600">{edition}</span>
            <Avis nombre={compteurs.notifications_non_lues} surClic={() => setNotifs(true)} />
            {session && (
              <span className="flex items-center gap-3">
                <span className="text-sand-600">
                  {session.agent.prenom} {session.agent.nom}
                </span>
                <button onClick={verrouiller} className="text-sand-600 hover:text-gold-600">
                  Verrouiller
                </button>
              </span>
            )}
          </span>
        </div>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EXPO }} className="mt-4 border-y-[3px] border-double border-forest-900 py-3 text-center">
          <NavLink to="/" className="font-display text-[84px] leading-[0.9] tracking-[-0.02em] text-forest-900">
            Maison <em>Corvel</em>
          </NavLink>
          <div className="mt-1 font-display text-[17px] text-sand-600 italic">Le bon bien, au bon moment — l'édition de l'agence</div>
        </motion.div>
        <div className="border-b border-forest-900">
          <Sommaire aValider={compteurs.messages_a_valider} horizontal />
        </div>
      </div>

      {/* Sommaire plein écran (téléphone) */}
      <AnimatePresence>
        {menu && (
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: EXPO }}
            className="fixed inset-0 z-50 overflow-y-auto bg-cream px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:hidden"
          >
            <div className="flex h-12 items-center justify-between border-b border-forest-900">
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase">Sommaire · {edition}</span>
              <button onClick={() => setMenu(false)} className="text-[11px] font-semibold tracking-[0.2em] uppercase">
                Fermer
              </button>
            </div>
            <motion.div initial="i" animate="a" variants={{ a: { transition: { staggerChildren: 0.045, delayChildren: 0.18 } } }}>
              <Sommaire aValider={compteurs.messages_a_valider} surClic={() => setMenu(false)} />
            </motion.div>
            {session && (
              <div className="mt-8 flex items-center justify-between text-[12px] text-sand-600">
                <span>
                  Signé <em className="font-display text-[16px] text-forest-900">{session.agent.prenom} {session.agent.nom}</em>
                </span>
                <button onClick={verrouiller} className="text-[11px] font-semibold tracking-[0.18em] uppercase">
                  Verrouiller
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <PanneauNotifications ouvert={notifs} surFermer={() => setNotifs(false)} />

      <main className="relative mx-auto max-w-[1180px] overflow-x-clip px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-10">
        {/* Filet vermillon qui court à chaque changement de rubrique */}
        <motion.span
          key={`filet-${location.pathname}`}
          className="pointer-events-none absolute inset-x-4 top-0 block h-[2px] origin-left bg-gold-500 sm:inset-x-6 lg:inset-x-10"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: 0 }}
          transition={{ scaleX: { duration: 0.7, ease: EXPO }, opacity: { delay: 0.6, duration: 0.5 } }}
        />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit">
            <OutletFige />
          </motion.div>
        </AnimatePresence>
        <footer className="mt-20 flex items-center justify-between border-t border-forest-900 pt-3 text-[10.5px] font-semibold tracking-[0.2em] text-sand-600 uppercase">
          <span>Maison Corvel · Rennes</span>
          <span className="font-display text-[13px] tracking-normal normal-case italic">Fin de la rubrique</span>
        </footer>
      </main>
    </div>
  );
}
