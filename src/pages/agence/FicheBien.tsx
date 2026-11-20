import { lazy, Suspense, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { motion } from "framer-motion";
import { ArrowLeft, Images, Ruler, BedDouble, Bath, Building, Trees, Car, Zap, CalendarRange, ExternalLink, Telescope, KeyRound, Eye } from "lucide-react";
import { useEtat } from "@/demo/store";
import { agentParId } from "@/demo/selecteurs";
import { AnneauNote, Carte, PhotoBien, Puce, TitreSection } from "@/components/corvel/Elements";
import { Galerie } from "@/components/corvel/Galerie";
import { AvatarClient, AvatarInitiales } from "@/components/common/Avatar";
import { Button } from "@/components/ui/button";
import { dateHeure, loyer, nombre, prix, prixCourt, prixM2, surface } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { STATUT_BIEN } from "./Biens";
import { cn } from "@/lib/utils";

const CartePoint = lazy(() => import("@/components/corvel/CartePoint"));

export default function FicheBien() {
  const { id } = useParams();
  const etat = useEtat();
  const b = etat.biens.find((x) => x.id === id);
  const [galerie, setGalerie] = useState<number | null>(null);
  const acheteurs = useMemo(
    () =>
      etat.correspondances
        .filter((c) => c.bien_id === id && c.note >= 50)
        .sort((a, z) => z.note - a.note)
        .slice(0, 6)
        .map((c) => ({ c, a: etat.clients.find((x) => x.id === c.acheteur_id)! })),
    [etat, id],
  );
  if (!b) {
    return (
      <div className="py-20 text-center text-sand-600">
        Bien introuvable. <Link to="/biens" className="text-forest-800 underline">Retour</Link>
      </div>
    );
  }
  const agent = agentParId(etat, b.agent_id);
  const vendeur = etat.clients.find((c) => c.id === b.vendeur_id);
  const visites = etat.rdv.filter((r) => r.bien_id === b.id && r.type === "visite").sort((x, y) => y.debut.localeCompare(x.debut));
  const ext = b.exterieurs[0];
  const caract = [
    { i: Ruler, l: "Surface", v: surface(b.surface) },
    { i: BedDouble, l: "Pièces", v: `${b.pieces} p. · ${b.chambres} ch.` },
    { i: Bath, l: "Salles d'eau", v: String(b.salles_de_bain) },
    { i: Building, l: b.type === "maison" ? "Terrain" : "Étage", v: b.type === "maison" ? (b.terrain ? surface(b.terrain) : "—") : `${b.etage === 0 ? "RDC" : `${b.etage}e`}${b.etages_immeuble ? ` / ${b.etages_immeuble}` : ""}${b.ascenseur ? " · ascenseur" : ""}` },
    { i: Trees, l: "Extérieur", v: ext ? `${ext.type.charAt(0).toUpperCase() + ext.type.slice(1)}${ext.surface ? ` ${ext.surface} m²` : ""}${ext.orientation ? ` · ${ext.orientation}` : ""}` : "Aucun" },
    { i: Car, l: "Stationnement", v: b.stationnement ?? "—" },
    { i: CalendarRange, l: "Construction", v: b.annee ? String(b.annee) : "—" },
    { i: Zap, l: "Énergie", v: `DPE ${b.dpe}${b.ges ? ` · GES ${b.ges}` : ""}` },
  ];

  return (
    <div>
      <Link to="/biens" className="mb-4 inline-flex items-center gap-1.5 text-[14px] text-sand-600 transition hover:text-forest-900">
        <ArrowLeft className="size-4" /> Biens
      </Link>

      {/* Galerie */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }} className="grid grid-cols-1 gap-2 sm:grid-cols-4 sm:grid-rows-2">
        <button onClick={() => setGalerie(0)} className="relative sm:col-span-3 sm:row-span-2">
          <PhotoBien code={b.photos[0]} className="aspect-[4/3] rounded-panneau sm:aspect-auto sm:h-full sm:min-h-[420px]" tailles="(max-width: 640px) 100vw, 900px" priorite>
            <div className="absolute top-3 left-3 flex gap-1.5">
              <span className={cn("rounded-full px-2.5 py-1 text-[11.5px] font-bold shadow-soft backdrop-blur", STATUT_BIEN[b.statut].c)}>{STATUT_BIEN[b.statut].l}</span>
              {b.origine === "annonce" && (
                <Puce ton="blanc" icone={<Telescope className="size-3" />}>
                  {b.source_annonce}
                </Puce>
              )}
            </div>
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[12.5px] font-medium text-white backdrop-blur sm:hidden">
              <Images className="size-3.5" /> {b.photos.length} photos
            </span>
          </PhotoBien>
        </button>
        {b.photos.slice(1, 3).map((p, i) => (
          <button key={p} onClick={() => setGalerie(i + 1)} className="relative hidden sm:block">
            <PhotoBien code={p} className="h-full min-h-[204px] rounded-[22px]" tailles="300px">
              {i === 1 && b.photos.length > 3 && (
                <span className="absolute inset-0 grid place-items-center bg-black/35 font-display text-[22px] text-white">+{b.photos.length - 3}</span>
              )}
            </PhotoBien>
          </button>
        ))}
      </motion.div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="text-[12px] font-semibold tracking-[0.14em] text-gold-700 uppercase">
                {b.reference} · {b.quartier}
              </div>
              <h1 className="mt-1 text-[28px] leading-[1.1] font-normal text-forest-900 sm:text-[36px]">{b.titre}</h1>
              <p className="mt-2 text-[15px] text-sand-600">{b.adresse}, Rennes</p>
            </div>
            <div className="shrink-0 sm:text-right">
              <div className="font-display text-[34px] leading-none text-forest-900 tabular">{b.transaction === "location" ? loyer(b.prix) : prix(b.prix)}</div>
              {b.transaction === "vente" && <div className="mt-1.5 text-[13px] text-sand-500 tabular">{prixM2(b.prix, b.surface)}</div>}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {caract.map(({ i: I, l, v }) => (
              <div key={l} className="c-carte rounded-2xl border border-sand-200/80 bg-white p-3">
                <I className="size-4 text-forest-700" />
                <div className="mt-2 text-[11px] font-semibold tracking-[0.06em] text-sand-500 uppercase">{l}</div>
                <div className="text-[13.5px] font-medium text-forest-900">{v}</div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {b.atouts.map((a) => (
              <Puce key={a} ton="or">
                {a}
              </Puce>
            ))}
          </div>
          <p className="mt-5 text-[15.5px] leading-relaxed text-forest-950 text-pretty">{b.description}</p>

          <div className="mt-6 h-[300px] overflow-hidden rounded-panneau border border-sand-200/80">
            <Suspense fallback={<div className="size-full animate-pulse bg-sand-100" />}>
              <CartePoint lat={b.lat} lng={b.lng} label={prixCourt(b.prix)} />
            </Suspense>
          </div>
        </div>

        <div className="space-y-5">
          <Carte className="p-5">
            <div className="flex items-center gap-3">
              <AvatarInitiales prenom={agent.prenom} nom={agent.nom} couleur={agent.couleur} taille="lg" />
              <div className="min-w-0 flex-1">
                <div className="font-display text-[18px] text-forest-900">
                  {agent.prenom} {agent.nom}
                </div>
                <div className="text-[13px] text-sand-600">{b.origine === "mandat" ? `Mandat ${b.mandat_type?.toLowerCase() ?? ""} · ${b.vues} vues` : "Annonce suivie par"}</div>
              </div>
              <span className="inline-flex items-center gap-1 text-[12.5px] text-sand-500">
                <Eye className="size-3.5" /> {nombre(b.vues)}
              </span>
            </div>
            {vendeur && (
              <Link to={`/clients/${vendeur.id}`} className="mt-4 flex items-center gap-3 rounded-2xl bg-sand-50 p-3">
                <AvatarClient nom={vendeur.nom_affiche} taille="sm" />
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] text-sand-500">{vendeur.particulier ? "Vendeur particulier" : "Vendeur"}</div>
                  <div className="truncate text-[14px] font-semibold text-forest-900">{vendeur.nom_affiche}</div>
                </div>
              </Link>
            )}
            <Button asChild variant="outline" className="mt-4 h-11 w-full rounded-2xl border-sand-300">
              <a href={`/b/${b.id}`} target="_blank" rel="noreferrer">
                <ExternalLink className="size-4" /> Page envoyée au client
              </a>
            </Button>
          </Carte>

          {acheteurs.length > 0 && (
            <div>
              <TitreSection>Acheteurs correspondants</TitreSection>
              <Carte className="divide-y divide-sand-200 p-0">
                {acheteurs.map(({ c, a }) => (
                  <Link key={c.id} to={`/acheteurs/${a.id}`} className="flex items-center gap-3 px-4 py-3 transition hover:bg-sand-50">
                    <AvatarClient nom={a.nom_affiche} taille="md" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14.5px] font-semibold text-forest-900">{a.nom_affiche}</div>
                      <div className="line-clamp-1 text-[12.5px] text-sand-600">{c.points_forts.join(" · ")}</div>
                    </div>
                    <AnneauNote note={c.note} taille={42} epaisseur={4} />
                  </Link>
                ))}
              </Carte>
            </div>
          )}

          {visites.length > 0 && (
            <div>
              <TitreSection>Visites</TitreSection>
              <Carte className="divide-y divide-sand-200 p-0">
                {visites.map((v) => (
                  <Link key={v.id} to="/visites" className="flex items-center gap-3 px-4 py-3 transition hover:bg-sand-50">
                    <span className={cn("grid size-9 place-items-center rounded-xl", v.statut === "effectue" ? "bg-sand-100 text-sand-600" : "bg-forest-800 text-gold-300")}>
                      <KeyRound className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-medium text-forest-900">{v.contact_nom}</div>
                      <div className="text-[12.5px] text-sand-600">{dateHeure(v.debut)}</div>
                    </div>
                    {v.cr_statut === "envoye" && <Puce ton="foret">CR envoyé</Puce>}
                  </Link>
                ))}
              </Carte>
            </div>
          )}
        </div>
      </div>
      <Galerie photos={b.photos} index={galerie} surFermer={() => setGalerie(null)} titre={b.titre} />
    </div>
  );
}
