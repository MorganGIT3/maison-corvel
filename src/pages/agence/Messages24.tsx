import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MessagesSquare, Moon, CalendarCheck, Code, ExternalLink, Wallet, Landmark, CalendarClock, House, ShieldCheck, Target } from "lucide-react";
import { useEtat } from "@/demo/store";
import { Carte, EntetePage, PhotoBien, Puce } from "@/components/corvel/Elements";
import { Monogramme } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { dateHeure, heure, jourProche, prixCourt, relatif } from "@/lib/format";
import { elementVariants, listeVariants } from "@/lib/motion";
import { useOrdinateur } from "@/lib/hooks";
import type { Conversation } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUT: Record<Conversation["statut"], { l: string; c: string }> = {
  rdv_pris: { l: "Visite réservée", c: "bg-forest-800 text-cream" },
  qualifie: { l: "Qualifié", c: "bg-gold-100 text-gold-800" },
  en_cours: { l: "En cours", c: "bg-sand-100 text-sand-700" },
};

/** « 16 h 35 » aujourd'hui, « Hier, 23 h 12 », sinon « dim. 21 h 48 ». */
function quandCourt(iso: string) {
  const j = jourProche(iso);
  if (j === "Aujourd'hui") return heure(iso);
  if (j === "Hier") return `Hier, ${heure(iso)}`;
  return `${new Intl.DateTimeFormat("fr-FR", { weekday: "short", timeZone: "Europe/Paris" }).format(new Date(iso))} ${heure(iso)}`;
}

function estNuitOuWeekEnd(iso: string) {
  const d = new Date(iso);
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Paris" }).formatToParts(d).find((p) => p.type === "hour")?.value ?? 12);
  const j = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Europe/Paris" }).format(d);
  return h < 9 || h >= 19 || j === "Sun";
}

