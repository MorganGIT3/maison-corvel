import { useMemo, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus, MapPin, KeyRound, Calculator, FileSignature, Users, ClipboardCheck, CalendarDays } from "lucide-react";
import { toast } from "sonner";
import { useEtat } from "@/demo/store";
import { agentParId } from "@/demo/selecteurs";
import { creerRdv } from "@/demo/actions";
import { aParis } from "@/demo/temps";
import { Carte, EntetePage, PhotoBien, Puce } from "@/components/corvel/Elements";
import { AvatarInitiales } from "@/components/common/Avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { heure } from "@/lib/format";
import { EASE } from "@/lib/motion";
import type { RendezVous } from "@/lib/types";
import { cn } from "@/lib/utils";

export const TYPES_RDV: Record<RendezVous["type"], { l: string; couleur: string; icone: typeof KeyRound }> = {
  visite: { l: "Visite", couleur: "#1F3A2E", icone: KeyRound },
  estimation: { l: "Estimation", couleur: "#B08F4F", icone: Calculator },
  signature_compromis: { l: "Compromis", couleur: "#6E5A7E", icone: FileSignature },
  signature_acte: { l: "Acte authentique", couleur: "#6E5A7E", icone: FileSignature },
  rendez_vous: { l: "Rendez-vous", couleur: "#4A6378", icone: Users },
  etat_des_lieux: { l: "État des lieux", couleur: "#4A6378", icone: ClipboardCheck },
};

const jourIso = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(d);

