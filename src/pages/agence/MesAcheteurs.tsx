import { useMemo } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { useEtat } from "@/demo/store";
import { accordsClient, correspondancesAcheteur } from "@/demo/selecteurs";
import { AvatarClient } from "@/components/common/Avatar";
import { AnneauNote, BadgesAccord, PhotoBien } from "@/components/corvel/Elements";
import { prixCourt } from "@/lib/format";
import { elementVariants, listeVariants } from "@/lib/motion";
import { useSession } from "@/lib/session";
import type { Client } from "@/lib/types";
import { ui } from "@/themes";
import { IconeIA } from "@/components/corvel/Elements";

export function BlocAcheteursHero({ compact = false }: { compact?: boolean }) {
  const H = ui.Hero;
  return <H compact={compact} />;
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
              className="c-carte group block rounded-3xl border border-sand-200/80 bg-white p-4 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-lift"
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
                    <IconeIA className="size-3" /> Message prêt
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
