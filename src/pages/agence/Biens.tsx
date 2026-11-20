import { useMemo, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, BedDouble, Ruler, Telescope } from "lucide-react";
import { useEtat } from "@/demo/store";
import { agentParId } from "@/demo/selecteurs";
import { EntetePage, PhotoBien, Puce } from "@/components/corvel/Elements";
import { AvatarInitiales } from "@/components/common/Avatar";
import { loyer, prix, surface } from "@/lib/format";
import { EASE } from "@/lib/motion";
import type { Bien } from "@/lib/types";
import { cn } from "@/lib/utils";

const ONGLETS = [
  { v: "mandats", l: "Mandats" },
  { v: "annonces", l: "Annonces repérées" },
  { v: "locations", l: "Locations" },
] as const;

export const STATUT_BIEN: Record<Bien["statut"], { l: string; c: string }> = {
  disponible: { l: "Disponible", c: "bg-white/90 text-forest-900" },
  sous_offre: { l: "Sous offre", c: "bg-gold-500 text-forest-950" },
  compromis: { l: "Compromis signé", c: "bg-forest-800 text-cream" },
  vendu: { l: "Vendu", c: "bg-forest-800 text-cream" },
  loue: { l: "Loué", c: "bg-forest-800 text-cream" },
};

export const DPE_COULEURS: Record<string, string> = {
  A: "#2E8B57",
  B: "#5DAA5A",
  C: "#A8C545",
  D: "#E8D33F",
  E: "#F0A73A",
  F: "#E8743B",
  G: "#D6453D",
};

export function CarteBien({ b, index }: { b: Bien; index: number }) {
  const etat = useEtat();
  const agent = agentParId(etat, b.agent_id);
  const ext = b.exterieurs[0];
  const S = STATUT_BIEN[b.statut];
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ delay: Math.min(index, 8) * 0.05, duration: 0.4, ease: EASE }}
    >
      <Link to={`/biens/${b.id}`} className="c-carte group block overflow-hidden rounded-panneau border border-sand-200/80 bg-white shadow-soft transition hover:shadow-lift">
        <PhotoBien code={b.photos[0]} className="aspect-[4/3]" tailles="(max-width: 768px) 100vw, 400px">
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className={cn("rounded-full px-2.5 py-1 text-[11.5px] font-bold shadow-soft backdrop-blur", S.c)}>{S.l}</span>
            {b.demo_ajout && <Puce ton="or">Nouveau</Puce>}
          </div>
          <span
            className="absolute top-3 right-3 grid size-7 place-items-center rounded-lg text-[12px] font-bold text-white shadow-soft"
            style={{ background: DPE_COULEURS[b.dpe] ?? "#968D7F" }}
            title={`DPE ${b.dpe}`}
          >
            {b.dpe}
          </span>
          <div className="absolute inset-x-0 bottom-0 p-3.5">
            <div className="font-display text-[24px] leading-none text-white tabular drop-shadow">{b.transaction === "location" ? loyer(b.prix) : prix(b.prix)}</div>
          </div>
        </PhotoBien>
        <div className="p-4">
          <h3 className="line-clamp-1 font-display text-[18px] text-forest-900">{b.titre}</h3>
          <div className="mt-1 flex items-center gap-1 text-[13px] text-sand-600">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{b.quartier}</span>
          </div>
          <div className="mt-3 flex items-center gap-3 text-[13px] text-sand-700">
            <span className="inline-flex items-center gap-1">
              <Ruler className="size-3.5 text-sand-500" /> {surface(b.surface)}
            </span>
            <span className="inline-flex items-center gap-1">
              <BedDouble className="size-3.5 text-sand-500" /> {b.chambres || "Studio"}
              {b.chambres ? " ch." : ""}
            </span>
            {ext && <span className="truncate">{ext.type.charAt(0).toUpperCase() + ext.type.slice(1)}</span>}
            <span className="ml-auto">
              {b.origine === "annonce" ? (
                <span className="inline-flex items-center gap-1 text-[12px] text-gold-800">
                  <Telescope className="size-3.5" /> {b.source_annonce?.includes("particulier") ? "Particulier" : "Inter-agences"}
                </span>
              ) : (
                <AvatarInitiales prenom={agent.prenom} nom={agent.nom} couleur={agent.couleur} taille="xs" />
              )}
            </span>
          </div>
        </div>
      </Link>
    </motion.li>
  );
}

export default function Biens() {
  const etat = useEtat();
  const [onglet, setOnglet] = useState<(typeof ONGLETS)[number]["v"]>("mandats");
  const [type, setType] = useState<"tous" | "maison" | "appartement">("tous");
  const filtres = useMemo(() => {
    const parOnglet = (b: Bien) =>
      onglet === "mandats" ? b.origine === "mandat" && b.transaction === "vente" : onglet === "annonces" ? b.origine === "annonce" : b.transaction === "location";
    return etat.biens.filter(parOnglet).filter((b) => type === "tous" || b.type === type);
  }, [etat.biens, onglet, type]);
  const nb = (v: (typeof ONGLETS)[number]["v"]) =>
    etat.biens.filter((b) => (v === "mandats" ? b.origine === "mandat" && b.transaction === "vente" : v === "annonces" ? b.origine === "annonce" : b.transaction === "location")).length;

  return (
    <div>
      <EntetePage
        surtitre="Biens"
        titre="Le portefeuille de l'agence"
        sousTitre="Nos mandats, les annonces repérées (particuliers et fichier inter-agences) et les locations. L'IA les compare tous à vos acheteurs."
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="-mx-4 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:px-0">
          <div className="flex w-fit rounded-full bg-sand-100 p-1">
            {ONGLETS.map((o) => (
              <button key={o.v} onClick={() => setOnglet(o.v)} className={cn("relative rounded-full px-4 py-1.5 text-[13.5px] font-semibold whitespace-nowrap", onglet === o.v ? "text-forest-900" : "text-sand-600")}>
                {onglet === o.v && <motion.span layoutId="onglet-biens" className="absolute inset-0 rounded-full bg-white shadow-soft" />}
                <span className="relative">
                  {o.l} <span className="tabular text-sand-500">{nb(o.v)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-1.5">
          {(["tous", "maison", "appartement"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={cn("rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition", type === t ? "border-forest-800 bg-forest-800 text-cream" : "border-sand-200 bg-white text-sand-700")}
            >
              {t === "tous" ? "Tous" : t === "maison" ? "Maisons" : "Appartements"}
            </button>
          ))}
        </div>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtres.map((b, i) => (
            <CarteBien key={b.id} b={b} index={i} />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
