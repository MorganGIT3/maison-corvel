import { useMemo, useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ShieldCheck, Clock, Undo2, CalendarX, Scale, SquareCheck, Archive, MicVocal, Mail, MessageSquare, Phone, FileText } from "lucide-react";
import { toast } from "sonner";
import { useEtat } from "@/demo/store";
import { CANAUX, aUnAccord } from "@/demo/selecteurs";
import { retirerAccord } from "@/demo/actions";
import { Carte, CompteurAnime, EntetePage } from "@/components/corvel/Elements";
import { AvatarClient } from "@/components/common/Avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { dateCourte, dateHeurePrecise, joursRestants } from "@/lib/format";
import { elementVariants, listeVariants } from "@/lib/motion";
import { useAgent } from "@/lib/session";
import type { Canal, Consentement } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICONES: Record<Canal, typeof Mail> = { telephone: Phone, sms: MessageSquare, email: Mail };
const NOMS: Record<Canal, string> = { telephone: "Téléphone", sms: "SMS", email: "E-mail" };

type Filtre = "tous" | "valides" | "bientot" | "retires" | "expires";

function etatDe(c: Consentement): Exclude<Filtre, "tous" | "valides"> | "valide" {
  if (c.statut === "retire") return "retires";
  if (c.statut === "expire" || c.expire_le < new Date().toISOString()) return "expires";
  if (joursRestants(c.expire_le) <= 30) return "bientot";
  return "valide";
}

type EtatAccord = "valide" | "bientot" | "retires" | "expires";
const pastille = (e: EtatAccord) =>
  cn(
    "rounded-full px-2.5 py-0.5 text-[11.5px] font-bold whitespace-nowrap",
    e === "valide" && "bg-forest-50 text-forest-800",
    e === "bientot" && "bg-gold-100 text-gold-800",
    e === "retires" && "bg-clay-50 text-clay-700",
    e === "expires" && "bg-sand-100 text-sand-600",
  );
const libelleEtat = (e: EtatAccord, c: Consentement) =>
  e === "valide" ? `Valide · encore ${joursRestants(c.expire_le)} j` : e === "bientot" ? `Expire dans ${joursRestants(c.expire_le)} j` : e === "retires" ? `Retiré${c.retrait_mode === "oral" ? " à l'oral" : ""}` : "Expiré";

