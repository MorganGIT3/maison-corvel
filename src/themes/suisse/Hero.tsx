// Suisse : l'accueil comme une affiche en grille. Gros chiffres, filets noirs, un seul rouge.
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CompteurAnime, PhotoBien } from "@/components/corvel/Primitives";
import { prix } from "@/lib/format";
import { cn } from "@/lib/utils";
import { deuxChiffres, minutesDepuisHeurePile, prochaineHeure, useAccueil } from "../commun";

const SEC = [0.2, 0, 0, 1] as const;

function Cellule({ children, className, delai = 0 }: { children: React.ReactNode; className?: string; delai?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: delai, ease: SEC }}
      className={cn("relative min-w-0 border-r border-b border-forest-900 p-4 sm:p-5", className)}
    >
      {children}
    </motion.div>
  );
}

const Etiquette = ({ children }: { children: React.ReactNode }) => <div className="font-mono text-[10.5px] tracking-[0.02em] text-sand-600 uppercase">{children}</div>;

export function Hero({ compact = false }: { compact?: boolean }) {
  const { c, enAttente } = useAccueil();
  const photos = enAttente.slice(0, compact ? 2 : 3);
  return (
    <section className="grid grid-cols-2 border-t border-l border-forest-900 bg-white lg:grid-cols-4">
      <Cellule className="col-span-2 lg:row-span-2">
        <Etiquette>01 — Recherche automatique · il y a {minutesDepuisHeurePile()} min</Etiquette>
        <div className="mt-3 flex items-end gap-3">
          <CompteurAnime valeur={c.biens_trouves} duree={0.9} className="font-display text-[140px] leading-[0.76] font-extrabold tracking-[-0.07em] text-forest-900 sm:text-[190px]" />
          <div className="pb-2 text-[20px] leading-[1.05] font-bold tracking-[-0.03em] text-forest-900 sm:text-[26px]">
            biens trouvés
            <br />
            pour vos acheteurs
          </div>
        </div>
      </Cellule>

      <Cellule className="col-span-2 bg-forest-900 text-white lg:col-span-1" delai={0.08}>
        <Etiquette>
          <span className="text-white/60">02 — À valider</span>
        </Etiquette>
        <div className="mt-2 font-display text-[88px] leading-[0.8] font-extrabold tracking-[-0.07em] text-gold-500 tabular">{deuxChiffres(c.messages_a_valider)}</div>
        <div className="mt-2 text-[15px] leading-tight font-semibold">messages rédigés par l'IA</div>
        <Link to="/validation" className="group mt-4 flex h-11 items-center justify-between bg-gold-500 px-3.5 text-[14px] font-bold text-white transition-colors hover:bg-white hover:text-forest-900">
          Valider
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </Cellule>

      <Cellule className="col-span-2 lg:col-span-1" delai={0.12}>
        <Etiquette>03 — Fréquence</Etiquette>
        <div className="mt-2 font-display text-[56px] leading-[0.85] font-extrabold tracking-[-0.06em] text-forest-900">
          60<span className="text-[0.42em] tracking-[-0.02em]"> min</span>
        </div>
        <div className="mt-2 font-mono text-[11px] text-sand-600 uppercase">Prochaine : {prochaineHeure()} · 7 j/7</div>
      </Cellule>

      {!compact &&
        photos.map(({ bien, client }, i) => (
          <Cellule key={bien.id} className={cn("p-0 sm:p-0", i === 0 ? "col-span-2" : "col-span-1", "lg:col-span-1")} delai={0.16 + i * 0.05}>
            <Link to={client ? `/acheteurs/${client.id}` : "/validation"} className="group block">
              <PhotoBien code={bien.photos[0]} className="aspect-[4/3]" tailles="(max-width: 1024px) 100vw, 320px" priorite />
              <div className="flex items-baseline justify-between gap-2 border-t border-forest-900 px-3 py-2">
                <span className="font-mono text-[10.5px] text-sand-600">{bien.reference}</span>
                <span className="text-[14px] font-bold tracking-[-0.02em] text-forest-900 tabular">{prix(bien.prix)}</span>
              </div>
              {client && <div className="truncate px-3 pb-2.5 text-[12.5px] font-medium text-sand-600">→ {client.nom_affiche}</div>}
            </Link>
          </Cellule>
        ))}
    </section>
  );
}