function Detail({ c }: { c: Conversation }) {
  const etat = useEtat();
  const rdv = etat.rdv.find((r) => r.id === c.rdv_id);
  const bien = etat.biens.find((b) => b.id === rdv?.bien_id);
  const q = c.qualification;
  const infos = [
    { i: Target, l: "Projet", v: q.projet },
    { i: House, l: "Recherche", v: q.type },
    { i: Wallet, l: "Budget", v: q.budget ? (q.projet === "Location" ? `${q.budget} €/mois` : prixCourt(q.budget)) : undefined },
    { i: Landmark, l: "Financement", v: q.financement },
    { i: CalendarClock, l: "Délai", v: q.delai },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {infos.map(({ i: I, l, v }) => (
          <div key={l} className={cn("rounded-2xl border p-3", v ? "border-forest-100 bg-forest-50/50" : "border-dashed border-sand-300 bg-white")}>
            <div className="flex items-center gap-1.5 text-[11.5px] font-semibold tracking-[0.06em] text-sand-500 uppercase">
              <I className="size-3.5" /> {l}
            </div>
            <div className={cn("mt-1 text-[14px] font-medium", v ? "text-forest-900" : "text-sand-400")}>{v ?? "Pas encore demandé"}</div>
          </div>
        ))}
        <div className="c-carte rounded-2xl border border-sand-200 bg-white p-3">
          <div className="flex items-center gap-1.5 text-[11.5px] font-semibold tracking-[0.06em] text-sand-500 uppercase">
            <ShieldCheck className="size-3.5" /> Accord
          </div>
          <div className="mt-1 text-[14px] font-medium text-forest-900">{c.accords.length ? c.accords.map((a) => (a === "email" ? "E-mail" : a === "sms" ? "SMS" : "Tél.")).join(", ") : "Aucun"}</div>
        </div>
      </div>
      {rdv && (
        <div className="flex items-center gap-3 rounded-2xl border border-gold-300/70 bg-gold-50 p-3">
          {bien && <PhotoBien code={bien.photos[0]} className="size-14 shrink-0 rounded-xl" tailles="56px" />}
          <div className="min-w-0 flex-1">
            <div className="text-[11.5px] font-semibold tracking-[0.1em] text-gold-800 uppercase">Visite réservée par l'IA</div>
            <div className="truncate text-[14px] font-semibold text-forest-900">{bien?.titre}</div>
            <div className="text-[12.5px] text-sand-700">{dateHeure(rdv.debut)} · à confirmer</div>
          </div>
        </div>
      )}
      <div className="space-y-2.5 rounded-3xl bg-sand-50 p-3.5">
        {c.messages.map((m) => (
          <div key={m.id} className={cn("flex", m.role === "visiteur" ? "justify-end" : "justify-start")}>
            <div className={cn("max-w-[85%] rounded-[18px] px-3.5 py-2 text-[14px] leading-snug", m.role === "visiteur" ? "rounded-br-[6px] bg-forest-800 text-cream" : "rounded-bl-[6px] bg-white text-forest-950 shadow-soft")}>
              {m.texte}
              {m.biens?.length ? <div className="mt-1 text-[11.5px] opacity-70">+ {m.biens.length} fiche{m.biens.length > 1 ? "s" : ""} bien</div> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Messages24() {
  const etat = useEtat();
  const ordinateur = useOrdinateur();
  const [selection, setSelection] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [code, setCode] = useState(false);
  const conversations = useMemo(() => [...etat.conversations].filter((c) => c.messages.length > 1).sort((a, b) => b.maj_le.localeCompare(a.maj_le)), [etat.conversations]);
  const courante = conversations.find((c) => c.id === selection) ?? (ordinateur ? conversations[0] : undefined);
  const stats = {
    total: conversations.length,
    rdv: conversations.filter((c) => c.statut === "rdv_pris").length,
    nuit: conversations.filter((c) => estNuitOuWeekEnd(c.maj_le)).length,
  };

  return (
    <div>
      <EntetePage
        surtitre="Messages 24 h/24"
        titre="L'assistant répond, même à 23 h"
        sousTitre="Sur le site de l'agence, l'IA répond aux acheteurs à toute heure, pose les bonnes questions (budget, financement, date) et réserve un créneau dans l'agenda du conseiller."
        actions={
          <>
            <Button asChild className="h-11 rounded-2xl bg-forest-800 hover:bg-forest-700">
              <a href="/site" target="_blank" rel="noreferrer">
                <ExternalLink className="size-4" /> Tester le widget
              </a>
            </Button>
            <Button variant="outline" onClick={() => setCode(true)} className="c-carte h-11 rounded-2xl border-sand-300 bg-white">
              <Code className="size-4" /> Intégrer
            </Button>
          </>
        }
      />
      <div className="mb-5 grid grid-cols-3 gap-2">
        {[
          { i: MessagesSquare, v: stats.total, l: "conversations" },
          { i: CalendarCheck, v: stats.rdv, l: "visites réservées" },
          { i: Moon, v: stats.nuit, l: "en dehors des horaires" },
        ].map(({ i: I, v, l }) => (
          <Carte key={l} className="p-3.5">
            <I className="size-4 text-gold-700" />
            <div className="mt-2 font-display text-[28px] leading-none text-forest-900 tabular">{v}</div>
            <div className="mt-1 text-[12px] text-sand-600">{l}</div>
          </Carte>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <motion.ul variants={listeVariants(0.05)} initial="initial" animate="animate" className="space-y-2.5">
          {conversations.map((c) => {
            const S = STATUT[c.statut];
            const dernier = c.messages[c.messages.length - 1];
            const actif = ordinateur && courante?.id === c.id;
            return (
              <motion.li key={c.id} variants={elementVariants}>
                <button
                  onClick={() => {
                    setSelection(c.id);
                    if (!ordinateur) setMobile(true);
                  }}
                  className={cn("c-carte w-full rounded-3xl border bg-white p-3.5 text-left shadow-soft transition hover:shadow-lift", actif ? "border-forest-800/25 ring-2 ring-forest-800/10" : "border-sand-200/80")}
                >
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 font-display text-[16px] text-white">{(c.prenom ?? "?").charAt(0)}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[15px] font-semibold text-forest-900">{c.prenom ?? "Visiteur anonyme"}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11.5px] text-sand-500">
                          {estNuitOuWeekEnd(c.maj_le) && <Moon className="size-3 text-gold-600" />}
                          {relatif(c.maj_le) === "à l'instant" ? "à l'instant" : quandCourt(c.maj_le)}
                        </span>
                      </div>
                      <div className="truncate text-[13px] text-sand-600">{dernier?.texte}</div>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-[11.5px] font-bold", S.c)}>{S.l}</span>
                    {c.qualification.budget && <Puce className="!py-0.5 !text-[11.5px]">{c.qualification.projet === "Location" ? `${c.qualification.budget} €/mois` : prixCourt(c.qualification.budget)}</Puce>}
                    {c.qualification.financement && <Puce className="!py-0.5 !text-[11.5px]">{c.qualification.financement}</Puce>}
                    {c.qualification.delai && <Puce className="!py-0.5 !text-[11.5px]">{c.qualification.delai}</Puce>}
                  </div>
                </button>
              </motion.li>
            );
          })}
        </motion.ul>
        {ordinateur && courante && (
          <Carte className="sticky top-24 self-start p-5">
            <div className="mb-4 flex items-center gap-3">
              <Monogramme taille={36} />
              <div>
                <div className="font-display text-[19px] text-forest-900">{courante.prenom ?? "Visiteur anonyme"}</div>
                <div className="text-[12.5px] text-sand-600">Conversation du {dateHeure(courante.cree_le)}</div>
              </div>
            </div>
            <Detail c={courante} />
          </Carte>
        )}
      </div>

      {!ordinateur && (
        <Sheet open={mobile && Boolean(courante)} onOpenChange={setMobile}>
          <SheetContent side="bottom" className="h-[92dvh] gap-0 overflow-y-auto rounded-t-panneau border-0 bg-cream px-4 pt-5 pb-8">
            <SheetTitle className="sr-only">Conversation</SheetTitle>
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-sand-300" />
            {courante && (
              <>
                <div className="mb-4 font-display text-[22px] text-forest-900">{courante.prenom ?? "Visiteur anonyme"}</div>
                <Detail c={courante} />
              </>
            )}
          </SheetContent>
        </Sheet>
      )}

      <Dialog open={code} onOpenChange={setCode}>
        <DialogContent className="rounded-3xl bg-cream sm:max-w-lg">
          <DialogTitle className="font-display text-2xl font-normal text-forest-900">Intégrer le widget</DialogTitle>
          <DialogDescription className="text-sand-600">Collez ce code avant la balise &lt;/body&gt; du site de l'agence.</DialogDescription>
          <pre className="overflow-x-auto rounded-2xl bg-forest-950 p-4 text-[12px] leading-relaxed text-gold-200">{`<iframe src="${window.location.origin}/widget"
  title="Maison Corvel"
  style="position:fixed;right:20px;bottom:20px;
         width:400px;height:640px;border:0;
         border-radius:28px;z-index:9999"></iframe>`}</pre>
        </DialogContent>
      </Dialog>
    </div>
  );
}
