// Atelier : l'accueil en deux temps. À gauche les chiffres, à droite une grande photo légendée.
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CompteurAnime, PhotoBien } from "@/components/corvel/Primitives";
import { prix, prixCourt } from "@/lib/format";
import { cn } from "@/lib/utils";
import { minutesDepuisHeurePile, prochaineHeure, useAccueil } from "../commun";
import { DOUX } from "./Elements";

export function Hero({ compact = false }: { compact?: boolean }) {
  const { c, enAttente } = useAccueil();
  const une = enAttente[0];
  const suivants = enAttente.slice(1, 5);
  return (
    <section className={cn("grid grid-cols-1 gap-x-12 gap-y-8", !compact && "lg:grid-cols-12")}>
      {/* les chiffres */}
      <div className={cn("min-w-0", !compact && "lg:col-span-5 lg:pt-2")}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="flex items-center gap-2 text-[12.5px] text-sand-500">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold-500 opacity-60" />
            <span className="relative inline-flex size-1.5 rounded-full bg-gold-500" />
          </span>
          Recherche automatique · il y a {minutesDepuisHeurePile()} min
        </motion.div>

        <div className="mt-5 flex items-end gap-4">
          <CompteurAnime valeur={c.biens_trouves} duree={1.4} className="text-[112px] leading-[0.78] font-extralight tracking-[-0.07em] text-forest-900 sm:text-[136px]" />
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8, ease: DOUX }} className="pb-1.5 text-[22px] leading-[1.15] tracking-[-0.03em] text-forest-900 sm:text-[25px]">
            biens trouvés
            <br />
            <span className="text-sand-500">pour vos acheteurs</span>
          </motion.p>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.8, ease: DOUX }} className="mt-8 border-t border-sand-200 pt-6">
          <div className="flex items-baseline gap-3">
            <span className="text-[44px] leading-none font-light tracking-[-0.05em] text-forest-900 tabular">{c.messages_a_valider}</span>
            <span className="text-[15px] leading-snug text-sand-600">messages rédigés attendent votre relecture. Rien ne part sans votre accord.</span>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link to="/validation" className="group inline-flex h-11 items-center gap-2 rounded-full bg-forest-900 pr-4 pl-5 text-[14px] font-medium text-white transition-colors duration-300 hover:bg-gold-600">
              Relire et valider
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={1.8} />
            </Link>
            {!compact && <span className="text-[12.5px] text-sand-500">Toutes les heures · prochaine à {prochaineHeure()}</span>}
          </div>
        </motion.div>

        {!compact && suivants.length > 0 && (
          <motion.ul initial="i" animate="a" variants={{ a: { transition: { staggerChildren: 0.06, delayChildren: 0.6 } } }} className="mt-8 grid grid-cols-4 gap-2.5">
            {suivants.map(({ bien, client }) => (
              <motion.li key={bien.id} variants={{ i: { opacity: 0, y: 8 }, a: { opacity: 1, y: 0, transition: { duration: 0.6, ease: DOUX } } }}>
                <Link to={client ? `/acheteurs/${client.id}` : "/validation"} className="group block">
                  <PhotoBien code={bien.photos[0]} className="aspect-square rounded-xl" tailles="120px" />
                  <div className="mt-1.5 text-[12px] text-forest-900 tabular">{prixCourt(bien.prix)}</div>
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </div>
      {/* la photo */}
      {une && !compact && (
        <motion.figure initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }} className="min-w-0 lg:col-span-7">
          <Link to={une.client ? `/acheteurs/${une.client.id}` : "/validation"} className="group block">
            <div className="overflow-hidden rounded-2xl">
              <motion.div initial={{ scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: DOUX }}>
                <PhotoBien code={une.bien.photos[0]} className="aspect-[5/4] lg:aspect-[4/3]" tailles="(max-width: 1024px) 100vw, 720px" priorite />
              </motion.div>
            </div>
            <figcaption className="mt-3 flex items-baseline justify-between gap-4 text-[13px]">
              <span className="min-w-0 truncate text-forest-900">
                {une.bien.titre}
                <span className="text-sand-500"> — {une.bien.quartier.split(" – ")[0]}</span>
              </span>
              <span className="shrink-0 text-forest-900 tabular">{prix(une.bien.prix)}</span>
            </figcaption>
            {une.client && <div className="mt-0.5 text-[13px] text-sand-500">Proposé à {une.client.nom_affiche}</div>}
          </Link>
        </motion.figure>
      )}

    </section>
  );
}
