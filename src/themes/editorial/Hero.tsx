// Éditorial : la une du jour. Le chiffre fait le titre, les biens sont des figures légendées.
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CompteurAnime, PhotoBien } from "@/components/corvel/Primitives";
import { prixCourt } from "@/lib/format";
import { cn } from "@/lib/utils";
import { minutesDepuisHeurePile, prochaineHeure, useAccueil } from "../commun";
import { TitreRevele } from "./Elements";

const EXPO = [0.16, 1, 0.3, 1] as const;

export function Hero({ compact = false }: { compact?: boolean }) {
  const { c, enAttente } = useAccueil();
  const figures = enAttente.slice(0, compact ? 2 : 3);
  return (
    <section className="relative">
      <div className="flex items-center justify-between border-y border-forest-900 py-1.5 text-[10.5px] font-semibold tracking-[0.22em] text-forest-900 uppercase">
        <span>À la une</span>
        <span className="flex items-center gap-2">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold-500 opacity-70" />
            <span className="relative inline-flex size-1.5 rounded-full bg-gold-500" />
          </span>
          Recherche · il y a {minutesDepuisHeurePile()} min
        </span>
      </div>

      <div className={cn("grid grid-cols-1 gap-8 pt-6", !compact && "lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:pt-8")}>
        <div className="min-w-0">
          <div className="flex items-start gap-4 sm:gap-6">
            <CompteurAnime valeur={c.biens_trouves} className="font-display text-[132px] leading-[0.74] text-forest-900 sm:text-[180px] lg:text-[210px]" />
            <h2 className="pt-2 font-display text-[29px] leading-[1.02] text-forest-900 sm:text-[40px] lg:text-[46px]">
              <TitreRevele texte="biens trouvés" />
              <br />
              <em className="text-sand-600">
                <TitreRevele texte="pour vos acheteurs." delai={0.15} />
              </em>
            </h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8, ease: EXPO }}
            className="mt-7 max-w-xl text-[16.5px] leading-[1.6] text-sand-800 first-letter:float-left first-letter:mt-1 first-letter:mr-2.5 first-letter:font-display first-letter:text-[62px] first-letter:leading-[0.78] first-letter:text-forest-900"
          >
            Toutes les heures, la recherche passe au crible chaque nouvelle annonce de Rennes et la compare aux projets de vos acheteurs.{" "}
            <strong className="font-semibold text-forest-900">
              {c.messages_a_valider} message{c.messages_a_valider > 1 ? "s" : ""} attende{c.messages_a_valider > 1 ? "nt" : ""} votre relecture
            </strong>{" "}
            : rédigés par l'IA, ils ne partent qu'avec votre signature.
          </motion.p>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55, duration: 0.6 }} className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              to="/validation"
              className="group inline-flex h-12 items-center gap-3 bg-forest-900 px-5 text-[12px] font-semibold tracking-[0.16em] text-cream uppercase transition-colors hover:bg-gold-500"
            >
              Lire et valider les {c.messages_a_valider} messages
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
            {!compact && (
              <span className="font-display text-[16px] text-sand-600 italic">Prochaine recherche à {prochaineHeure()}, même le dimanche.</span>
            )}
          </motion.div>
        </div>

        {figures.length > 0 && (
          <div className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-6">
            {figures.map(({ bien, client }, i) => (
              <motion.figure
                key={bien.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + i * 0.12, duration: 0.9, ease: EXPO }}
                className={cn("min-w-0", i === 0 && "col-span-2")}
              >
                <Link to={client ? `/acheteurs/${client.id}` : "/validation"} className="group block">
                  <motion.div initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} transition={{ delay: 0.3 + i * 0.12, duration: 1.1, ease: EXPO }}>
                    <PhotoBien code={bien.photos[0]} className={cn(i === 0 ? "aspect-[16/10]" : "aspect-[4/5]")} tailles={i === 0 ? "(max-width: 1024px) 100vw, 560px" : "280px"} priorite />
                  </motion.div>
                  <figcaption className="mt-2 border-t border-sand-300 pt-2 text-[13px] leading-snug text-sand-700">
                    <span className="mr-1.5 text-[10px] font-semibold tracking-[0.18em] text-gold-600 uppercase">Fig. {i + 1}</span>
                    <span className="font-display text-[16px] text-forest-900 italic">{bien.titre}</span>
                    <span className="block text-[12.5px] text-sand-600">
                      {bien.quartier.split(" – ")[0]} · {prixCourt(bien.prix)}
                      {client ? ` — pour ${client.nom_affiche}` : ""}
                    </span>
                  </figcaption>
                </Link>
              </motion.figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
