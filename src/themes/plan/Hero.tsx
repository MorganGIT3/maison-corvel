// Plan : l'accueil en planche technique. Le chiffre est coté, les biens sont des vues numérotées.
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CompteurAnime, PhotoBien } from "@/components/corvel/Primitives";
import { prixCourt } from "@/lib/format";
import { cn } from "@/lib/utils";
import { deuxChiffres, minutesDepuisHeurePile, prochaineHeure, useAccueil } from "../commun";
import { Cote } from "./Elements";

const SEC = [0.2, 0, 0, 1] as const;

export function Hero({ compact = false }: { compact?: boolean }) {
  const { c, enAttente } = useAccueil();
  const vues = enAttente.slice(0, compact ? 2 : 3);
  return (
    <section className="c-carte relative border border-white/25 bg-[#0C3170]">
      <div className="flex items-center justify-between border-b border-white/20 px-4 py-2 font-mono text-[10.5px] tracking-[0.08em] text-forest-600 uppercase sm:px-6">
        <span>
          Fig. A — <span className="text-forest-900">Recherche automatique</span>
        </span>
        <span className="flex items-center gap-2">
          <motion.span className="block size-1.5 bg-gold-400" animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
          il y a {minutesDepuisHeurePile()} min
        </span>
      </div>

      <div className={cn("grid grid-cols-1 gap-8 p-5 sm:p-7", !compact && "lg:grid-cols-[1fr_1.15fr] lg:p-9")}>
        <div className="min-w-0">
          <div className="inline-flex flex-col">
            <div className="flex items-end gap-4">
              <CompteurAnime valeur={c.biens_trouves} duree={1.2} className="font-display text-[128px] leading-[0.8] font-semibold tracking-[-0.02em] text-forest-900 [font-stretch:125%] sm:text-[160px]" />
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.6 }}
                className="mb-2 font-note text-[28px] leading-[0.95] text-gold-400 -rotate-3"
              >
                biens
                <br />
                trouvés !
              </motion.p>
            </div>
            <Cote texte="pour vos acheteurs" className="mt-3" delai={0.4} />
          </div>

          <div className="mt-8 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 border-t border-white/20 pt-5">
            <span className="row-span-2 font-display text-[64px] leading-none font-semibold text-gold-400 [font-stretch:125%] tabular">{deuxChiffres(c.messages_a_valider)}</span>
            <span className="font-mono text-[11px] tracking-[0.06em] text-forest-600 uppercase">Messages rédigés</span>
            <span className="text-[15px] leading-snug text-forest-900">attendent votre visa avant de partir.</span>
          </div>
          <Link
            to="/validation"
            className="group mt-5 inline-flex h-12 items-center gap-3 bg-gold-400 px-5 font-mono text-[12.5px] font-semibold tracking-[0.08em] text-[#061B40] uppercase transition hover:bg-white"
          >
            Viser les {c.messages_a_valider} messages
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
          {!compact && <p className="mt-3 font-mono text-[10.5px] tracking-[0.06em] text-forest-500 uppercase">Relevé toutes les heures · prochain à {prochaineHeure()}</p>}
        </div>

        {vues.length > 0 && (
          <div className="grid min-w-0 grid-cols-2 gap-3">
            {vues.map(({ bien, client }, i) => (
              <motion.div
                key={bien.id}
                initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                transition={{ duration: 0.8, delay: 0.3 + i * 0.15, ease: SEC }}
                className={cn("min-w-0", i === 0 && "col-span-2")}
              >
                <Link to={client ? `/acheteurs/${client.id}` : "/validation"} className="group block border border-white/25 p-1.5 transition hover:border-gold-400/70">
                  <PhotoBien code={bien.photos[0]} className={i === 0 ? "aspect-[16/9]" : "aspect-[4/3]"} tailles="(max-width: 1024px) 100vw, 520px" priorite />
                  <div className="flex items-baseline justify-between gap-2 px-1 pt-1.5 font-mono text-[10.5px] tracking-[0.04em] uppercase">
                    <span className="text-forest-600">
                      Vue {deuxChiffres(i + 1)} · {bien.reference}
                    </span>
                    <span className="font-semibold text-gold-400">{prixCourt(bien.prix)}</span>
                  </div>
                  {client && <div className="truncate px-1 pb-0.5 font-note text-[18px] leading-tight text-forest-900">→ pour {client.nom_affiche}</div>}
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
