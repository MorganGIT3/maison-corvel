import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mic, MicOff, Send, LoaderCircle, FileText, CalendarClock, ClipboardList, CircleCheck, PenLine, Wand } from "lucide-react";
import { toast } from "sonner";
import { useEtat, lireEtat } from "@/demo/store";
import { agentParId } from "@/demo/selecteurs";
import { enregistrerCompteRendu, enregistrerNotes, enregistrerPoint, envoyerAuVendeur, EnvoiBloque } from "@/demo/actions";
import { genererCompteRendu, visiteursPour } from "@/demo/ia/compte-rendu";
import { genererPointHebdo } from "@/demo/ia/point-hebdo";
import { lundiDe } from "@/demo/temps";
import { attendre, ecrire, vitesseAdaptee } from "@/demo/flux";
import { useDictee } from "@/lib/dictee";
import { Carte, CocheAnimee, EntetePage, IAEnTravail, PhotoBien, PointsIA, Puce } from "@/components/corvel/Elements";
import { AvatarInitiales } from "@/components/common/Avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { dateHeure, jourProche, heure, relatif } from "@/lib/format";
import { elementVariants, listeVariants } from "@/lib/motion";
import { useAgent } from "@/lib/session";
import { useOrdinateur } from "@/lib/hooks";
import type { Bien, RendezVous } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IconeIA } from "@/components/corvel/Elements";

const EXEMPLE = "Ils ont adoré la lumière du séjour et le jardin. Mais la cuisine est à refaire et le prix les fait hésiter. Ils veulent revenir samedi avec leurs parents.";

/** Ce que la dictée simulée « entend » : des notes crédibles pour le bien visité. */
const NOTES_DEMO: Record<string, string> = {
  "MC-2409": "Il a adoré la vue sur le parc et le double séjour. Il trouve la cuisine un peu petite et le prix au-dessus de son budget. Il veut revenir la semaine prochaine avec sa compagne avant de faire une offre.",
  "MC-2413": "Ils ont adoré le jardin et la grande pièce de vie. Les quatre chambres, c'est exactement ce qu'il leur faut. Le prix les fait un peu hésiter. Ils veulent revenir samedi avec leurs parents.",
};
function notesSecours(bien?: Bien) {
  if (bien && NOTES_DEMO[bien.id]) return NOTES_DEMO[bien.id];
  if (bien?.type === "appartement") return "Ils ont adoré la lumière du séjour et les volumes. Mais la cuisine est à refaire et le prix les fait hésiter. Ils veulent revenir samedi avec leurs parents.";
  return EXEMPLE;
}