export default function Accords() {
  const etat = useEtat();
  const agent = useAgent();
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [preuve, setPreuve] = useState<Consentement | null>(null);
  const tous = useMemo(() => [...etat.consentements].sort((a, b) => b.recueilli_le.localeCompare(a.recueilli_le)), [etat.consentements]);
  const stats = {
    valides: tous.filter((c) => ["valide", "bientot"].includes(etatDe(c))).length,
    bientot: tous.filter((c) => etatDe(c) === "bientot").length,
    retires: tous.filter((c) => etatDe(c) === "retires").length,
    sans: etat.clients.filter((c) => !aUnAccord(etat, c.id)).length,
  };
  const liste = tous.filter((c) => {
    const e = etatDe(c);
    if (filtre === "tous") return true;
    if (filtre === "valides") return e === "valide" || e === "bientot";
    return e === filtre;
  });

  return (
    <div>
      <EntetePage
        surtitre="Accords de contact"
        titre="Chaque accord, avec sa preuve"
        sousTitre="Depuis le 11 août 2026, on ne sollicite personne par téléphone, SMS ou e-mail sans son accord préalable. Ici, chaque accord est conservé avec le texte affiché, la date, l'heure et le canal."
      />

      <div className="mb-5 flex items-start gap-3 rounded-3xl border border-gold-300/70 bg-gold-50 p-4 text-[14px] text-gold-900">
        <Scale className="mt-0.5 size-5 shrink-0" />
        <div>
          <span className="font-semibold">Textes à faire valider par un juriste avant une vraie utilisation.</span> Cette démonstration montre le fonctionnement ; elle ne
          constitue pas un conseil juridique.
        </div>
      </div>

      <motion.div variants={listeVariants(0.06)} initial="initial" animate="animate" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { i: ShieldCheck, v: stats.valides, l: "accords valides", c: "bg-forest-800 text-gold-300" },
          { i: Clock, v: stats.bientot, l: "expirent sous 30 jours", c: "bg-gold-100 text-gold-800" },
          { i: Undo2, v: stats.retires, l: "retraits enregistrés", c: "bg-clay-50 text-clay-700" },
          { i: CalendarX, v: stats.sans, l: "personnes sans accord", c: "bg-sand-100 text-sand-700" },
        ].map(({ i: I, v, l, c }) => (
          <motion.div key={l} variants={elementVariants}>
            <Carte className="p-4">
              <span className={cn("grid size-10 place-items-center rounded-2xl", c)}>
                <I className="size-5" />
              </span>
              <CompteurAnime valeur={v} className="mt-3 block font-display text-[36px] leading-none text-forest-900" />
              <div className="mt-1 text-[13px] text-sand-600">{l}</div>
            </Carte>
          </motion.div>
        ))}
      </motion.div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { i: SquareCheck, t: "Une case par canal", d: "Téléphone, SMS, e-mail : cochées par la personne elle-même, jamais d'avance." },
          { i: Clock, t: "12 mois maximum", d: "Chaque accord expire tout seul un an après avoir été donné." },
          { i: MicVocal, t: "Retrait en un clic ou à l'oral", d: "Lien dans chaque message, ou noté par l'agent au téléphone." },
          { i: Archive, t: "Preuve gardée 3 ans", d: "Texte affiché, version, date, heure, canal et support." },
        ].map(({ i: I, t, d }) => (
          <div key={t} className="c-carte rounded-3xl border border-sand-200/80 bg-white p-4">
            <I className="size-5 text-gold-700" />
            <div className="mt-2.5 font-display text-[17px] text-forest-900">{t}</div>
            <p className="mt-1 text-[13px] leading-relaxed text-sand-600">{d}</p>
          </div>
        ))}
      </div>

      <div className="mt-7 mb-3 -mx-4 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:px-0">
        <div className="flex w-fit rounded-full bg-sand-100 p-1">
          {(
            [
              ["tous", "Tous"],
              ["valides", "Valides"],
              ["bientot", "Bientôt expirés"],
              ["retires", "Retirés"],
              ["expires", "Expirés"],
            ] as [Filtre, string][]
          ).map(([v, l]) => (
            <button key={v} onClick={() => setFiltre(v)} className={cn("relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold whitespace-nowrap", filtre === v ? "text-forest-900" : "text-sand-600")}>
              {filtre === v && <motion.span layoutId="filtre-accords" className="absolute inset-0 rounded-full bg-white shadow-soft" />}
              <span className="relative">{l}</span>
            </button>
          ))}
        </div>
      </div>

      <Carte className="divide-y divide-sand-200 overflow-hidden p-0">
        {liste.map((c) => {
          const client = etat.clients.find((x) => x.id === c.client_id);
          const e = etatDe(c);
          const I = ICONES[c.canal];
          return (
            <div key={c.id} className="flex items-center gap-3 px-4 py-3">
              <AvatarClient nom={client?.nom_affiche ?? "?"} taille="md" />
              <div className="min-w-0 flex-1">
                <Link to={`/clients/${client?.id}`} className="block truncate text-[14.5px] font-semibold text-forest-900 hover:underline">
                  {client?.nom_affiche}
                </Link>
                <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[12.5px] text-sand-600">
                  <I className="size-3.5 shrink-0" />
                  <span className="truncate">
                    {NOMS[c.canal]} · {c.source} · {dateCourte(c.recueilli_le)}
                  </span>
                </div>
                <span className={cn("mt-1.5 inline-flex sm:hidden", pastille(e))}>{libelleEtat(e, c)}</span>
              </div>
              <span className={cn("hidden shrink-0 sm:inline-flex", pastille(e))}>{libelleEtat(e, c)}</span>
              <Button variant="ghost" size="sm" onClick={() => setPreuve(c)} className="shrink-0 rounded-xl text-[12.5px] text-forest-800">
                <FileText className="size-3.5" /> Preuve
              </Button>
            </div>
          );
        })}
      </Carte>

      <Dialog open={preuve !== null} onOpenChange={(o) => !o && setPreuve(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl bg-cream sm:max-w-lg">
          {preuve && (
            <>
              <DialogTitle className="font-display text-2xl font-normal text-forest-900">Preuve d'accord</DialogTitle>
              <DialogDescription className="text-sand-600">{etat.clients.find((x) => x.id === preuve.client_id)?.nom_affiche}</DialogDescription>
              <dl className="grid grid-cols-2 gap-2 text-[13px]">
                {[
                  ["Canal", NOMS[preuve.canal]],
                  ["Statut", preuve.statut === "retire" ? "Retiré" : etatDe(preuve) === "expires" ? "Expiré" : "Accordé"],
                  ["Recueilli le", dateHeurePrecise(preuve.recueilli_le)],
                  ["Expire le", dateCourte(preuve.expire_le) + " " + new Date(preuve.expire_le).getFullYear()],
                  ["Source", preuve.source],
                  ["Support", preuve.appareil ?? "—"],
                  ["Version du texte", preuve.version],
                  ["Conservé jusqu'au", dateCourte(preuve.conserver_jusqu_au) + " " + new Date(preuve.conserver_jusqu_au).getFullYear()],
                  ...(preuve.retire_le ? [["Retiré le", `${dateHeurePrecise(preuve.retire_le)} (${preuve.retrait_mode === "oral" ? "à l'oral" : "lien en un clic"})`]] : []),
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-white p-2.5">
                    <dt className="text-[11px] font-semibold tracking-[0.06em] text-sand-500 uppercase">{k}</dt>
                    <dd className="mt-0.5 text-forest-900">{v}</dd>
                  </div>
                ))}
              </dl>
              {preuve.retrait_note && <p className="rounded-xl bg-clay-50 p-3 text-[13px] text-clay-700">Note de l'agent : « {preuve.retrait_note} »</p>}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold tracking-[0.06em] text-sand-500 uppercase">Texte exact affiché</div>
                <p className="c-carte rounded-2xl border border-sand-200 bg-white p-3.5 text-[13px] leading-relaxed text-forest-950 italic">« {preuve.texte} »</p>
              </div>
              {preuve.statut === "accorde" && etatDe(preuve) !== "expires" && (
                <Button
                  variant="outline"
                  onClick={() => {
                    retirerAccord(preuve.client_id, preuve.canal, "oral", agent.id, "Retrait noté depuis l'écran Accords");
                    toast.success("Accord retiré", { description: "Plus aucun envoi sur ce canal." });
                    setPreuve(null);
                  }}
                  className="rounded-xl border-clay-200 text-clay-700 hover:bg-clay-50"
                >
                  <Undo2 className="size-4" /> Noter un retrait
                </Button>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
      <p className="mt-4 text-center text-[12px] text-sand-500">{CANAUX.length} canaux suivis · expiration automatique chaque nuit · purge des preuves au-delà de 3 ans</p>
    </div>
  );
}
