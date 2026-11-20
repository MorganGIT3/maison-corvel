// Nuit : l'accueil comme une affiche de cinéma. Photo au crépuscule, chiffre en lumière, biens en pellicule.
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { CompteurAnime, PhotoBien } from "@/components/corvel/Primitives";
import { prixCourt } from "@/lib/format";
import { cn } from "@/lib/utils";
import { minutesDepuisHeurePile, prochaineHeure, useAccueil } from "../commun";

const EXPO = [0.16, 1, 0.3, 1] as const;

export function Hero({ compact = false }: { compact?: boolean }) {
  const { c, enAttente } = useAccueil();
  const fond = enAttente[0]?.bien.photos[0] ?? "E14";
  return (
    <section className="relative overflow-hidden rounded-panneau border border-white/10 bg-[#0B0A08]">
      {/* fond : la photo au ralenti */}
      <motion.div className="absolute inset-0" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 3.2, ease: EXPO }}>
        <PhotoBien code={fond} className="size-full !bg-transparent" tailles="100vw" zoom={false} priorite />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A08] via-[#0B0A08]/80 to-[#0B0A08]/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0A08]/90 via-[#0B0A08]/40 to-transparent" />
      <motion.div
        className="pointer-events-none absolute -top-40 -left-20 size-[520px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(214,189,141,0.20), transparent 65%)" }}
        animate={{ x: [0, 60, 0], y: [0, 30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className={cn("relative grid grid-cols-1 gap-8 p-6 pt-8 sm:p-9", !compact && "lg:grid-cols-[1fr_1.1fr] lg:items-end lg:p-12")}>
        <div className="min-w-0">
          <motion.div
            initial={{ opacity: 0, letterSpacing: "0.7em" }}
            animate={{ opacity: 1, letterSpacing: "0.38em" }}
            transition={{ duration: 1.4, ease: EXPO }}
            className="flex items-center gap-3 text-[10px] font-medium text-gold-400 uppercase"
          >
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold-400 opacity-70" />
              <span className="relative inline-flex size-1.5 rounded-full bg-gold-400" />
            </span>
            Veille · il y a {minutesDepuisHeurePile()} min
          </motion.div>

          <div className="mt-6 flex items-end gap-4">
            <CompteurAnime
              valeur={c.biens_trouves}
              duree={1.8}
              className="nuit-dore font-display text-[120px] leading-[0.75] font-light sm:text-[150px]"
            />
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 1, ease: EXPO }}
              className="pb-2 font-display text-[26px] leading-[1.05] font-light text-white sm:text-[32px]"
            >
              biens trouvés
              <br />
              <em className="text-white/60">pour vos acheteurs</em>
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 1, ease: EXPO }}
            className="mt-8 flex flex-wrap items-center gap-4 border-t border-white/10 pt-6"
          >
            <div className="flex items-center gap-3">
              <span className="font-display text-[46px] leading-none font-light text-white tabular">{String(c.messages_a_valider).padStart(2, "0")}</span>
              <span className="text-[12px] leading-snug font-light tracking-[0.04em] text-white/70">
                messages rédigés
                <br />
                attendent votre accord
              </span>
            </div>
            <Link to="/validation" className="nuit-bouton-or group ml-auto inline-flex h-12 items-center gap-2 rounded-full px-6 text-[13px] font-medium tracking-[0.12em] uppercase">
              Valider
              <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </motion.div>
          {!compact && <p className="mt-4 text-[12px] font-light tracking-[0.06em] text-white/45">Recherche automatique toutes les heures · prochaine à {prochaineHeure()}</p>}
        </div>

        {/* la pellicule */}
        {enAttente.length > 0 && (
          <div className="relative -mx-6 min-w-0 sm:-mx-9 lg:mx-0">
            <div className="flex snap-x gap-3 overflow-x-auto px-6 pb-1 no-scrollbar sm:px-9 lg:px-0">
              {enAttente.slice(0, compact ? 4 : 6).map(({ bien, client }, i) => (
                <motion.div
                  key={bien.id}
                  initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.5 + i * 0.12, duration: 1.1, ease: EXPO }}
                  className="w-[150px] shrink-0 snap-start sm:w-[170px]"
                >
                  <Link to={client ? `/acheteurs/${client.id}` : "/validation"} className="group block">
                    <PhotoBien code={bien.photos[0]} className="aspect-[3/4] rounded-2xl ring-1 ring-white/10 transition duration-700 group-hover:ring-gold-400/50" tailles="180px" priorite>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-3">
                        <div className="font-display text-[20px] leading-none text-white tabular">{prixCourt(bien.prix)}</div>
                        <div className="mt-1 truncate text-[10.5px] tracking-[0.08em] text-white/60 uppercase">{bien.quartier.split(" – ")[0]}</div>
                      </div>
                    </PhotoBien>
                    {client && <div className="mt-2 truncate text-[12px] font-light text-white/55">pour {client.nom_affiche}</div>}
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