function DicteeSheet({ rdv, ouvert, surFermer }: { rdv: RendezVous; ouvert: boolean; surFermer: () => void }) {
  const etat = useEtat();
  const agentConnecte = useAgent();
  const ordinateur = useOrdinateur();
  const bien = etat.biens.find((b) => b.id === rdv.bien_id);
  const vendeur = etat.clients.find((c) => c.id === bien?.vendeur_id);
  const { texte, setTexte, provisoire, ecoute, demarrer, arreter, erreur } = useDictee(rdv.notes_dictees ?? "", notesSecours(bien));
  const [phase, setPhase] = useState<"dictee" | "redaction" | "relecture" | "envoi" | "envoye">(rdv.compte_rendu ? "relecture" : "dictee");
  const [cr, setCr] = useState(rdv.compte_rendu ?? "");

  const rediger = async () => {
    if (ecoute) arreter();
    enregistrerNotes(rdv.id, texte);
    setPhase("redaction");
    setCr("");
    await attendre(1400);
    const r = lireEtat().rdv.find((x) => x.id === rdv.id)!;
    const t = genererCompteRendu({ notes: texte, rdv: r, bien, vendeur, agent: agentParId(etat, rdv.agent_id), visiteurs: visiteursPour(rdv, etat.clients.find((c) => c.id === rdv.client_id)) });
    await ecrire(t, (c) => setCr(c), { vitesse: vitesseAdaptee(t, 4, 7) });
    enregistrerCompteRendu(rdv.id, t);
    setPhase("relecture");
  };

  const envoyer = async () => {
    if (!vendeur || !bien) return;
    setPhase("envoi");
    try {
      await envoyerAuVendeur({ vendeurId: vendeur.id, bienId: bien.id, objet: `Compte rendu de visite · ${bien.titre}`, texte: cr, agentId: agentConnecte.id, rdvId: rdv.id });
      setPhase("envoye");
      setTimeout(() => {
        toast.success(`Compte rendu envoyé à ${vendeur.nom_affiche}`);
        surFermer();
      }, 1800);
    } catch (e) {
      setPhase("relecture");
      toast.error(e instanceof EnvoiBloque ? e.message : "Envoi impossible.");
    }
  };

  return (
    <Sheet open={ouvert} onOpenChange={(o) => !o && surFermer()}>
      <SheetContent side={ordinateur ? "right" : "bottom"} className={cn("gap-0 border-0 bg-cream p-0", ordinateur ? "w-[540px] max-w-[540px] sm:max-w-[540px]" : "h-[95dvh] rounded-t-panneau")}>
        <SheetTitle className="sr-only">Compte rendu de visite</SheetTitle>
        <div className="flex h-full flex-col">
          <div className="border-b border-sand-200 px-5 pt-5 pb-4">
            {!ordinateur && <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-sand-300" />}
            <div className="text-[11.5px] font-semibold tracking-[0.16em] text-gold-700 uppercase">Compte rendu de visite</div>
            <div className="mt-1 font-display text-[22px] leading-tight text-forest-900">{bien?.titre}</div>
            <div className="mt-1 text-[13px] text-sand-600">
              {dateHeure(rdv.debut)} · {rdv.contact_nom} {vendeur ? `· pour ${vendeur.nom_affiche}` : ""}
            </div>
          </div>
          <div className="relative flex-1 space-y-4 overflow-y-auto px-4 py-5">
            {phase === "dictee" && (
              <>
                <div className="text-center">
                  <p className="text-[14.5px] text-sand-700">Trois phrases suffisent : ce qui a plu, les réserves, la suite.</p>
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    onClick={ecoute ? arreter : demarrer}
                    className={cn(
                      "relative mx-auto mt-6 grid size-28 place-items-center rounded-full text-cream shadow-[0_24px_48px_-20px_rgb(31_58_46/0.8)] transition-colors",
                      ecoute ? "bg-clay-500" : "bg-forest-800",
                    )}
                    aria-label={ecoute ? "Arrêter la dictée" : "Dicter"}
                  >
                    {ecoute && (
                      <>
                        <motion.span className="absolute inset-0 rounded-full border-2 border-clay-400" animate={{ scale: [1, 1.5], opacity: [0.7, 0] }} transition={{ duration: 1.4, repeat: Infinity }} />
                        <motion.span className="absolute inset-0 rounded-full border-2 border-clay-300" animate={{ scale: [1, 1.8], opacity: [0.5, 0] }} transition={{ duration: 1.4, repeat: Infinity, delay: 0.45 }} />
                      </>
                    )}
                    {ecoute ? <MicOff className="size-10" /> : <Mic className="size-10" />}
                  </motion.button>
                  <div className="mt-3 text-[13.5px] font-semibold text-forest-900">{ecoute ? "Je vous écoute… touchez pour arrêter" : texte ? "Touchez pour compléter" : "Touchez pour dicter"}</div>
                  {erreur && <p className="mt-2 text-[13px] text-clay-600">{erreur}</p>}
                </div>
                <div className="c-carte rounded-3xl border border-sand-200 bg-white p-4">
                  <div className="mb-2 flex items-center justify-between text-[11.5px] font-semibold tracking-[0.12em] text-sand-500 uppercase">
                    Vos notes
                    {!texte && (
                      <button onClick={() => setTexte(notesSecours(bien))} className="text-[12px] font-medium tracking-normal text-gold-800 normal-case underline underline-offset-4">
                        Exemple
                      </button>
                    )}
                  </div>
                  {ecoute ? (
                    <p className="min-h-[120px] text-[16px] leading-relaxed text-forest-950">
                      {texte}
                      <span className="text-sand-400">{provisoire ? ` ${provisoire}` : ""}</span>
                      <span className="stream-caret" />
                    </p>
                  ) : (
                    <Textarea value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Ils ont aimé… Ils hésitent sur… Ils veulent…" className="min-h-[120px] border-0 bg-transparent p-0 text-[16px] leading-relaxed shadow-none focus-visible:ring-0" />
                  )}
                </div>
              </>
            )}

            {phase !== "dictee" && (
              <>
                {texte && (
                  <div className="rounded-2xl bg-sand-100 p-3.5 text-[13.5px] text-sand-700">
                    <div className="mb-1 text-[11px] font-semibold tracking-[0.12em] text-sand-500 uppercase">Dicté</div>« {texte} »
                  </div>
                )}
                <IAEnTravail actif={phase === "redaction"} className="rounded-panneau">
                  <div className="rounded-panneau bg-white p-5 shadow-soft">
                    <div className="mb-3 flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.14em] text-gold-700 uppercase">
                      <IconeIA className="size-3.5" /> {phase === "redaction" ? "L'IA rédige" : "Compte rendu pour le vendeur"}
                      {phase === "redaction" && <PointsIA />}
                    </div>
                    {phase === "relecture" ? (
                      <Textarea value={cr} onChange={(e) => setCr(e.target.value)} className="min-h-[340px] border-0 p-0 text-[14.5px] leading-relaxed shadow-none focus-visible:ring-0" />
                    ) : (
                      <div className={cn("min-h-[200px] text-[14.5px] leading-relaxed whitespace-pre-line text-forest-950", phase === "redaction" && "stream-caret")}>{cr}</div>
                    )}
                  </div>
                </IAEnTravail>
              </>
            )}
            <AnimatePresence>
              {phase === "envoye" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-10 grid place-items-center bg-cream/85 backdrop-blur-sm">
                  <div className="flex flex-col items-center">
                    <CocheAnimee taille={80} />
                    <div className="mt-4 font-display text-[24px] text-forest-900">Envoyé</div>
                    <div className="text-[14px] text-sand-600">à {vendeur?.nom_affiche}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="border-t border-sand-200 bg-white/70 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
            {phase === "dictee" ? (
              <Button onClick={rediger} disabled={texte.trim().length < 10} className="h-[52px] w-full rounded-2xl bg-forest-800 text-[15.5px] hover:bg-forest-700">
                <Wand className="size-5 text-gold-300" /> Rédiger le compte rendu
              </Button>
            ) : phase === "redaction" ? (
              <div className="flex h-[52px] items-center justify-center gap-2 text-[14px] text-sand-600">
                <PointsIA /> Rédaction en cours…
              </div>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setPhase("dictee")} disabled={phase !== "relecture"} className="c-carte h-12 flex-1 rounded-2xl border-sand-300 bg-white">
                  <PenLine className="size-4" /> Redicter
                </Button>
                <Button onClick={envoyer} disabled={phase !== "relecture" || !vendeur} className="h-12 flex-[1.5] rounded-2xl bg-forest-800 hover:bg-forest-700">
                  {phase === "envoi" ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
                  {vendeur ? "Valider et envoyer" : "Vendeur sans e-mail enregistré"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function PointSheet({ pointId, ouvert, surFermer }: { pointId: string; ouvert: boolean; surFermer: () => void }) {
  const etat = useEtat();
  const agentConnecte = useAgent();
  const ordinateur = useOrdinateur();
  const p = etat.points.find((x) => x.id === pointId)!;
  const bien = etat.biens.find((b) => b.id === p.bien_id)!;
  const vendeur = etat.clients.find((c) => c.id === bien.vendeur_id);
  const [texte, setTexte] = useState(p.contenu);
  const [envoi, setEnvoi] = useState(false);
  return (
    <Sheet open={ouvert} onOpenChange={(o) => !o && surFermer()}>
      <SheetContent side={ordinateur ? "right" : "bottom"} className={cn("gap-0 border-0 bg-cream p-0", ordinateur ? "w-[540px] max-w-[540px] sm:max-w-[540px]" : "h-[95dvh] rounded-t-panneau")}>
        <SheetTitle className="sr-only">Point de la semaine</SheetTitle>
        <div className="flex h-full flex-col">
          <div className="border-b border-sand-200 px-5 pt-5 pb-4">
            {!ordinateur && <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-sand-300" />}
            <div className="text-[11.5px] font-semibold tracking-[0.16em] text-gold-700 uppercase">Point de la semaine</div>
            <div className="mt-1 font-display text-[22px] leading-tight text-forest-900">{bien.titre}</div>
            <div className="mt-1 text-[13px] text-sand-600">{vendeur ? `Pour ${vendeur.nom_affiche}` : "Vendeur sans accord e-mail"}</div>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-5">
            <div className="rounded-panneau bg-white p-5 shadow-soft">
              <Textarea value={texte} onChange={(e) => setTexte(e.target.value)} className="min-h-[460px] border-0 p-0 text-[14.5px] leading-relaxed shadow-none focus-visible:ring-0" />
            </div>
          </div>
          <div className="border-t border-sand-200 bg-white/70 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
            <Button
              disabled={!vendeur || envoi || p.statut === "envoye"}
              onClick={async () => {
                if (!vendeur) return;
                setEnvoi(true);
                try {
                  await envoyerAuVendeur({ vendeurId: vendeur.id, bienId: bien.id, objet: `Le point de la semaine · ${bien.titre}`, texte, agentId: agentConnecte.id, pointId: p.id });
                  toast.success(`Point envoyé à ${vendeur.nom_affiche}`);
                  surFermer();
                } catch (e) {
                  toast.error(e instanceof EnvoiBloque ? e.message : "Envoi impossible.");
                } finally {
                  setEnvoi(false);
                }
              }}
              className="h-[52px] w-full rounded-2xl bg-forest-800 text-[15.5px] hover:bg-forest-700"
            >
              {envoi ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
              {p.statut === "envoye" ? "Déjà envoyé" : "Valider et envoyer au vendeur"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function Visites() {
  const etat = useEtat();
  const [vue, setVue] = useState<"passees" | "avenir" | "points">("passees");
  const [dictee, setDictee] = useState<RendezVous | null>(null);
  const [point, setPoint] = useState<string | null>(null);
  const [generation, setGeneration] = useState<string | null>(null);
  const visites = useMemo(() => etat.rdv.filter((r) => r.type === "visite"), [etat.rdv]);
  const maintenant = new Date().toISOString();
  const passees = visites.filter((v) => v.fin < maintenant).sort((a, b) => b.debut.localeCompare(a.debut));
  const avenir = visites.filter((v) => v.fin >= maintenant).sort((a, b) => a.debut.localeCompare(b.debut));
  const mandatsAvecVendeur = etat.biens.filter((b) => b.origine === "mandat" && b.transaction === "vente" && b.vendeur_id && b.statut === "disponible");

  const genererPoint = async (bienId: string) => {
    setGeneration(bienId);
    await attendre(1800);
    const e = lireEtat();
    const b = e.biens.find((x) => x.id === bienId)!;
    const lundi = lundiDe();
    const contenu = genererPointHebdo({
      bien: b,
      vendeur: e.clients.find((c) => c.id === b.vendeur_id),
      agent: agentParId(e, b.agent_id),
      visites: e.rdv.filter((r) => r.bien_id === bienId && r.type === "visite" && r.fin < new Date().toISOString()),
      aVenir: e.rdv.filter((r) => r.bien_id === bienId && r.type === "visite" && r.fin >= new Date().toISOString()),
      correspondances: e.correspondances.filter((c) => c.bien_id === bienId),
      semaineLibelle: new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${lundi}T12:00:00Z`)),
    });
    enregistrerPoint({ bien_id: bienId, semaine: lundi, contenu });
    setGeneration(null);
    const p = lireEtat().points.find((x) => x.bien_id === bienId && x.semaine === lundi);
    if (p) setPoint(p.id);
  };

  return (
    <div>
      <EntetePage
        surtitre="Visites"
        titre="Après la visite, trois phrases suffisent"
        sousTitre="Dictez vos impressions en sortant : l'IA rédige le compte rendu pour le vendeur, vous validez, il part. Chaque lundi, un point complet par bien."
      />
      <div className="mb-5 flex w-fit rounded-full bg-sand-100 p-1">
        {(
          [
            ["passees", `Passées · ${passees.length}`],
            ["avenir", `À venir · ${avenir.length}`],
            ["points", "Point de la semaine"],
          ] as const
        ).map(([v, l]) => (
          <button key={v} onClick={() => setVue(v)} className={cn("relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold whitespace-nowrap", vue === v ? "text-forest-900" : "text-sand-600")}>
            {vue === v && <motion.span layoutId="onglet-visites" className="absolute inset-0 rounded-full bg-white shadow-soft" />}
            <span className="relative">{l}</span>
          </button>
        ))}
      </div>

      {vue !== "points" ? (
        <motion.ul key={vue} variants={listeVariants(0.05)} initial="initial" animate="animate" className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {(vue === "passees" ? passees : avenir).map((v) => {
            const b = etat.biens.find((x) => x.id === v.bien_id);
            const ag = agentParId(etat, v.agent_id);
            return (
              <motion.li key={v.id} variants={elementVariants} className="c-carte flex gap-3.5 rounded-3xl border border-sand-200/80 bg-white p-3 shadow-soft">
                <PhotoBien code={b?.photos[0]} className="min-h-[124px] w-[96px] shrink-0 self-stretch rounded-2xl" tailles="96px" />
                <div className="flex min-w-0 flex-1 flex-col py-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] font-semibold tracking-[0.12em] text-gold-700 uppercase">
                      {jourProche(v.debut)} · {heure(v.debut)}
                    </span>
                    <AvatarInitiales prenom={ag.prenom} nom={ag.nom} couleur={ag.couleur} taille="xs" />
                  </div>
                  <div className="mt-1 line-clamp-2 font-display text-[16px] leading-[1.22] text-forest-900">{b?.titre}</div>
                  <div className="mt-0.5 truncate text-[13px] text-sand-600">{v.contact_nom}</div>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-2.5">
                    {vue === "passees" ? (
                      v.cr_statut === "envoye" ? (
                        <Puce ton="foret" icone={<CircleCheck className="size-3" />}>
                          Compte rendu envoyé
                        </Puce>
                      ) : (
                        <Button onClick={() => setDictee(v)} className="h-9 rounded-xl bg-forest-800 px-3.5 text-[13px] hover:bg-forest-700">
                          <Mic className="size-4" /> {v.cr_statut === "brouillon" ? "Relire le compte rendu" : "Dicter le compte rendu"}
                        </Button>
                      )
                    ) : (
                      <>
                        <Puce ton={v.statut === "a_confirmer" ? "or" : "sable"} icone={<CalendarClock className="size-3" />}>
                          {v.statut === "a_confirmer" ? "À confirmer" : relatif(v.debut)}
                        </Puce>
                        {v.source !== "agent" && <Puce>{v.source === "widget" ? "Réservée via le site" : "Réservée depuis le mail"}</Puce>}
                      </>
                    )}
                  </div>
                </div>
              </motion.li>
            );
          })}
        </motion.ul>
      ) : (
        <div className="space-y-3">
          {mandatsAvecVendeur.map((b) => {
            const p = etat.points.find((x) => x.bien_id === b.id);
            const vendeur = etat.clients.find((c) => c.id === b.vendeur_id);
            return (
              <Carte key={b.id} className="flex gap-3.5 p-3">
                <PhotoBien code={b.photos[0]} className="min-h-[108px] w-[88px] shrink-0 self-stretch rounded-2xl" tailles="96px" />
                <div className="flex min-w-0 flex-1 flex-col py-0.5">
                  <div className="truncate text-[11px] font-semibold tracking-[0.12em] text-gold-700 uppercase">Pour {vendeur?.nom_affiche}</div>
                  <div className="mt-1 line-clamp-2 font-display text-[16px] leading-[1.22] text-forest-900">{b.titre}</div>
                  <div className="mt-auto pt-2.5">
                    {p ? (
                      <Button
                        variant={p.statut === "envoye" ? "outline" : "default"}
                        onClick={() => setPoint(p.id)}
                        className={cn("h-9 rounded-xl px-3.5 text-[13px]", p.statut === "envoye" ? "border-sand-300" : "bg-forest-800 hover:bg-forest-700")}
                      >
                        {p.statut === "envoye" ? <CircleCheck className="size-4 text-forest-600" /> : <FileText className="size-4" />}
                        {p.statut === "envoye" ? "Envoyé au vendeur" : "Relire et envoyer"}
                      </Button>
                    ) : (
                      <Button variant="outline" onClick={() => genererPoint(b.id)} disabled={generation !== null} className="h-9 rounded-xl border-gold-300 bg-gold-50/60 px-3.5 text-[13px] text-forest-900 hover:bg-gold-50">
                        {generation === b.id ? <LoaderCircle className="size-4 animate-spin" /> : <IconeIA className="size-4 text-gold-600" />}
                        {generation === b.id ? "Rédaction…" : "Générer le point"}
                      </Button>
                    )}
                  </div>
                </div>
              </Carte>
            );
          })}
          <p className="flex items-center justify-center gap-2 pt-2 text-[12.5px] text-sand-500">
            <ClipboardList className="size-3.5" /> Généré automatiquement chaque lundi à 8 h pour chaque mandat
          </p>
        </div>
      )}

      {dictee && <DicteeSheet key={dictee.id} rdv={dictee} ouvert={Boolean(dictee)} surFermer={() => setDictee(null)} />}
      {point && <PointSheet key={point} pointId={point} ouvert={Boolean(point)} surFermer={() => setPoint(null)} />}
    </div>
  );
}
