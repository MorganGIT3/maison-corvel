import { useMemo } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Radar, ChevronRight, Send } from "lucide-react";
import { useEtat } from "@/demo/store";
import { accordsClient, compteurs, correspondancesAcheteur } from "@/demo/selecteurs";
import { AvatarClient } from "@/components/common/Avatar";
import { AnneauNote, BadgesAccord, CompteurAnime, PhotoBien } from "@/components/corvel/Elements";
import { prixCourt } from "@/lib/format";
import { EASE, elementVariants, listeVariants } from "@/lib/motion";
import { useSession } from "@/lib/session";
import type { Client } from "@/lib/types";
import { cn } from "@/lib/utils";

function prochaineHeure() {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  return `${new Intl.DateTimeFormat("fr-FR", { hour: "numeric", timeZone: "Europe/Paris" }).format(d).replace(/s?h$/, "")} h`;
}

function minutesDepuisHeurePile() {
  return Math.max(2, new Date().getMinutes());
}

export function BlocAcheteursHero({ compact = false }: { compact?: boolean }) {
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
      className="relative overflow-hidden rounded-[28px] bg-forest-800 text-cream shadow-[0_30px_60px_-30px_rgb(14_28_22/0.75)]"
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

function resumeRecherche(a: Client) {
  const r = a.recherche!;
  const type = r.types.length === 2 ? "Maison ou appart." : r.types[0] === "maison" ? "Maison" : "Appartement";
  const zone = r.zone.mode === "dessin" ? r.zone.libelle.split(",")[0] : r.zone.quartiers[0].split(" – ")[0] + (r.zone.quartiers.length > 1 ? ` +${r.zone.quartiers.length - 1}` : "");
  return `${type} · ${prixCourt(r.budget_max)} · ${zone}`;
}

export default function MesAcheteurs() {
  const etat = useEtat();
  const { session } = useSession();
  const acheteurs = useMemo(() => {
    return etat.clients
      .filter((c) => c.role === "acheteur")
      .map((a) => {
        const corr = correspondancesAcheteur(etat, a.id).filter((c) => c.statut !== "ecarte");
        const message = etat.messages.find((m) => m.client_id === a.id && m.statut === "a_valider");
        const trouves = corr.filter((c) => c.note >= 80 && c.statut !== "envoye").length;
        return { a, meilleure: corr[0], message, trouves, accords: accordsClient(etat, a.id) };
      })
      .sort((x, y) => Number(Boolean(y.message)) - Number(Boolean(x.message)) || (y.meilleure?.note ?? 0) - (x.meilleure?.note ?? 0));
  }, [etat]);

  return (
    <div>
      <div className="mb-4 hidden lg:block">
        <h1 className="text-[40px] leading-tight font-normal text-forest-900">
          Bonjour {session?.agent.prenom ?? ""}, <em className="font-normal text-gold-700">voici vos acheteurs.</em>
        </h1>
      </div>
      <p className="mb-4 text-[15px] text-sand-600 lg:hidden">
        Bonjour {session?.agent.prenom ?? ""}, <span className="text-forest-900">voici le point sur vos acheteurs.</span>
      </p>

      <BlocAcheteursHero />

      <div className="mt-9 mb-4 flex items-end justify-between">
        <div>
          <h2 className="text-[24px] leading-tight font-normal text-forest-900 sm:text-[28px]">Vos acheteurs</h2>
          <p className="mt-1 text-sm text-sand-600">{acheteurs.length} recherches actives, comparées à chaque nouveau bien.</p>
        </div>
      </div>

      <motion.ul variants={listeVariants(0.05, 0.1)} initial="initial" animate="animate" className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {acheteurs.map(({ a, meilleure, message, trouves, accords }) => (
          <motion.li key={a.id} variants={elementVariants}>
            <Link
              to={`/acheteurs/${a.id}`}
              className="group block rounded-3xl border border-sand-200/80 bg-white p-4 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className="flex items-start gap-3">
                <AvatarClient nom={a.nom_affiche} taille="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-display text-[18px] leading-tight text-forest-900">{a.nom_affiche}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[13px] text-sand-600">{resumeRecherche(a)}</div>
                </div>
              </div>

              {meilleure && (
                <div className="mt-3.5 flex items-center gap-3 rounded-2xl bg-sand-50 p-2 pr-3">
                  <PhotoBien code={meilleure.bien.photos[0]} className="size-14 shrink-0 rounded-xl" tailles="64px" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold tracking-[0.08em] text-sand-500 uppercase">Meilleur bien</div>
                    <div className="truncate text-[13.5px] font-medium text-forest-900">{meilleure.bien.titre}</div>
                    <div className="text-[12.5px] text-sand-600 tabular">{prixCourt(meilleure.bien.prix)}</div>
                  </div>
                  <AnneauNote note={meilleure.note} taille={44} epaisseur={4} />
                </div>
              )}

              <div className="mt-3 flex items-center justify-between gap-2">
                <BadgesAccord accords={accords} compact />
                {message ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold-500 px-2.5 py-1 text-[11.5px] font-bold text-forest-950">
                    <Sparkles className="size-3" /> Message prêt
                    <ChevronRight className="-mr-1 size-3.5" />
                  </span>
                ) : trouves > 0 ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-forest-50 px-2.5 py-1 text-[11.5px] font-semibold text-forest-800">
                    {trouves} bien{trouves > 1 ? "s" : ""} trouvé{trouves > 1 ? "s" : ""}
                    <ChevronRight className="-mr-1 size-3.5" />
                  </span>
                ) : (
                  <ChevronRight className="size-4 text-sand-400 transition group-hover:translate-x-0.5 group-hover:text-forest-800" />
                )}
              </div>
            </Link>
          </motion.li>
        ))}
      </motion.ul>
    </div>
  );
}
