import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, MessageSquare, Send, Pencil, Ban, ShieldCheck, LoaderCircle, CircleCheck, Inbox, ArrowLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useEtat } from "@/demo/store";
import { accordsClient, agentParId } from "@/demo/selecteurs";
import { modifierMessage, refuserMessage, validerEtEnvoyer, EnvoiBloque } from "@/demo/actions";
import { ApercuEmail, ApercuSMS, CadreTelephone } from "@/components/corvel/Apercus";
import { EnvoiReussi, variantesEnvol } from "@/components/corvel/Envoi";
import { Carte, EntetePage, PhotoBien, Puce } from "@/components/corvel/Elements";
import { AvatarClient, AvatarInitiales } from "@/components/common/Avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { dateCourte, dateHeure, heure, relatif } from "@/lib/format";
import { elementVariants, listeVariants } from "@/lib/motion";
import { useAgent } from "@/lib/session";
import { useOrdinateur } from "@/lib/hooks";
import type { Canal, Message } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IconeIA } from "@/components/corvel/Elements";

const MOTIFS = ["Bien déjà proposé par téléphone", "Client déjà en négociation", "Ton à revoir", "Bien plus disponible"];

function DetailMessage({ message, surEnvoye, surFiger }: { message: Message; surEnvoye: () => void; surFiger?: (m: Message) => void }) {
  const etat = useEtat();
  const agentConnecte = useAgent();
  const client = etat.clients.find((c) => c.id === message.client_id)!;
  const bien = etat.biens.find((b) => b.id === message.bien_id);
  const correspondance = etat.correspondances.find((c) => c.id === message.correspondance_id);
  const agent = agentParId(etat, client.agent_id);
  const accords = useMemo(() => accordsClient(etat, client.id), [etat, client.id]);
  const [onglet, setOnglet] = useState<Canal>(message.canaux[0] ?? "email");
  const [phase, setPhase] = useState<"apercu" | "edition" | "envoi" | "envoye">("apercu");
  const [envoye, setEnvoye] = useState<Message | null>(null);
  const [refus, setRefus] = useState(false);
  const [motif, setMotif] = useState("");
  const [brouillon, setBrouillon] = useState({ objet: message.objet, corps: message.corps, sms: message.sms ?? "", canaux: message.canaux });

  useEffect(() => {
    setPhase("apercu");
    setOnglet(message.canaux[0] ?? "email");
    setBrouillon({ objet: message.objet, corps: message.corps, sms: message.sms ?? "", canaux: message.canaux });
  }, [message.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const envoyer = async () => {
    surFiger?.(message);
    setPhase("envoi");
    try {
      const m = await validerEtEnvoyer(message.id, agentConnecte.id);
      setEnvoye(m);
      setPhase("envoye");
      setTimeout(surEnvoye, 2300);
    } catch (e) {
      setPhase("apercu");
      toast.error(e instanceof EnvoiBloque ? e.message : "Envoi impossible.");
    }
  };

  const enregistrer = () => {
    modifierMessage(message.id, agentConnecte.id, { ...brouillon, sms: brouillon.sms });
    setPhase("apercu");
    toast.success("Message modifié", { description: "Vos changements apparaissent dans l'aperçu." });
  };

  const confirmerRefus = async () => {
    await refuserMessage(message.id, agentConnecte.id, motif);
    setRefus(false);
    toast("Message refusé", { description: "Il ne partira pas. Le bien reste visible dans la fiche de l'acheteur." });
    surEnvoye();
  };

  return (
    <div className="relative flex h-full flex-col">
      <div className="flex items-start gap-3 px-1 pb-4">
        <AvatarClient nom={client.nom_affiche} taille="lg" />
        <div className="min-w-0 flex-1">
          <div className="font-display text-[21px] leading-tight text-forest-900">{client.nom_affiche}</div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-sand-600">
            <span className="inline-flex items-center gap-1">
              <IconeIA className="size-3.5 text-gold-600" /> Rédigé par l'IA {relatif(message.cree_le)}
            </span>
            {message.modifie_le && <span>· modifié par {agentParId(etat, message.modifie_par).prenom}</span>}
          </div>
        </div>
        {correspondance && <Puce ton="or">{correspondance.note}/100</Puce>}
      </div>

      <div className="mx-auto mb-4 flex w-fit rounded-full bg-sand-100 p-1">
        {(["email", "sms"] as Canal[]).map((c) => {
          const autorise = message.canaux.includes(c);
          const actif = onglet === c;
          return (
            <button
              key={c}
              onClick={() => autorise && setOnglet(c)}
              disabled={!autorise}
              className={cn("relative flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold", actif ? "text-forest-900" : "text-sand-600", !autorise && "opacity-40")}
            >
              {actif && <motion.span layoutId="onglet-file" className="absolute inset-0 rounded-full bg-white shadow-soft" />}
              <span className="relative flex items-center gap-1.5">
                {c === "email" ? <Mail className="size-3.5" /> : <MessageSquare className="size-3.5" />}
                {c === "email" ? "E-mail" : "SMS"}
                {!autorise && <span className="text-[10.5px] font-medium">· pas d'accord</span>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative flex-1">
        {phase === "edition" ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 rounded-3xl bg-white p-4 shadow-soft">
            <label className="block text-[12px] font-semibold tracking-[0.08em] text-sand-500 uppercase">Objet</label>
            <Input value={brouillon.objet} onChange={(e) => setBrouillon({ ...brouillon, objet: e.target.value })} className="h-11 rounded-xl text-[15px]" />
            <label className="block pt-1 text-[12px] font-semibold tracking-[0.08em] text-sand-500 uppercase">E-mail</label>
            <Textarea value={brouillon.corps} onChange={(e) => setBrouillon({ ...brouillon, corps: e.target.value })} className="min-h-[260px] rounded-xl text-[14.5px] leading-relaxed" />
            {message.canaux.includes("sms") && (
              <>
                <label className="flex justify-between pt-1 text-[12px] font-semibold tracking-[0.08em] text-sand-500 uppercase">
                  SMS <span className="tabular normal-case">{brouillon.sms.length} caractères</span>
                </label>
                <Textarea value={brouillon.sms} onChange={(e) => setBrouillon({ ...brouillon, sms: e.target.value })} className="min-h-[110px] rounded-xl text-[14.5px]" />
              </>
            )}
          </motion.div>
        ) : (
          <motion.div variants={variantesEnvol} animate={phase === "envoi" || phase === "envoye" ? "envol" : "repos"}>
            <CadreTelephone>
              {onglet === "email" ? (
                <ApercuEmail objet={message.objet} corps={message.corps} bien={bien} correspondance={correspondance} agent={agent} agence={etat.agence} client={client} />
              ) : (
                <ApercuSMS sms={message.sms ?? ""} bien={bien} heure={heure(new Date()).replace(" h ", ":")} />
              )}
            </CadreTelephone>
          </motion.div>
        )}
        <AnimatePresence>{phase === "envoye" && envoye && <EnvoiReussi message={envoye} nom={client.nom_affiche} />}</AnimatePresence>
      </div>

      <div className={cn("c-carte sticky bottom-0 mt-5 rounded-3xl border border-sand-200 bg-white/90 p-3 shadow-lift backdrop-blur transition-opacity duration-300", phase === "envoye" && "pointer-events-none opacity-0")}>
        {phase === "edition" ? (
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setPhase("apercu")} className="h-12 flex-1 rounded-2xl">
              Annuler
            </Button>
            <Button onClick={enregistrer} className="h-12 flex-[1.5] rounded-2xl bg-forest-800 hover:bg-forest-700">
              Enregistrer les changements
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[12.5px] text-forest-800">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="size-4 text-forest-600" /> Accord vérifié
              </span>
              {message.canaux.map((c) => (
                <span key={c} className="text-sand-600">
                  {c === "email" ? "E-mail" : "SMS"} depuis le {dateCourte(accords[c].consentement?.recueilli_le)}
                </span>
              ))}
            </div>
            <Button
              onClick={envoyer}
              disabled={phase !== "apercu" || message.canaux.length === 0}
              className="h-[52px] w-full rounded-2xl bg-forest-800 text-[15.5px] shadow-[0_12px_24px_-12px_rgb(31_58_46/0.8)] hover:bg-forest-700"
            >
              {phase === "envoi" ? <LoaderCircle className="size-5 animate-spin" /> : <Send className="size-[18px]" />}
              {phase === "envoi" ? "Envoi en cours…" : "Valider et envoyer"}
            </Button>
            <div className="mt-2 flex gap-2">
              <Button variant="outline" onClick={() => setPhase("edition")} disabled={phase !== "apercu"} className="h-11 flex-1 rounded-2xl border-sand-300">
                <Pencil className="size-4" /> Modifier
              </Button>
              <Button
                variant="ghost"
                onClick={() => setRefus(true)}
                disabled={phase !== "apercu"}
                className="h-11 flex-1 rounded-2xl text-clay-700 hover:bg-clay-50 hover:text-clay-700"
              >
                <Ban className="size-4" /> Refuser
              </Button>
            </div>
          </>
        )}
      </div>

      <Dialog open={refus} onOpenChange={setRefus}>
        <DialogContent className="rounded-3xl bg-cream sm:max-w-md">
          <DialogTitle className="font-display text-2xl font-normal text-forest-900">Refuser ce message ?</DialogTitle>
          <DialogDescription className="text-sand-600">Il ne partira pas. Indiquez le motif pour l'historique (facultatif).</DialogDescription>
          <div className="flex flex-wrap gap-2">
            {MOTIFS.map((m) => (
              <button
                key={m}
                onClick={() => setMotif(m)}
                className={cn("rounded-full border px-3 py-1.5 text-[13px] transition", motif === m ? "border-forest-800 bg-forest-800 text-cream" : "border-sand-300 bg-white text-sand-700")}
              >
                {m}
              </button>
            ))}
          </div>
          <Textarea value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="Ou écrivez votre motif…" className="rounded-xl bg-white" />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRefus(false)} className="rounded-xl">
              Annuler
            </Button>
            <Button onClick={confirmerRefus} className="rounded-xl bg-clay-600 hover:bg-clay-700">
              Refuser le message
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LigneMessage({ m, actif, surClic }: { m: Message; actif: boolean; surClic: () => void }) {
  const etat = useEtat();
  const client = etat.clients.find((c) => c.id === m.client_id)!;
  const bien = etat.biens.find((b) => b.id === m.bien_id);
  return (
    <motion.li layout variants={elementVariants} exit={{ opacity: 0, x: -40, height: 0, marginBottom: 0 }}>
      <button
        onClick={surClic}
        className={cn(
          "group flex w-full items-center gap-3 rounded-3xl border p-2.5 pr-3 text-left transition",
          actif ? "border-forest-800/20 bg-white shadow-lift ring-2 ring-forest-800/10" : "border-sand-200/80 bg-white shadow-soft hover:shadow-lift",
        )}
      >
        <PhotoBien code={bien?.photos[0]} className="size-[72px] shrink-0 rounded-2xl" tailles="80px" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[15px] font-semibold text-forest-900">{client.nom_affiche}</span>
            <span className="shrink-0 text-[11.5px] text-sand-500">{relatif(m.cree_le)}</span>
          </div>
          <div className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-sand-700">{m.objet}</div>
          <div className="mt-1.5 flex items-center gap-1.5">
            {m.canaux.includes("email") && (
              <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-forest-800">
                <Mail className="size-3" /> E-mail
              </span>
            )}
            {m.canaux.includes("sms") && (
              <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-forest-800">
                <MessageSquare className="size-3" /> SMS
              </span>
            )}
          </div>
        </div>
        <ChevronRight className="size-4 shrink-0 text-sand-400 lg:hidden" />
      </button>
    </motion.li>
  );
}

export default function FileValidation() {
  const etat = useEtat();
  const ordinateur = useOrdinateur();
  const [vue, setVue] = useState<"file" | "historique">("file");
  const aValider = useMemo(() => etat.messages.filter((m) => m.statut === "a_valider").sort((a, b) => b.cree_le.localeCompare(a.cree_le)), [etat.messages]);
  const historique = useMemo(
    () => etat.messages.filter((m) => m.statut === "envoye" || m.statut === "refuse").sort((a, b) => (b.valide_le ?? b.refuse_le ?? "").localeCompare(a.valide_le ?? a.refuse_le ?? "")),
    [etat.messages],
  );
  const [selection, setSelection] = useState<string | null>(null);
  const [mobileOuvert, setMobileOuvert] = useState(false);
  const [fige, setFige] = useState<Message | null>(null);
  const courant = fige ?? aValider.find((m) => m.id === selection) ?? (ordinateur ? aValider[0] : undefined);

  const apresEnvoi = () => {
    setMobileOuvert(false);
    setSelection(null);
    setTimeout(() => setFige(null), ordinateur ? 0 : 350);
  };

  return (
    <div>
      <Link to="/" className="mb-4 inline-flex items-center gap-1.5 text-[14px] text-sand-600 transition hover:text-forest-900 lg:hidden">
        <ArrowLeft className="size-4" /> Mes acheteurs
      </Link>
      <EntetePage
        surtitre="File de validation"
        titre={
          <>
            {aValider.length > 0 ? (
              <>
                <span className="tabular">{aValider.length}</span> message{aValider.length > 1 ? "s" : ""} à valider
              </>
            ) : (
              "Tout est validé"
            )}
          </>
        }
        sousTitre="Chaque message a été rédigé par l'IA pour un acheteur précis. Rien ne part sans votre clic, et seulement vers les canaux où le client a donné son accord."
      />

      <div className="mb-5 flex w-fit rounded-full bg-sand-100 p-1">
        {(["file", "historique"] as const).map((v) => (
          <button key={v} onClick={() => setVue(v)} className={cn("relative rounded-full px-4 py-1.5 text-[13.5px] font-semibold", vue === v ? "text-forest-900" : "text-sand-600")}>
            {vue === v && <motion.span layoutId="vue-file" className="absolute inset-0 rounded-full bg-white shadow-soft" />}
            <span className="relative">{v === "file" ? `À valider · ${aValider.length}` : "Historique"}</span>
          </button>
        ))}
      </div>

      {vue === "historique" ? (
        <Carte className="divide-y divide-sand-200 overflow-hidden p-0">
          {historique.map((m) => {
            const client = etat.clients.find((c) => c.id === m.client_id)!;
            const qui = agentParId(etat, m.valide_par ?? m.refuse_par);
            const bien = etat.biens.find((b) => b.id === m.bien_id);
            return (
              <div key={m.id} className="flex items-center gap-3 p-4">
                <PhotoBien code={bien?.photos[0]} className="size-12 shrink-0 rounded-xl" tailles="48px" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14.5px] font-semibold text-forest-900">{client.nom_affiche}</div>
                  <div className="truncate text-[13px] text-sand-600">{m.objet}</div>
                  <div className="mt-1 flex items-center gap-1.5 text-[12.5px] text-sand-600">
                    <AvatarInitiales prenom={qui.prenom} nom={qui.nom} couleur={qui.couleur} taille="xs" />
                    {m.statut === "envoye" ? "Validé et envoyé" : "Refusé"} par {qui.prenom} {qui.nom} · {dateHeure(m.valide_le ?? m.refuse_le)}
                  </div>
                  {m.motif_refus && <div className="mt-1 text-[12.5px] text-clay-700 italic">« {m.motif_refus} »</div>}
                </div>
                {m.statut === "envoye" ? <Puce ton="foret" icone={<CircleCheck className="size-3" />}>Envoyé</Puce> : <Puce ton="argile">Refusé</Puce>}
              </div>
            );
          })}
        </Carte>
      ) : aValider.length === 0 ? (
        <Carte className="grid place-items-center px-6 py-16 text-center">
          <span className="grid size-16 place-items-center rounded-3xl bg-forest-50 text-forest-700">
            <Inbox className="size-7" />
          </span>
          <p className="mt-4 font-display text-2xl text-forest-900">Plus rien à valider</p>
          <p className="mt-1 max-w-sm text-sand-600">Dès que la recherche horaire trouve un bien pour un acheteur, l'IA prépare le message et il arrive ici.</p>
        </Carte>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
          <motion.ul variants={listeVariants(0.06)} initial="initial" animate="animate" className="space-y-3">
            <AnimatePresence initial={false}>
              {aValider.map((m) => (
                <LigneMessage
                  key={m.id}
                  m={m}
                  actif={ordinateur && courant?.id === m.id}
                  surClic={() => {
                    setSelection(m.id);
                    if (!ordinateur) setMobileOuvert(true);
                  }}
                />
              ))}
            </AnimatePresence>
          </motion.ul>
          {ordinateur && courant && (
            <div className="sticky top-24 self-start rounded-panneau border border-sand-200/80 bg-gradient-to-b from-white to-cream p-5">
              <DetailMessage key={courant.id} message={courant} surEnvoye={apresEnvoi} surFiger={setFige} />
            </div>
          )}
        </div>
      )}

      {!ordinateur && (
        <Sheet open={mobileOuvert && Boolean(courant)} onOpenChange={setMobileOuvert}>
          <SheetContent side="bottom" className="h-[96dvh] gap-0 overflow-y-auto rounded-t-panneau border-0 bg-cream px-4 pt-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <SheetTitle className="sr-only">Message à valider</SheetTitle>
            <div className="mx-auto mb-4 h-1.5 w-10 shrink-0 rounded-full bg-sand-300" />
            {courant && <DetailMessage key={courant.id} message={courant} surEnvoye={apresEnvoi} surFiger={setFige} />}
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
