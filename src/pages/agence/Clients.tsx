import { useMemo, useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { Search, ChevronRight, ShieldOff } from "lucide-react";
import { useEtat } from "@/demo/store";
import { accordsClient, aUnAccord } from "@/demo/selecteurs";
import { AvatarClient } from "@/components/common/Avatar";
import { BadgesAccord, EntetePage, Puce } from "@/components/corvel/Elements";
import { Input } from "@/components/ui/input";
import { prixCourt } from "@/lib/format";
import { elementVariants, listeVariants } from "@/lib/motion";
import type { Client } from "@/lib/types";
import { cn } from "@/lib/utils";

const ONGLETS = [
  { v: "acheteur", l: "Acheteurs" },
  { v: "vendeur", l: "Vendeurs" },
  { v: "locataire", l: "Locataires" },
] as const;

export default function Clients() {
  const etat = useEtat();
  const [role, setRole] = useState<Client["role"]>("acheteur");
  const [q, setQ] = useState("");
  const liste = useMemo(
    () =>
      etat.clients
        .filter((c) => c.role === role)
        .filter((c) => !q || `${c.nom_affiche} ${c.email} ${c.telephone}`.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) => Number(aUnAccord(etat, a.id)) - Number(aUnAccord(etat, b.id)) || a.nom.localeCompare(b.nom)),
    [etat, role, q],
  );
  const nb = (r: Client["role"]) => etat.clients.filter((c) => c.role === r).length;

  const detail = (c: Client) => {
    if (c.role === "acheteur" && c.recherche) return `Recherche ${c.recherche.types.join(" ou ")} · jusqu'à ${prixCourt(c.recherche.budget_max)}`;
    if (c.role === "vendeur") {
      const b = etat.biens.find((x) => x.vendeur_id === c.id);
      return b ? `${b.titre}` : c.projet ?? c.source;
    }
    const b = etat.biens.find((x) => x.id === c.bien_ref);
    return b ? `Candidat · ${b.titre}` : c.source;
  };

  return (
    <div>
      <EntetePage
        surtitre="Clients"
        titre="Acheteurs, vendeurs, locataires"
        sousTitre="L'accord de contact de chaque personne est visible d'un coup d'œil. Sans accord, les boutons d'appel, de SMS et d'e-mail sont bloqués."
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-fit rounded-full bg-sand-100 p-1">
          {ONGLETS.map((o) => (
            <button key={o.v} onClick={() => setRole(o.v)} className={cn("relative rounded-full px-4 py-1.5 text-[13.5px] font-semibold", role === o.v ? "text-forest-900" : "text-sand-600")}>
              {role === o.v && <motion.span layoutId="onglet-clients" className="absolute inset-0 rounded-full bg-white shadow-soft" />}
              <span className="relative">
                {o.l} <span className="tabular text-sand-500">{nb(o.v)}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-sand-500" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un client" className="h-11 rounded-2xl bg-white pl-9" />
        </div>
      </div>

      <motion.ul key={role} variants={listeVariants(0.035)} initial="initial" animate="animate" className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
        {liste.map((c) => {
          const accords = accordsClient(etat, c.id);
          const sans = !aUnAccord(etat, c.id);
          return (
            <motion.li key={c.id} variants={elementVariants}>
              <Link
                to={c.role === "acheteur" ? `/clients/${c.id}` : `/clients/${c.id}`}
                className="c-carte group flex items-center gap-3 rounded-3xl border border-sand-200/80 bg-white p-3.5 shadow-soft transition hover:shadow-lift"
              >
                <AvatarClient nom={c.nom_affiche} taille="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-display text-[17px] text-forest-900">{c.nom_affiche}</span>
                    {c.particulier && <Puce className="!py-0.5 !text-[11px]">Particulier</Puce>}
                  </div>
                  <div className="truncate text-[13px] text-sand-600">{detail(c)}</div>
                  <div className="mt-1.5">
                    {sans ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-clay-200 bg-clay-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-clay-700">
                        <ShieldOff className="size-3" /> Aucun accord de contact
                      </span>
                    ) : (
                      <BadgesAccord accords={accords} />
                    )}
                  </div>
                </div>
                <ChevronRight className="size-4 shrink-0 text-sand-400 transition group-hover:translate-x-0.5" />
              </Link>
            </motion.li>
          );
        })}
      </motion.ul>
    </div>
  );
}
