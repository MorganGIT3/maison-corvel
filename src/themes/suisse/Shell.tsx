// Suisse : un index numéroté à gauche, un bandeau d'informations qui défile, une barre d'onglets en texte seul.
import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { NAVIGATION, titrePage } from "@/lib/navigation";
import { useSession } from "@/lib/session";
import { pageVariants } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { PanneauNotifications } from "@/components/layout/PanneauNotifications";
import { OutletFige, useCompteurs, useVieDuShell } from "@/components/layout/commun";
import { deuxChiffres, prochaineHeure } from "../commun";
import { Logo } from "./Logo";

const SEC = [0.2, 0, 0, 1] as const;
const ONGLETS = ["/", "/biens", "/visites"];

function Horloge() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => {
    const i = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(i);
  }, []);
  return <span className="tabular">{new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(t)}</span>;
}

function Bandeau({ trouves, aValider }: { trouves: number; aValider: number }) {
  const texte = `Recherche automatique ■ ${trouves} biens trouvés pour vos acheteurs ■ ${aValider} messages à valider ■ Prochaine recherche à ${prochaineHeure()} ■ Rennes, 48,11° N 1,68° O ■ `;
  return (
    <div className="overflow-hidden border-b border-forest-900 bg-gold-500 text-white">
      <div className="suisse-defile flex w-max font-mono text-[10.5px] leading-6 tracking-[0.04em] whitespace-nowrap uppercase">
        <span className="pr-0">{texte.repeat(3)}</span>
        <span aria-hidden="true">{texte.repeat(3)}</span>
      </div>
    </div>
  );
}

function Index({ aValider, surClic, grand }: { aValider: number; surClic?: () => void; grand?: boolean }) {
  return (
    <nav aria-label="Index">
      {NAVIGATION.map((e, i) => (
        <NavLink key={e.to} to={e.to} end={e.to === "/"} onClick={surClic} className="group block">
          {({ isActive }) =>
            grand ? (
              <span className="flex items-baseline gap-3 border-b border-white/20 py-2.5">
                <span className={cn("w-7 font-mono text-[12px]", isActive ? "text-gold-500" : "text-white/40")}>{deuxChiffres(i + 1)}</span>
                <span className={cn("flex-1 font-display text-[34px] leading-[0.95] font-extrabold tracking-[-0.05em]", isActive ? "text-gold-500" : "text-white")}>{e.label}</span>
                {e.badge === "messages" && aValider > 0 && <span className="font-mono text-[12px] text-gold-500">{deuxChiffres(aValider)}</span>}
              </span>
            ) : (
              <span className={cn("relative flex items-center gap-3 border-b border-sand-200 py-2.5 pr-2 transition-colors", isActive ? "text-forest-900" : "text-sand-500 hover:text-forest-900")}>
                <span className="w-6 font-mono text-[11px]">{deuxChiffres(i + 1)}</span>
                <span className={cn("flex-1 text-[15px] tracking-[-0.02em]", isActive ? "font-bold" : "font-medium")}>{e.label}</span>
                {e.badge === "messages" && aValider > 0 && <span className="bg-gold-500 px-1.5 font-mono text-[11px] leading-5 text-white">{deuxChiffres(aValider)}</span>}
                {isActive && <motion.span layoutId="suisse-actif" className="absolute top-1/2 -left-4 size-2.5 -translate-y-1/2 bg-gold-500" transition={{ duration: 0.25, ease: SEC }} />}
              </span>
            )
          }
        </NavLink>
      ))}
    </nav>
  );
}

