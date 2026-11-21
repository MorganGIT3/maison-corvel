// Doux : l'accueil en blocs de couleur, une maison dessinée, des photos qu'on fait défiler du pouce.
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight, Clock3, Search } from "lucide-react";
import { CompteurAnime, PhotoBien } from "@/components/corvel/Primitives";
import { prixCourt } from "@/lib/format";
import { cn } from "@/lib/utils";
import { minutesDepuisHeurePile, prochaineHeure, useAccueil } from "../commun";
import { PASTELS } from "./couleurs";

const RESSORT = { type: "spring", stiffness: 260, damping: 22 } as const;

/** Une maison dessinée au trait, qui se trace à l'arrivée. */
export function MaisonDessinee({ className }: { className?: string }) {
  const trait = { initial: { pathLength: 0 }, animate: { pathLength: 1 } };
  return (
    <svg viewBox="0 0 200 160" className={className} fill="none" stroke="#2B1E16" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.circle cx="158" cy="38" r="16" fill="#FFC94D" stroke="none" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...RESSORT, delay: 0.5 }} />
      <motion.path d="M30 78 L92 30 L154 78" {...trait} transition={{ duration: 0.9, delay: 0.2 }} />
      <motion.path d="M42 70 V138 H142 V70" {...trait} transition={{ duration: 0.9, delay: 0.45 }} />
      <motion.path d="M120 52 V34 H134 V63" {...trait} transition={{ duration: 0.5, delay: 0.7 }} />
      <motion.path d="M80 138 V108 a12 12 0 0 1 24 0 V138" fill="#F2703A" {...trait} transition={{ duration: 0.6, delay: 0.85 }} />
      <motion.rect x="54" y="86" width="18" height="18" rx="3" fill="#FFF7EE" {...trait} transition={{ duration: 0.5, delay: 1 }} />
      <motion.rect x="112" y="86" width="18" height="18" rx="3" fill="#FFF7EE" {...trait} transition={{ duration: 0.5, delay: 1.05 }} />
      <motion.path d="M10 138 H190" strokeDasharray="2 9" {...trait} transition={{ duration: 0.8, delay: 1.1 }} />
    </svg>
  );
}

export function Hero({ compact = false }: { compact?: boolean }) {
  const { c, enAttente } = useAccueil();
  return (
    <section className={cn("grid grid-cols-2 gap-3", !compact && "lg:grid-cols-4 lg:gap-4")}>
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={RESSORT}
        className={cn("relative col-span-2 overflow-hidden rounded-panneau bg-[#FFF0BF] p-6 pb-7", !compact && "lg:row-span-2 lg:p-8")}
      >
        <MaisonDessinee className="pointer-events-none absolute -right-3 -bottom-2 w-[46%] max-w-[260px] opacity-95" />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[12.5px] font-bold text-[#8A6700]">
          <Search className="size-3.5" strokeWidth={2.6} /> Recherche il y a {minutesDepuisHeurePile()} min
        </span>
        <div className="relative mt-4">
          <CompteurAnime valeur={c.biens_trouves} className="font-display text-[112px] leading-[0.78] font-extrabold tracking-[-0.06em] text-forest-900 sm:text-[140px]" />
          <div className="mt-2 max-w-[60%] font-display text-[24px] leading-[1.02] font-bold tracking-[-0.03em] text-forest-900 sm:text-[28px]">biens trouvés pour vos acheteurs</div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...RESSORT, delay: 0.08 }} className="relative flex flex-col overflow-hidden rounded-panneau bg-[#FFE3D3] p-5">
        <span className="font-display text-[64px] leading-[0.8] font-extrabold tracking-[-0.05em] text-[#C8501F] tabular">{c.messages_a_valider}</span>
        <span className="mt-2 text-[15px] leading-tight font-bold text-forest-900">messages prêts à partir</span>
        <Link to="/validation" className="doux-bouton mt-auto flex h-11 items-center justify-center gap-1.5 rounded-full bg-forest-900 pt-px text-[14px] font-bold text-white">
          Valider <ArrowRight className="size-4" strokeWidth={2.6} />
        </Link>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...RESSORT, delay: 0.14 }} className="relative flex flex-col overflow-hidden rounded-panneau bg-[#E3EDD8] p-5">
        <motion.span animate={{ rotate: 360 }} transition={{ duration: 12, repeat: Infinity, ease: "linear" }} className="grid size-11 place-items-center rounded-2xl bg-white/70 text-[#4A7639]">
          <Clock3 className="size-5" strokeWidth={2.4} />
        </motion.span>
        <span className="mt-auto pt-4 text-[15px] leading-tight font-bold text-forest-900">Toutes les heures, même le dimanche</span>
        <span className="mt-1 text-[13px] font-semibold text-[#4A7639]">Prochaine à {prochaineHeure()}</span>
      </motion.div>

      {!compact && enAttente.length > 0 && (
        <div className="relative col-span-2 -mx-4 lg:col-span-2 lg:mx-0">
          <div className="flex snap-x gap-3 overflow-x-auto px-4 pt-2 pb-3 no-scrollbar lg:px-0">
            {enAttente.map(({ bien, client }, i) => (
              <motion.div
                key={bien.id}
                initial={{ opacity: 0, y: 40, rotate: i % 2 ? 6 : -6 }}
                animate={{ opacity: 1, y: 0, rotate: i % 2 ? 1.5 : -1.5 }}
                whileHover={{ rotate: 0, y: -4 }}
                transition={{ ...RESSORT, delay: 0.2 + i * 0.06 }}
                className="w-[148px] shrink-0 snap-start"
              >
                <Link to={client ? `/acheteurs/${client.id}` : "/validation"} className="block rounded-[26px] p-1.5 shadow-soft" style={{ background: PASTELS[i % PASTELS.length] }}>
                  <PhotoBien code={bien.photos[0]} className="aspect-square rounded-[20px]" tailles="160px" priorite />
                  <div className="px-1.5 pt-2 pb-1">
                    <div className="font-display text-[18px] leading-none font-extrabold tracking-[-0.03em] text-forest-900 tabular">{prixCourt(bien.prix)}</div>
                    <div className="mt-1 truncate text-[12px] font-semibold text-forest-900/60">{client ? `pour ${client.prenom ?? client.nom_affiche}` : bien.quartier}</div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