const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export default function Agenda() {
  const etat = useEtat();
  const [decalage, setDecalage] = useState(0);
  const aujourdhui = jourIso(new Date());
  const [jour, setJour] = useState(aujourdhui);
  const [agentFiltre, setAgentFiltre] = useState<string | null>(null);
  const [ajout, setAjout] = useState(false);
  const [form, setForm] = useState({ titre: "", type: "visite" as RendezVous["type"], quand: "1", heure: "10:00", agent: "elise" });

  const semaine = useMemo(() => {
    const base = new Date();
    const js = new Date(`${aujourdhui}T12:00:00`).getDay();
    const lundi = new Date(base.getTime() + ((js === 0 ? -6 : 1 - js) + decalage * 7) * 86400000);
    return Array.from({ length: 7 }, (_, i) => jourIso(new Date(lundi.getTime() + i * 86400000)));
  }, [decalage, aujourdhui]);

  const rdvDuJour = (j: string) => etat.rdv.filter((r) => jourIso(new Date(r.debut)) === j && r.statut !== "annule" && (!agentFiltre || r.agent_id === agentFiltre)).sort((a, b) => a.debut.localeCompare(b.debut));
  const liste = rdvDuJour(jour);

  return (
    <div>
      <EntetePage
        surtitre="Agenda"
        titre="Visites, rendez-vous, signatures"
        sousTitre="L'agenda des quatre agents. Les visites réservées la nuit par le widget ou depuis un e-mail arrivent ici, à confirmer."
        actions={
          <Button onClick={() => setAjout(true)} className="h-11 rounded-2xl bg-forest-800 hover:bg-forest-700">
            <Plus className="size-4" /> Rendez-vous
          </Button>
        }
      />

      <div className="mb-4 flex items-center justify-between">
        <div className="font-display text-[20px] text-forest-900 first-letter:uppercase">
          {new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(`${semaine[3]}T12:00:00`))}
        </div>
        <div className="flex gap-1">
          <Button variant="outline" size="icon" onClick={() => setDecalage((d) => d - 1)} className="rounded-xl border-sand-300 bg-white" aria-label="Semaine précédente">
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setDecalage(0);
              setJour(aujourdhui);
            }}
            className="rounded-xl border-sand-300 bg-white text-[13px]"
          >
            Aujourd'hui
          </Button>
          <Button variant="outline" size="icon" onClick={() => setDecalage((d) => d + 1)} className="rounded-xl border-sand-300 bg-white" aria-label="Semaine suivante">
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {semaine.map((j) => {
          const d = new Date(`${j}T12:00:00`);
          const nb = rdvDuJour(j).length;
          const actif = j === jour;
          return (
            <button
              key={j}
              onClick={() => setJour(j)}
              className={cn(
                "relative flex flex-col items-center rounded-2xl border py-2.5 transition",
                actif ? "border-forest-800 bg-forest-800 text-cream shadow-lift" : "border-sand-200 bg-white text-forest-900 hover:border-sand-300",
              )}
            >
              <span className={cn("text-[11px] font-semibold uppercase", actif ? "text-gold-300" : "text-sand-500")}>{new Intl.DateTimeFormat("fr-FR", { weekday: "short" }).format(d).replace(".", "")}</span>
              <span className="font-display text-[20px] leading-tight tabular">{d.getDate()}</span>
              <span className="mt-1 flex h-1.5 gap-0.5">
                {Array.from({ length: Math.min(nb, 4) }).map((_, k) => (
                  <span key={k} className={cn("size-1.5 rounded-full", actif ? "bg-gold-400" : "bg-forest-600")} />
                ))}
              </span>
              {j === aujourdhui && !actif && <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-gold-500" />}
            </button>
          );
        })}
      </div>

      <div className="mt-4 -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:px-0">
        <button onClick={() => setAgentFiltre(null)} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium", !agentFiltre ? "border-forest-800 bg-forest-800 text-cream" : "border-sand-200 bg-white text-sand-700")}>
          Toute l'équipe
        </button>
        {etat.agents.map((a) => (
          <button
            key={a.id}
            onClick={() => setAgentFiltre(agentFiltre === a.id ? null : a.id)}
            className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border py-1 pr-3.5 pl-1 text-[13px] font-medium", agentFiltre === a.id ? "border-forest-800 bg-forest-50 text-forest-900" : "border-sand-200 bg-white text-sand-700")}
          >
            <AvatarInitiales prenom={a.prenom} nom={a.nom} couleur={a.couleur} taille="xs" /> {a.prenom}
          </button>
        ))}
      </div>

      <div className="mt-5">
        <div className="mb-3 font-display text-[22px] text-forest-900 first-letter:uppercase">
          {new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${jour}T12:00:00`))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={jour + (agentFiltre ?? "")} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease: EASE }}>
            {liste.length === 0 ? (
              <Carte className="grid place-items-center px-6 py-12 text-center">
                <CalendarDays className="size-7 text-sand-400" />
                <p className="mt-3 text-sand-600">Journée libre.</p>
              </Carte>
            ) : (
              <ol className="relative space-y-3 border-l-2 border-sand-200 pl-5">
                {liste.map((r, i) => {
                  const T = TYPES_RDV[r.type];
                  const agent = agentParId(etat, r.agent_id);
                  const bien = etat.biens.find((b) => b.id === r.bien_id);
                  return (
                    <motion.li key={r.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="relative">
                      <span className="absolute top-5 -left-[27px] size-3 rounded-full ring-4 ring-cream" style={{ background: T.couleur }} />
                      <div className="c-carte flex gap-3 rounded-3xl border border-sand-200/80 bg-white p-3.5 shadow-soft">
                        <div className="w-[62px] shrink-0 pt-0.5">
                          <div className="font-display text-[17px] leading-none whitespace-nowrap text-forest-900 tabular">{heure(r.debut)}</div>
                          <div className="mt-1 text-[11.5px] whitespace-nowrap text-sand-500 tabular">{heure(r.fin)}</div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ background: T.couleur }}>
                              <T.icone className="size-3" /> {T.l}
                            </span>
                            {r.statut === "a_confirmer" && <Puce ton="or" className="!py-0.5 !text-[11px]">À confirmer</Puce>}
                            {r.source === "widget" && <Puce className="!py-0.5 !text-[11px]">Via le site</Puce>}
                            {r.source === "page_bien" && <Puce className="!py-0.5 !text-[11px]">Via l'e-mail</Puce>}
                          </div>
                          <div className="mt-1.5 text-[15px] font-semibold text-forest-900">{majuscule(r.titre.split(" · ")[1] ?? r.titre)}</div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-sand-600">
                            {r.contact_nom && <span>{r.contact_nom}</span>}
                            {r.lieu && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="size-3" /> {r.lieu}
                              </span>
                            )}
                          </div>
                          {r.notes && <p className="mt-1.5 text-[12.5px] text-sand-500 italic">{r.notes}</p>}
                        </div>
                        <div className="flex shrink-0 flex-col items-end justify-between gap-2">
                          <AvatarInitiales prenom={agent.prenom} nom={agent.nom} couleur={agent.couleur} taille="sm" />
                          {bien && (
                            <Link to={`/biens/${bien.id}`}>
                              <PhotoBien code={bien.photos[0]} className="size-12 rounded-xl" tailles="48px" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </ol>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <Dialog open={ajout} onOpenChange={setAjout}>
        <DialogContent className="rounded-3xl bg-cream sm:max-w-md">
          <DialogTitle className="font-display text-2xl font-normal text-forest-900">Nouveau rendez-vous</DialogTitle>
          <DialogDescription className="text-sand-600">Il apparaît aussitôt dans l'agenda de l'agent.</DialogDescription>
          <Input value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} placeholder="Ex. Estimation · appartement rue de Paris" className="h-11 rounded-xl bg-white" />
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(TYPES_RDV) as RendezVous["type"][]).map((t) => (
              <button key={t} onClick={() => setForm({ ...form, type: t })} className={cn("rounded-full border px-3 py-1.5 text-[12.5px]", form.type === t ? "border-forest-800 bg-forest-800 text-cream" : "border-sand-300 bg-white text-sand-700")}>
                {TYPES_RDV[t].l}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select value={form.quand} onChange={(e) => setForm({ ...form, quand: e.target.value })} className="h-11 rounded-xl border border-input bg-white px-3 text-[14px]">
              {[0, 1, 2, 3, 4, 5, 6].map((j) => (
                <option key={j} value={j}>
                  {j === 0 ? "Aujourd'hui" : j === 1 ? "Demain" : new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric" }).format(new Date(Date.now() + j * 86400000))}
                </option>
              ))}
            </select>
            <Input type="time" value={form.heure} onChange={(e) => setForm({ ...form, heure: e.target.value })} className="h-11 rounded-xl bg-white" />
          </div>
          <div className="flex gap-1.5">
            {etat.agents.map((a) => (
              <button key={a.id} onClick={() => setForm({ ...form, agent: a.id })} className={cn("rounded-full p-0.5 ring-2", form.agent === a.id ? "ring-forest-800" : "ring-transparent")}>
                <AvatarInitiales prenom={a.prenom} nom={a.nom} couleur={a.couleur} taille="md" />
              </button>
            ))}
          </div>
          <Button
            onClick={() => {
              const debut = aParis(Number(form.quand), form.heure);
              creerRdv({
                type: form.type,
                titre: `${TYPES_RDV[form.type].l} · ${form.titre || "Sans titre"}`,
                debut,
                fin: new Date(new Date(debut).getTime() + 3600000).toISOString(),
                agent_id: form.agent,
                statut: "prevu",
                source: "agent",
              });
              setAjout(false);
              setJour(jourIso(new Date(debut)));
              toast.success("Rendez-vous ajouté");
            }}
            className="h-11 rounded-xl bg-forest-800 hover:bg-forest-700"
          >
            Ajouter
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
