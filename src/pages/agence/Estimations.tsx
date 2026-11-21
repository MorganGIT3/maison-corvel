import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, ExternalLink, ShieldOff, Phone, Mail, MessageSquare, Mailbox, Lock } from "lucide-react";
import { useEtat, lireEtat } from "@/demo/store";
import { majEstimation } from "@/demo/actions";
import { chargerVentes, comparables, estimer, redigerAnalyse } from "@/demo/ia/estimation";
import { Carte, EntetePage, Puce } from "@/components/corvel/Elements";
import { CourrierSheet } from "@/components/corvel/CourrierSheet";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { prix, prixCourt, relatif, telephone } from "@/lib/format";
import { elementVariants, listeVariants } from "@/lib/motion";
import { useOrdinateur } from "@/lib/hooks";
import type { Canal, Estimation } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IconeIA } from "@/components/corvel/Elements";

const CarteEstimation = lazy(() => import("@/components/corvel/CarteEstimation"));
const ICONES: Record<Canal, typeof Phone> = { telephone: Phone, sms: MessageSquare, email: Mail };

function Detail({ e }: { e: Estimation }) {
  const etat = useEtat();
  const client = etat.clients.find((c) => c.id === e.client_id);
  const [courrier, setCourrier] = useState(false);
  const retenues = useMemo(() => new Set(e.resultat?.ventes.map((v) => v.id) ?? []), [e.resultat]);
  const clientCourrier = client ?? {
    id: "anonyme",
    role: "vendeur" as const,
    civilite: "",
    prenom: "Madame, Monsieur",
    nom: "",
    nom_affiche: "Le propriétaire",
    email: "",
    telephone: "",
    adresse: e.adresse,
    agent_id: e.type === "maison" ? "thomas" : "ines",
    source: "Estimation en ligne",
    cree_le: e.cree_le,
  };
  return (
    <div className="space-y-4">
      <div className="h-[260px] overflow-hidden rounded-3xl border border-sand-200">
        <Suspense fallback={<div className="size-full animate-pulse bg-sand-100" />}>
          <CarteEstimation cible={[e.lat, e.lng]} ventes={e.resultat?.ventes ?? []} allumees={99} retenues={retenues} zoom={15} />
        </Suspense>
      </div>
      {e.resultat && (
        <div className="rounded-3xl bg-forest-800 p-5 text-cream">
          <div className="text-[11.5px] font-semibold tracking-[0.14em] text-gold-300 uppercase">Fourchette de l'IA</div>
          <div className="mt-1 font-display text-[30px] leading-tight font-light tabular">
            {prix(e.resultat.bas)} – {prix(e.resultat.haut)}
          </div>
          <div className="mt-1 text-[13px] text-cream/70">
            {new Intl.NumberFormat("fr-FR").format(e.resultat.prix_m2)} €/m² · {e.resultat.ventes.length} ventes retenues · confiance {e.resultat.confiance}
          </div>
        </div>
      )}
      {e.analyse && <p className="text-[14.5px] leading-relaxed whitespace-pre-line text-forest-950">{e.analyse}</p>}
      <div>
        <div className="mb-2 text-[12px] font-semibold tracking-[0.1em] text-sand-500 uppercase">Recontacter</div>
        {e.accords.length ? (
          <div className="grid grid-cols-3 gap-2">
            {(["telephone", "sms", "email"] as Canal[]).map((c) => {
              const ok = e.accords.includes(c);
              const I = ICONES[c];
              return (
                <a
                  key={c}
                  href={ok ? (c === "email" ? `mailto:${e.email}` : `${c === "sms" ? "sms" : "tel"}:${(e.telephone ?? "").replace(/\s/g, "")}`) : undefined}
                  className={cn("relative flex flex-col items-center gap-1 rounded-2xl border py-3 text-[13px] font-semibold", ok ? "border-forest-800 bg-forest-800 text-cream" : "pointer-events-none border-sand-200 bg-white text-sand-400")}
                >
                  <I className="size-4" />
                  {c === "telephone" ? "Appeler" : c === "sms" ? "SMS" : "E-mail"}
                  {!ok && <Lock className="absolute top-1.5 right-1.5 size-3" />}
                </a>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-clay-200 bg-clay-50 p-4">
            <div className="flex items-center gap-2 font-semibold text-clay-700">
              <ShieldOff className="size-4" /> Pas d'accord de contact
            </div>
            <p className="mt-1 text-[13.5px] text-sand-700">
              {e.prenom ? `${e.prenom} a laissé ses coordonnées sans cocher de case :` : "Estimation anonyme :"} pas d'appel, de SMS ni d'e-mail. Un courrier à l'adresse du bien reste possible.
            </p>
            <Button onClick={() => setCourrier(true)} className="mt-3 h-10 rounded-xl bg-forest-800 hover:bg-forest-700">
              <Mailbox className="size-4" /> Préparer un courrier
            </Button>
          </div>
        )}
      </div>
      <CourrierSheet client={clientCourrier} ouvert={courrier} surFermer={() => setCourrier(false)} />
    </div>
  );
}

export default function Estimations() {
  const etat = useEtat();
  const ordinateur = useOrdinateur();
  const [filtre, setFiltre] = useState<"toutes" | "avec" | "sans">("toutes");
  const [selection, setSelection] = useState<string | null>(null);

  // Les estimations reçues sans fourchette (démo) sont calculées sur les vraies ventes DVF
  useEffect(() => {
    const manquantes = lireEtat().estimations.filter((e) => !e.resultat);
    if (!manquantes.length) return;
    chargerVentes()
      .then((ventes) => {
        for (const e of manquantes) {
          const demande = { lat: e.lat, lng: e.lng, type: e.type, surface: e.surface, pieces: e.pieces, etat: e.etat, exterieur: e.exterieur, terrain: e.terrain };
          const c = comparables(ventes, demande);
          if (!c.retenues.length) continue;
          const r = estimer(demande, c.retenues);
          majEstimation(e.id, { resultat: r, analyse: redigerAnalyse({ ...demande, adresse: e.adresse }, r) });
        }
      })
      .catch(() => undefined);
  }, []);

  const liste = etat.estimations.filter((e) => (filtre === "toutes" ? true : filtre === "avec" ? e.accords.length > 0 : e.accords.length === 0));
  const courante = etat.estimations.find((e) => e.id === selection);

  return (
    <div>
      <EntetePage
        surtitre="Estimations"
        titre="Les estimations reçues"
        sousTitre="Chaque vendeur estime son bien sur le site, à partir des ventes réelles autour de chez lui. Ici, celles qui ont accepté d'être recontactées… et les autres."
        actions={
          <Button asChild className="h-11 rounded-2xl bg-forest-800 hover:bg-forest-700">
            <a href="/estimation" target="_blank" rel="noreferrer">
              <ExternalLink className="size-4" /> Page publique
            </a>
          </Button>
        }
      />
      <div className="mb-4 flex w-fit rounded-full bg-sand-100 p-1">
        {(
          [
            ["toutes", `Toutes · ${etat.estimations.length}`],
            ["avec", `Avec accord · ${etat.estimations.filter((e) => e.accords.length).length}`],
            ["sans", `Sans accord · ${etat.estimations.filter((e) => !e.accords.length).length}`],
          ] as const
        ).map(([v, l]) => (
          <button key={v} onClick={() => setFiltre(v)} className={cn("relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold whitespace-nowrap", filtre === v ? "text-forest-900" : "text-sand-600")}>
            {filtre === v && <motion.span layoutId="filtre-estim" className="absolute inset-0 rounded-full bg-white shadow-soft" />}
            <span className="relative">{l}</span>
          </button>
        ))}
      </div>

      <motion.ul key={filtre} variants={listeVariants(0.05)} initial="initial" animate="animate" className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {liste.map((e) => (
          <motion.li key={e.id} variants={elementVariants}>
            <button onClick={() => setSelection(e.id)} className="c-carte block w-full rounded-3xl border border-sand-200/80 bg-white p-4 text-left shadow-soft transition hover:shadow-lift">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-1.5 text-[12px] text-sand-500">
                    <MapPin className="size-3.5 shrink-0" />
                    <span className="truncate">{e.quartier ?? "Rennes"}</span>
                    <span className="shrink-0 whitespace-nowrap">· {relatif(e.cree_le)}</span>
                  </div>
                  <div className="mt-1 truncate font-display text-[18px] text-forest-900">{e.adresse.split(",")[0].replace(/\s\d{5}\s.*$/, "")}</div>
                  <div className="text-[13px] text-sand-600">
                    {e.type === "maison" ? "Maison" : "Appartement"} · {e.surface} m² · {e.pieces} pièces
                  </div>
                </div>
                {e.statut === "nouvelle" && <Puce ton="or">Nouvelle</Puce>}
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-sand-50 p-3">
                {e.resultat ? (
                  <div className="font-display text-[19px] text-forest-900 tabular">
                    {prixCourt(e.resultat.bas)} – {prixCourt(e.resultat.haut)}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-[13px] text-sand-500">
                    <IconeIA className="size-4 animate-pulse text-gold-600" /> Calcul sur les ventes DVF…
                  </div>
                )}
                <div className="text-right text-[12.5px] text-sand-600">{e.prenom ? `${e.prenom} ${e.nom ?? ""}` : "Anonyme"}</div>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {e.accords.length ? (
                  e.accords.map((a) => {
                    const I = ICONES[a];
                    return (
                      <span key={a} className="inline-flex items-center gap-1 rounded-full border border-forest-200 bg-forest-50 px-2 py-0.5 text-[11.5px] font-semibold text-forest-800">
                        <I className="size-3" /> {a === "telephone" ? "Téléphone" : a === "sms" ? "SMS" : "E-mail"} ✓
                      </span>
                    );
                  })
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-clay-200 bg-clay-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-clay-700">
                    <ShieldOff className="size-3" /> Sans accord de contact
                  </span>
                )}
                {e.telephone && e.accords.length > 0 && <span className="ml-auto text-[12px] text-sand-500 tabular">{telephone(e.telephone)}</span>}
              </div>
            </button>
          </motion.li>
        ))}
      </motion.ul>

      <Sheet open={Boolean(courante)} onOpenChange={(o) => !o && setSelection(null)}>
        <SheetContent side={ordinateur ? "right" : "bottom"} className={cn("gap-0 overflow-y-auto border-0 bg-cream p-5", ordinateur ? "w-[520px] max-w-[520px] sm:max-w-[520px]" : "h-[94dvh] rounded-t-panneau")}>
          <SheetTitle className="sr-only">Estimation</SheetTitle>
          {!ordinateur && <div className="mx-auto mb-4 h-1.5 w-10 shrink-0 rounded-full bg-sand-300" />}
          {courante && (
            <>
              <div className="mb-4">
                <div className="text-[11.5px] font-semibold tracking-[0.16em] text-gold-700 uppercase">Estimation en ligne</div>
                <div className="mt-1 font-display text-[23px] leading-tight text-forest-900">{courante.adresse.replace(/\s\d{5}\s.*$/, "")}</div>
              </div>
              <Detail e={courante} />
            </>
          )}
        </SheetContent>
      </Sheet>
      <Carte className="mt-6 hidden" />
    </div>
  );
}
