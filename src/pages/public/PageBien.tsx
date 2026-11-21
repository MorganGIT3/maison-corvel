import { lazy, Suspense, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarClock, Ruler, BedDouble, Trees, MapPin, Phone, ChevronLeft, ChevronRight, Expand, LoaderCircle } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { CocheAnimee, PhotoBien, Puce } from "@/components/corvel/Elements";
import { Galerie } from "@/components/corvel/Galerie";
import { AvatarInitiales } from "@/components/common/Avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useEtat } from "@/demo/store";
import { agentParId } from "@/demo/selecteurs";
import { creerRdv, creneauxLibres, notifier } from "@/demo/actions";
import { formatCreneau } from "@/demo/ia/chat";
import { attendre } from "@/demo/flux";
import { distanceM, minutesAPied } from "@/demo/geo";
import { loyer, prix, prixCourt, surface } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { IconeIA } from "@/components/corvel/Elements";

const CartePoint = lazy(() => import("@/components/corvel/CartePoint"));

export default function PageBien() {
  const { jeton } = useParams();
  const [params] = useSearchParams();
  const etat = useEtat();
  const b = etat.biens.find((x) => x.id === jeton);
  const [photo, setPhoto] = useState(0);
  const [galerie, setGalerie] = useState<number | null>(null);
  const [visite, setVisite] = useState(false);
  const [creneau, setCreneau] = useState<{ debut: string; fin: string } | null>(null);
  const [etape, setEtape] = useState<"choix" | "envoi" | "ok">("choix");
  const correspondance = useMemo(() => {
    if (!b) return undefined;
    const pour = params.get("pour");
    const liste = etat.correspondances.filter((c) => c.bien_id === b.id).sort((x, y) => y.note - x.note);
    return liste.find((c) => c.acheteur_id === pour) ?? liste[0];
  }, [etat.correspondances, b, params]);
  const acheteur = etat.clients.find((c) => c.id === correspondance?.acheteur_id);
  const [contact, setContact] = useState({ nom: acheteur?.nom_affiche ?? "", telephone: acheteur?.telephone ?? "" });

  if (!b) {
    return (
      <PublicShell>
        <div className="py-24 text-center text-sand-600">Ce bien n'est plus disponible.</div>
      </PublicShell>
    );
  }
  const agent = agentParId(etat, b.agent_id);
  const creneaux = creneauxLibres(b.agent_id, 6, 1);
  const lieux = (acheteur?.recherche?.lieux ?? []).map((l) => ({ nom: l.nom, lat: l.lat, lng: l.lng, detail: `${minutesAPied(distanceM(b, l))} min à pied` }));
  const ext = b.exterieurs[0];

  const reserver = async () => {
    if (!creneau) return;
    setEtape("envoi");
    await attendre(900);
    creerRdv({
      type: "visite",
      titre: `Visite · ${b.titre}`,
      debut: creneau.debut,
      fin: creneau.fin,
      agent_id: b.agent_id,
      bien_id: b.id,
      client_id: acheteur?.id,
      contact_nom: contact.nom || acheteur?.nom_affiche,
      contact_telephone: contact.telephone,
      lieu: b.adresse,
      statut: "prevu",
      source: "page_bien",
    });
    notifier({ type: "visite", titre: `Visite réservée par ${contact.nom || "un acheteur"}`, corps: `${b.titre} · ${formatCreneau(creneau.debut)} · depuis l'e-mail`, lien: "/agenda", image: b.photos[0] });
    setEtape("ok");
  };

  return (
    <PublicShell sansPied>
      <div className="mx-auto max-w-5xl pb-32">
        {/* Galerie */}
        <div className="relative sm:px-6 sm:pt-6">
          <div className="relative aspect-[4/3.4] overflow-hidden bg-sand-200 sm:aspect-[16/9] sm:rounded-panneau">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={photo}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="absolute inset-0"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, i) => {
                  if (i.offset.x < -60) setPhoto((p) => (p + 1) % b.photos.length);
                  else if (i.offset.x > 60) setPhoto((p) => (p - 1 + b.photos.length) % b.photos.length);
                }}
              >
                <PhotoBien code={b.photos[photo]} className="size-full" tailles="(max-width: 640px) 100vw, 1000px" zoom={false} priorite />
              </motion.div>
            </AnimatePresence>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
            <button onClick={() => setPhoto((p) => (p - 1 + b.photos.length) % b.photos.length)} className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-forest-900 shadow-soft backdrop-blur" aria-label="Photo précédente">
              <ChevronLeft className="size-5" />
            </button>
            <button onClick={() => setPhoto((p) => (p + 1) % b.photos.length)} className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-forest-900 shadow-soft backdrop-blur" aria-label="Photo suivante">
              <ChevronRight className="size-5" />
            </button>
            <button onClick={() => setGalerie(photo)} className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[12.5px] font-medium text-white backdrop-blur">
              <Expand className="size-3.5" /> {photo + 1} / {b.photos.length}
            </button>
            <div className="absolute bottom-3 left-3 flex gap-1.5">
              {b.photos.map((_, i) => (
                <span key={i} className={cn("h-1.5 rounded-full transition-all", i === photo ? "w-6 bg-white" : "w-1.5 bg-white/50")} />
              ))}
            </div>
          </div>
        </div>

        <div className="px-4 pt-6 sm:px-6">
          <div className="text-[12px] font-semibold tracking-[0.16em] text-gold-700 uppercase">{b.quartier} · Rennes</div>
          <h1 className="mt-1.5 text-[30px] leading-[1.08] font-normal text-forest-900 sm:text-[42px]">{b.titre}</h1>
          <div className="mt-3 font-display text-[34px] leading-none text-forest-900 tabular">{b.transaction === "location" ? loyer(b.prix) : prix(b.prix)}</div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Puce icone={<Ruler className="size-3.5" />}>{surface(b.surface)}</Puce>
            <Puce icone={<BedDouble className="size-3.5" />}>
              {b.pieces} pièces · {b.chambres} ch.
            </Puce>
            {ext && <Puce icone={<Trees className="size-3.5" />}>{`${ext.type.charAt(0).toUpperCase() + ext.type.slice(1)}${ext.surface ? ` ${ext.surface} m²` : ""}`}</Puce>}
            <Puce>DPE {b.dpe}</Puce>
          </div>

          {correspondance && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5, ease: EASE }} className="mt-6 rounded-panneau border border-gold-300/70 bg-gradient-to-br from-gold-50 to-white p-5 shadow-glow">
              <div className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.14em] text-gold-700 uppercase">
                <IconeIA className="size-3.5" /> Pourquoi ce bien pour vous{acheteur ? `, ${acheteur.prenom}` : ""}
              </div>
              <p className="mt-2 text-[16px] leading-relaxed text-forest-950 text-pretty">{correspondance.pourquoi}</p>
            </motion.div>
          )}

          <p className="mt-6 text-[16px] leading-relaxed text-forest-950 text-pretty">{b.description}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {b.atouts.map((a) => (
              <Puce key={a} ton="or">
                {a}
              </Puce>
            ))}
          </div>

          <div className="mt-7 h-[300px] overflow-hidden rounded-panneau border border-sand-200">
            <Suspense fallback={<div className="size-full animate-pulse bg-sand-100" />}>
              <CartePoint lat={b.lat} lng={b.lng} label={prixCourt(b.prix)} lieux={lieux} />
            </Suspense>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[13px] text-sand-600">
            <MapPin className="size-3.5" /> {b.adresse.replace(/^\d+\s*/, "")}, {b.quartier}
          </div>

          <div className="c-carte mt-7 flex items-center gap-3 rounded-3xl border border-sand-200 bg-white p-4">
            <AvatarInitiales prenom={agent.prenom} nom={agent.nom} couleur={agent.couleur} taille="lg" />
            <div className="min-w-0 flex-1">
              <div className="font-display text-[18px] text-forest-900">
                {agent.prenom} {agent.nom}
              </div>
              <div className="text-[13px] text-sand-600">{agent.role}</div>
            </div>
            <a href={`tel:${agent.telephone.replace(/\s/g, "")}`} className="grid size-11 place-items-center rounded-full bg-forest-50 text-forest-800" aria-label="Appeler">
              <Phone className="size-5" />
            </a>
          </div>
        </div>
      </div>

      {/* Barre « Je veux visiter » */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-sand-200 bg-cream/90 px-4 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="font-display text-[22px] leading-none text-forest-900 tabular">{b.transaction === "location" ? loyer(b.prix) : prixCourt(b.prix)}</div>
            <div className="mt-0.5 truncate text-[12px] text-sand-600">{b.titre}</div>
          </div>
          <Button onClick={() => setVisite(true)} className="h-[52px] rounded-2xl bg-forest-800 px-6 text-[15.5px] shadow-[0_14px_28px_-14px_rgb(31_58_46/0.85)] hover:bg-forest-700">
            <CalendarClock className="size-5 text-gold-300" /> Je veux visiter
          </Button>
        </div>
      </div>

      <Sheet open={visite} onOpenChange={setVisite}>
        <SheetContent side="bottom" className="mx-auto max-h-[92dvh] max-w-xl gap-0 overflow-y-auto rounded-t-panneau border-0 bg-cream px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <SheetTitle className="sr-only">Réserver une visite</SheetTitle>
          <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-sand-300" />
          {etape === "ok" && creneau ? (
            <div className="flex flex-col items-center py-6 text-center">
              <CocheAnimee taille={84} />
              <div className="mt-5 font-display text-[26px] text-forest-900">C'est réservé</div>
              <p className="mt-1 text-[15px] text-sand-700">
                {agent.prenom} vous attend {formatCreneau(creneau.debut)}
                <br />
                {b.adresse}, Rennes
              </p>
            </div>
          ) : (
            <>
              <div className="font-display text-[24px] text-forest-900">Choisissez votre créneau</div>
              <p className="mt-1 text-[14px] text-sand-600">Avec {agent.prenom} {agent.nom}, directement sur place.</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {creneaux.map((c) => {
                  const actif = creneau?.debut === c.debut;
                  return (
                    <button
                      key={c.debut}
                      onClick={() => setCreneau(c)}
                      className={cn("rounded-2xl border px-3 py-3 text-left transition", actif ? "border-forest-800 bg-forest-800 text-cream" : "border-sand-200 bg-white text-forest-900")}
                    >
                      <div className="text-[13.5px] font-semibold first-letter:uppercase">{formatCreneau(c.debut).split(" à ")[0]}</div>
                      <div className={cn("text-[13px]", actif ? "text-gold-300" : "text-sand-600")}>à {formatCreneau(c.debut).split(" à ")[1]}</div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 space-y-2">
                <Input value={contact.nom} onChange={(e) => setContact({ ...contact, nom: e.target.value })} placeholder="Votre nom" className="h-12 rounded-2xl bg-white text-[15px]" />
                <Input value={contact.telephone} onChange={(e) => setContact({ ...contact, telephone: e.target.value })} placeholder="Votre téléphone" inputMode="tel" className="h-12 rounded-2xl bg-white text-[15px]" />
              </div>
              <Button onClick={reserver} disabled={!creneau || etape === "envoi"} className="mt-4 h-[52px] w-full rounded-2xl bg-forest-800 text-[15.5px] hover:bg-forest-700">
                {etape === "envoi" ? <LoaderCircle className="size-5 animate-spin" /> : <CalendarClock className="size-5" />}
                Confirmer la visite
              </Button>
            </>
          )}
        </SheetContent>
      </Sheet>
      <Galerie photos={b.photos} index={galerie} surFermer={() => setGalerie(null)} titre={b.titre} />
    </PublicShell>
  );
}
