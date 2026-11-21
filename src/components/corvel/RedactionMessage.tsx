// Feuille « message préparé » : l'IA rédige en direct dans un cadre de téléphone, puis validation et envoi.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, MessageSquare, Send, LoaderCircle, ListChecks, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ApercuEmail, ApercuSMS, CadreTelephone } from "./Apercus";
import { EnvoiReussi, variantesEnvol } from "./Envoi";
import { IAEnTravail, PointsIA } from "./Elements";
import { useEtat, lireEtat } from "@/demo/store";
import { accordsClient, agentParId } from "@/demo/selecteurs";
import { creerBrouillon, enregistrerMessage, validerEtEnvoyer, EnvoiBloque } from "@/demo/actions";
import { analyserCorrespondance } from "@/demo/ia/correspondance";
import { attendre, ecrire, vitesseAdaptee } from "@/demo/flux";
import { useAgent } from "@/lib/session";
import { useOrdinateur } from "@/lib/hooks";
import type { Bien, Client, Message } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IconeIA } from "./Elements";

type Phase = "reflexion" | "ecriture" | "pret" | "envoi" | "envoye";

export function RedactionMessage({
  acheteur,
  bien,
  ouvert,
  surFermer,
  nouveau = false,
}: {
  acheteur: Client;
  bien: Bien;
  ouvert: boolean;
  surFermer: () => void;
  nouveau?: boolean;
}) {
  const etat = useEtat();
  const agentConnecte = useAgent();
  const ordinateur = useOrdinateur();
  const existant = etat.messages.find((m) => m.correspondance_id === `cor_${acheteur.id}_${bien.id}` && m.statut === "a_valider");
  const [phase, setPhase] = useState<Phase>(existant ? "pret" : "reflexion");
  const [onglet, setOnglet] = useState<"email" | "sms">("email");
  const [corps, setCorps] = useState(existant?.corps ?? "");
  const [objet, setObjet] = useState(existant?.objet ?? "");
  const [sms, setSms] = useState(existant?.sms ?? "");
  const [message, setMessage] = useState<Message | null>(existant ?? null);
  const agent = agentParId(etat, acheteur.agent_id);
  const accords = useMemo(() => accordsClient(etat, acheteur.id), [etat, acheteur.id]);
  const correspondance = etat.correspondances.find((c) => c.id === `cor_${acheteur.id}_${bien.id}`);

  useEffect(() => {
    if (!ouvert || existant) return;
    const ctrl = new AbortController();
    (async () => {
      try {
        setPhase("reflexion");
        await attendre(60, ctrl.signal);
        await attendre(1500, ctrl.signal);
        const an = analyserCorrespondance(acheteur, bien);
        const brouillon = creerBrouillon(lireEtat(), acheteur, bien, an, nouveau);
        setPhase("ecriture");
        setOnglet("email");
        await ecrire(brouillon.objet, (c) => setObjet(c), { vitesse: 90, signal: ctrl.signal });
        await ecrire(brouillon.corps, (c) => setCorps(c), { vitesse: vitesseAdaptee(brouillon.corps, 4, 6.5), signal: ctrl.signal });
        if (brouillon.canaux.includes("sms") && brouillon.sms) {
          await attendre(350, ctrl.signal);
          setOnglet("sms");
          await ecrire(brouillon.sms, (c) => setSms(c), { vitesse: 120, signal: ctrl.signal });
          await attendre(500, ctrl.signal);
          setOnglet("email");
        } else setSms(brouillon.sms ?? "");
        enregistrerMessage(brouillon);
        setMessage(brouillon);
        setPhase("pret");
      } catch {
        /* fermé pendant la rédaction */
      }
    })();
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvert]);

  const envoyer = async () => {
    if (!message) return;
    setPhase("envoi");
    try {
      const envoye = await validerEtEnvoyer(message.id, agentConnecte.id);
      setMessage(envoye);
      setPhase("envoye");
      setTimeout(() => {
        toast.success(`Envoyé à ${acheteur.nom_affiche}`, { description: envoye.canaux.map((c) => (c === "email" ? "E-mail" : "SMS")).join(" et ") });
        surFermer();
      }, 2200);
    } catch (e) {
      setPhase("pret");
      toast.error(e instanceof EnvoiBloque ? e.message : "Envoi impossible.");
    }
  };

  const canaux = message?.canaux ?? (["email", "sms"] as const).filter((c) => accords[c].valide);
  const statut =
    phase === "reflexion"
      ? "L'IA relit la recherche et le bien…"
      : phase === "ecriture"
        ? `L'IA rédige pour ${acheteur.prenom}…`
        : phase === "envoye"
          ? "Envoyé"
          : "Prêt à valider · rien ne part sans votre clic";

  return (
    <Sheet open={ouvert} onOpenChange={(o) => !o && surFermer()}>
      <SheetContent
        side={ordinateur ? "right" : "bottom"}
        className={cn(
          "gap-0 border-0 bg-cream p-0",
          ordinateur ? "w-[520px] max-w-[520px] sm:max-w-[520px]" : "h-[94dvh] rounded-t-panneau",
        )}
      >
        <SheetTitle className="sr-only">Message pour {acheteur.nom_affiche}</SheetTitle>
        <div className="flex h-full flex-col">
          <div className="border-b border-sand-200 px-5 pt-5 pb-4">
            {!ordinateur && <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-sand-300" />}
            <div className="text-[11.5px] font-semibold tracking-[0.16em] text-gold-700 uppercase">Message pour</div>
            <div className="mt-1 font-display text-[24px] leading-tight text-forest-900">{acheteur.nom_affiche}</div>
            <div className="mt-2 flex items-center gap-2 text-[13.5px] text-sand-600">
              {phase === "reflexion" || phase === "ecriture" ? <PointsIA /> : <IconeIA className="size-3.5 text-gold-600" />}
              <AnimatePresence mode="wait">
                <motion.span key={statut} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}>
                  {statut}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <div className="relative flex-1 overflow-y-auto px-4 py-5">
            <div className="mx-auto mb-4 flex w-fit rounded-full bg-sand-100 p-1">
              {(["email", "sms"] as const).map((c) => {
                const actif = onglet === c;
                const autorise = canaux.includes(c);
                return (
                  <button
                    key={c}
                    onClick={() => autorise && setOnglet(c)}
                    disabled={!autorise}
                    className={cn(
                      "relative flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold transition",
                      actif ? "text-forest-900" : "text-sand-600",
                      !autorise && "opacity-40",
                    )}
                  >
                    {actif && <motion.span layoutId="onglet-canal" className="absolute inset-0 rounded-full bg-white shadow-soft" />}
                    <span className="relative flex items-center gap-1.5">
                      {c === "email" ? <Mail className="size-3.5" /> : <MessageSquare className="size-3.5" />}
                      {c === "email" ? "E-mail" : "SMS"}
                      {!autorise && <span className="text-[10.5px] font-medium">· pas d'accord</span>}
                    </span>
                  </button>
                );
              })}
            </div>

            <motion.div variants={variantesEnvol} animate={phase === "envoi" || phase === "envoye" ? "envol" : "repos"}>
              <IAEnTravail actif={phase === "reflexion" || phase === "ecriture"} className="mx-auto w-fit garder-arrondi rounded-[3.1rem]">
                <CadreTelephone>
                  {phase === "reflexion" ? (
                    <div className="space-y-3 p-5">
                      {[0.9, 0.7, 1, 0.85, 0.6, 0.95].map((w, i) => (
                        <motion.div
                          key={i}
                          className="h-3 rounded-full bg-sand-200"
                          style={{ width: `${w * 100}%` }}
                          animate={{ opacity: [0.35, 0.8, 0.35] }}
                          transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.1 }}
                        />
                      ))}
                    </div>
                  ) : onglet === "email" ? (
                    <ApercuEmail
                      objet={objet || " "}
                      corps={corps}
                      bien={bien}
                      correspondance={correspondance}
                      agent={agent}
                      agence={etat.agence}
                      client={acheteur}
                    />
                  ) : (
                    <ApercuSMS sms={sms} bien={phase === "pret" || sms.length > 60 ? bien : undefined} />
                  )}
                </CadreTelephone>
              </IAEnTravail>
            </motion.div>

            <AnimatePresence>{phase === "envoye" && message && <EnvoiReussi message={message} nom={acheteur.nom_affiche} />}</AnimatePresence>
          </div>

          <div className="border-t border-sand-200 bg-white/70 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
            {phase === "pret" || phase === "envoi" ? (
              <>
                <div className="mb-3 flex items-center gap-2 text-[12.5px] text-forest-800">
                  <ShieldCheck className="size-4 text-forest-600" />
                  Accord vérifié : {canaux.map((c) => (c === "email" ? "e-mail" : "SMS")).join(" et ")} · donné par {acheteur.prenom}
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="outline" className="c-carte h-12 flex-1 rounded-2xl border-sand-300 bg-white text-[14.5px]">
                    <Link to="/validation" onClick={surFermer}>
                      <ListChecks className="size-4" /> File de validation
                    </Link>
                  </Button>
                  <Button onClick={envoyer} disabled={phase === "envoi"} className="h-12 flex-[1.4] rounded-2xl bg-forest-800 text-[14.5px] hover:bg-forest-700">
                    {phase === "envoi" ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
                    {phase === "envoi" ? "Envoi…" : "Valider et envoyer"}
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex h-12 items-center justify-center gap-2 text-[14px] text-sand-600">
                {phase === "envoye" ? "Message envoyé ✓" : (
                  <>
                    <PointsIA /> Rédaction en cours…
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
