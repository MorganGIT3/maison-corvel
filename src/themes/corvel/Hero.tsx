// Design d'origine : bloc d'accueil « 12 biens trouvés · 5 messages à valider ».
import { useMemo } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight, Radar, Send } from "lucide-react";
import { useEtat } from "@/demo/store";
import { compteurs } from "@/demo/selecteurs";
import { CompteurAnime, PhotoBien } from "@/components/corvel/Primitives";
import { prixCourt } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function prochaineHeure() {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  const h = Number(new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hourCycle: "h23", timeZone: "Europe/Paris" }).formatToParts(d).find((p) => p.type === "hour")?.value ?? d.getHours());
  return `${h} h`;
}

function minutesDepuisHeurePile() {
  return Math.max(2, new Date().getMinutes());
}

export function Hero({ compact = false }: { compact?: boolean }) {
  const etat = useEtat();
  const c = useMemo(() => compteurs(etat), [etat]);
  const enAttente = useMemo(
    () =>
      etat.messages
        .filter((m) => m.statut === "a_valider")
        .map((m) => etat.biens.find((b) => b.id === m.bien_id))
        .filter(Boolean)
        .slice(0, 6),
    [etat],
  );
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="relative overflow-hidden rounded-panneau bg-forest-800 text-cream shadow-[0_30px_60px_-30px_rgb(14_28_22/0.75)]"
    >
      <div className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-gold-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-10 size-72 rounded-full bg-forest-500/30 blur-3xl" />
      <div className="grain pointer-events-none absolute inset-0 opacity-40" />
      <div className={cn("relative grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:p-9", compact && "lg:p-8")}>
        <div>
          <div className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.16em] text-gold-300 uppercase">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold-400 opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-gold-400" />
            </span>
            Recherche IA · il y a {minutesDepuisHeurePile()} min
          </div>
          <div className="mt-4 flex items-end gap-3">
            <CompteurAnime valeur={c.biens_trouves} className="font-display text-[72px] leading-[0.82] font-light text-cream sm:text-[88px]" />
            <div className="pb-1 font-display text-[22px] leading-[1.1] text-cream/95 sm:text-[26px]">
              biens trouvés
              <br />
              <span className="text-cream/70">pour vos acheteurs</span>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-3 border-t border-cream/15 pt-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold-500 font-display text-[26px] text-forest-950 shadow-glow">
              <CompteurAnime valeur={c.messages_a_valider} duree={0.8} />
            </span>
            <div className="min-w-0">
              <div className="font-display text-[20px] leading-tight text-cream">messages à valider</div>
              <div className="text-[13px] text-cream/60">Rédigés par l'IA, rien ne part sans votre clic.</div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link
              to="/validation"
              className="group inline-flex h-12 items-center gap-2 rounded-2xl bg-gold-500 px-5 text-[15px] font-semibold text-forest-950 shadow-glow transition hover:bg-gold-400 active:scale-[0.98]"
            >
              Valider les messages
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            {!compact && (
              <span className="inline-flex h-12 items-center gap-2 rounded-2xl border border-cream/15 px-4 text-[13px] text-cream/75">
                <Radar className="size-4 text-gold-300" />
                Toutes les heures, même le dimanche · prochaine à {prochaineHeure()}
              </span>
            )}
          </div>
        </div>

        {/* Les biens des messages en attente */}
        <div className="relative -mx-5 min-w-0 sm:mx-0">
          <div className="flex snap-x gap-3 overflow-x-auto px-5 pb-1 no-scrollbar sm:px-0 lg:grid lg:grid-cols-3 lg:overflow-visible">
            {enAttente.map((b, i) => (
              <motion.div
                key={b!.id}
                initial={{ opacity: 0, y: 18, rotate: i % 2 ? 2 : -2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ delay: 0.25 + i * 0.08, duration: 0.5, ease: EASE }}
                className={cn("w-[138px] shrink-0 snap-start sm:w-[150px] lg:w-auto", i >= 3 && "lg:hidden")}
              >
                <PhotoBien code={b!.photos[0]} className="aspect-[3/4] rounded-2xl ring-1 ring-cream/10" tailles="160px" priorite>
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-2.5">
                    <div className="font-display text-[15px] leading-none text-cream tabular">{prixCourt(b!.prix)}</div>
                    <div className="mt-1 truncate text-[11px] text-cream/70">{b!.quartier.split(" – ")[0]}</div>
                  </div>
                  <span className="absolute top-2 left-2 grid size-6 place-items-center rounded-full bg-gold-500 text-forest-950">
                    <Send className="size-3" />
                  </span>
                </PhotoBien>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