export function Shell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, fermer } = useSession();
  const compteurs = useCompteurs();
  const [index, setIndex] = useState(false);
  const [notifs, setNotifs] = useState(false);
  useVieDuShell();
  useEffect(() => setIndex(false), [location.pathname]);

  const verrouiller = () => {
    fermer();
    navigate("/");
  };

  return (
    <div className="min-h-dvh bg-white">
      {/* Index (ordinateur) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-forest-900 bg-white lg:flex">
        <div className="border-b border-forest-900 px-6 pt-7 pb-5">
          <NavLink to="/">
            <Logo />
          </NavLink>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pt-4 pb-6 no-scrollbar">
          <div className="mb-2 font-mono text-[10.5px] text-sand-500 uppercase">Index</div>
          <Index aValider={compteurs.messages_a_valider} />
        </div>
        {session && (
          <div className="border-t border-forest-900 px-6 py-4">
            <div className="font-mono text-[10.5px] text-sand-500 uppercase">Connecté·e</div>
            <div className="mt-1 text-[16px] font-bold tracking-[-0.02em] text-forest-900">
              {session.agent.prenom} {session.agent.nom}
            </div>
            <button onClick={verrouiller} className="mt-2 font-mono text-[11px] text-forest-900 uppercase underline-offset-4 hover:text-gold-500 hover:underline">
              Verrouiller →
            </button>
          </div>
        )}
      </aside>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-20 bg-white">
          <div className="safe-top" />
          <div className="flex h-14 items-center gap-3 border-b border-forest-900 px-4 sm:px-6 lg:px-10">
            <NavLink to="/" className="lg:hidden">
              <Logo compact />
            </NavLink>
            <div className="hidden min-w-0 flex-1 font-mono text-[11px] text-sand-600 uppercase lg:block">
              Corvel / <span className="text-forest-900">{titrePage(location.pathname)}</span>
            </div>
            <div className="ml-auto flex items-center gap-4 font-mono text-[11px] uppercase">
              <span className="hidden text-sand-600 sm:inline">
                <Horloge />
              </span>
              <button onClick={() => setNotifs(true)} className="flex items-center gap-1.5 text-forest-900 hover:text-gold-500" aria-label="Notifications">
                Avis
                <span className={cn("px-1.5 leading-5", compteurs.notifications_non_lues > 0 ? "bg-gold-500 text-white" : "bg-sand-100 text-sand-500")}>{deuxChiffres(compteurs.notifications_non_lues)}</span>
              </button>
            </div>
          </div>
          <Bandeau trouves={compteurs.biens_trouves} aValider={compteurs.messages_a_valider} />
        </header>

        <PanneauNotifications ouvert={notifs} surFermer={() => setNotifs(false)} />

        <main className="mx-auto max-w-[1320px] overflow-x-clip px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-16">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit">
              <OutletFige />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Onglets (téléphone) : du texte, rien que du texte */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-forest-900 bg-forest-900 pb-[env(safe-area-inset-bottom)] text-white lg:hidden" aria-label="Navigation principale">
        <div className="grid grid-cols-4">
          {NAVIGATION.filter((e) => ONGLETS.includes(e.to)).map((e) => (
            <NavLink key={e.to} to={e.to} end={e.to === "/"} className="relative">
              {({ isActive }) => (
                <span className={cn("flex h-14 flex-col justify-center px-3 text-[13px] leading-tight font-bold tracking-[-0.02em]", isActive ? "text-white" : "text-white/45")}>
                  {isActive && <motion.span layoutId="suisse-onglet" className="absolute inset-x-0 top-0 h-1 bg-gold-500" transition={{ duration: 0.25, ease: SEC }} />}
                  {e.court ?? e.label}
                  {e.badge === "messages" && compteurs.messages_a_valider > 0 && <span className="font-mono text-[10px] font-normal text-gold-500">{deuxChiffres(compteurs.messages_a_valider)} à valider</span>}
                </span>
              )}
            </NavLink>
          ))}
          <button onClick={() => setIndex(true)} className="flex h-14 flex-col justify-center border-l border-white/20 px-3 text-left text-[13px] font-bold tracking-[-0.02em]">
            Index
            <span className="font-mono text-[10px] font-normal text-white/50">11 rubriques</span>
          </button>
        </div>
      </nav>

      {/* Index plein écran (téléphone) */}
      <AnimatePresence>
        {index && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.35, ease: SEC }}
            className="fixed inset-0 z-50 overflow-y-auto bg-forest-900 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] text-white lg:hidden"
          >
            <div className="flex h-12 items-center justify-between border-b border-white/30">
              <span className="font-mono text-[11px] uppercase">Index — Corvel®</span>
              <button onClick={() => setIndex(false)} className="font-mono text-[11px] uppercase">
                Fermer ✕
              </button>
            </div>
            <div className="mt-2">
              <Index aValider={compteurs.messages_a_valider} grand surClic={() => setIndex(false)} />
            </div>
            {session && (
              <div className="mt-6 flex items-center justify-between font-mono text-[11px] uppercase">
                <span className="text-white/60">
                  {session.agent.prenom} {session.agent.nom}
                </span>
                <button onClick={verrouiller} className="text-gold-500">
                  Verrouiller →
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
