import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Phone, MessageSquare, Mail, Lock, Mailbox, ShieldCheck, ShieldOff, QrCode, MicVocal, ChevronRight, X, Scale } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { useEtat } from "@/demo/store";
import { accordsClient, agentParId, CANAUX } from "@/demo/selecteurs";
import { retirerAccord } from "@/demo/actions";
import { AvatarClient, AvatarInitiales } from "@/components/common/Avatar";
import { Carte, PhotoBien, Puce } from "@/components/corvel/Elements";
import { CourrierSheet } from "@/components/corvel/CourrierSheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { dateCourte, dateHeurePrecise, joursRestants, prixCourt, telephone } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { useAgent } from "@/lib/session";
import type { Canal } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IconeIA } from "@/components/corvel/Elements";

const ICONES: Record<Canal, typeof Phone> = { telephone: Phone, sms: MessageSquare, email: Mail };
const NOMS: Record<Canal, string> = { telephone: "Appeler", sms: "SMS", email: "E-mail" };
const NOMS_LONGS: Record<Canal, string> = { telephone: "par téléphone", sms: "par SMS", email: "par e-mail" };

export default function FicheClient() {
  const { id } = useParams();
  const etat = useEtat();
  const agentConnecte = useAgent();
  const client = etat.clients.find((c) => c.id === id);
  const [bloque, setBloque] = useState<Canal | null>(null);
  const [courrier, setCourrier] = useState(false);
  const [oral, setOral] = useState<Canal | null>(null);
  const [note, setNote] = useState("");
  const [qr, setQr] = useState(false);
  const accords = useMemo(() => (client ? accordsClient(etat, client.id) : null), [etat, client]);

  if (!client || !accords) {
    return (
      <div className="py-20 text-center text-sand-600">
        Client introuvable. <Link to="/clients" className="text-forest-800 underline">Retour</Link>
      </div>
    );
  }
  const agent = agentParId(etat, client.agent_id);
  const bien = client.role === "vendeur" ? etat.biens.find((b) => b.vendeur_id === client.id) : client.role === "locataire" ? etat.biens.find((b) => b.id === client.bien_ref) : undefined;
  const preuves = etat.consentements.filter((c) => c.client_id === client.id).sort((a, b) => b.recueilli_le.localeCompare(a.recueilli_le));
  const historique = etat.journal.filter((j) => j.cible.includes(client.nom_affiche));
  const messages = etat.messages.filter((m) => m.client_id === client.id && m.statut === "envoye");
  const lienAccord = `${window.location.origin}/accord/${client.id}`;

  const contacter = (c: Canal) => {
    if (!accords[c].valide) {
      setBloque(c);
      return;
    }
    const num = client.telephone.replace(/\s/g, "");
    window.location.href = c === "telephone" ? `tel:${num}` : c === "sms" ? `sms:${num}` : `mailto:${client.email}`;
  };

  return (
    <div>
      <Link to="/clients" className="mb-4 inline-flex items-center gap-1.5 text-[14px] text-sand-600 transition hover:text-forest-900">
        <ArrowLeft className="size-4" /> Clients
      </Link>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="flex items-start gap-4">
        <AvatarClient nom={client.nom_affiche} taille="xl" />
        <div className="min-w-0 flex-1">
          <div className="text-[11.5px] font-semibold tracking-[0.16em] text-gold-700 uppercase">
            {client.role === "acheteur" ? "Acheteur" : client.role === "vendeur" ? (client.particulier ? "Vendeur particulier" : "Vendeur") : "Locataire"}
          </div>
          <h1 className="mt-0.5 text-[28px] leading-[1.08] font-normal text-forest-900 sm:text-[36px]">{client.nom_affiche}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-sand-600">
            <span className="inline-flex items-center gap-1.5">
              <AvatarInitiales prenom={agent.prenom} nom={agent.nom} couleur={agent.couleur} taille="xs" /> {agent.prenom}
            </span>
            <span>·</span>
            <span>{client.source}</span>
          </div>
        </div>
      </motion.div>

      {/* Actions de contact, verrouillées sans accord */}
      <div className="mt-5 grid grid-cols-3 gap-2">
        {(["telephone", "sms", "email"] as Canal[]).map((c) => {
          const Icone = ICONES[c];
          const ok = accords[c].valide;
          return (
            <motion.button
              key={c}
              whileTap={{ scale: 0.96 }}
              onClick={() => contacter(c)}
              className={cn(
                "relative flex flex-col items-center gap-1.5 rounded-2xl border py-3.5 text-[13.5px] font-semibold transition",
                ok ? "border-forest-800 bg-forest-800 text-cream shadow-[0_10px_22px_-12px_rgb(31_58_46/0.8)]" : "border-sand-200 bg-white text-sand-400",
              )}
            >
              <Icone className="size-5" />
              {NOMS[c]}
              {!ok && (
                <span className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-sand-100">
                  <Lock className="size-3 text-sand-500" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {bloque && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="mt-3 rounded-3xl border border-clay-200 bg-gradient-to-br from-clay-50 to-white p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-clay-500 text-white shadow-[0_10px_20px_-10px_rgb(196_85_60/0.8)]">
                  <ShieldOff className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-display text-[20px] leading-tight text-clay-700">Contact bloqué {NOMS_LONGS[bloque]}</div>
                    <button onClick={() => setBloque(null)} className="text-clay-700/60 hover:text-clay-700" aria-label="Fermer">
                      <X className="size-4" />
                    </button>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-sand-800">
                    {client.prenom} {client.nom} n'a pas donné son accord pour être contacté{client.civilite === "Mme" ? "e" : ""} {NOMS_LONGS[bloque]}.
                    {accords[bloque].statut === "retire" && ` L'accord a été retiré le ${dateCourte(accords[bloque].consentement?.retire_le)}.`}
                    {accords[bloque].statut === "expire" && ` L'accord a expiré le ${dateCourte(accords[bloque].consentement?.expire_le)}.`}
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-sand-600">
                    Depuis le 11 août 2026, une sollicitation commerciale par téléphone, SMS ou e-mail suppose un accord préalable, donné librement, canal par canal, et
                    enregistré avec sa preuve. Le courrier postal reste possible, avec un moyen simple de refuser les suivants.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button onClick={() => setCourrier(true)} className="h-11 rounded-2xl bg-forest-800 px-4 hover:bg-forest-700">
                      <Mailbox className="size-4" /> Préparer un courrier à la place
                    </Button>
                    <Button variant="outline" onClick={() => setQr(true)} className="c-carte h-11 rounded-2xl border-sand-300 bg-white">
                      <QrCode className="size-4" /> Demander son accord
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Carte className="p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-[20px] font-normal text-forest-900">Accord de contact</h2>
              <Button variant="ghost" onClick={() => setQr(true)} className="h-9 rounded-xl text-[13px] text-forest-800">
                <QrCode className="size-4" /> Lien d'accord
              </Button>
            </div>
            <div className="space-y-2">
              {CANAUX.map((c) => {
                const a = accords[c];
                const Icone = ICONES[c];
                const restant = a.consentement && a.valide ? joursRestants(a.consentement.expire_le) : 0;
                return (
                  <div key={c} className={cn("flex items-center gap-3 rounded-2xl border p-3", a.valide ? "border-forest-100 bg-forest-50/60" : "border-sand-200 bg-sand-50")}>
                    <span className={cn("grid size-9 place-items-center rounded-xl", a.valide ? "bg-forest-800 text-cream" : "bg-white text-sand-400")}>
                      <Icone className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-semibold text-forest-900">{c === "telephone" ? "Téléphone" : c === "sms" ? "SMS" : "E-mail"}</div>
                      <div className="text-[12.5px] text-sand-600">
                        {a.valide
                          ? `Accordé le ${dateCourte(a.consentement?.recueilli_le)} · expire dans ${restant} j`
                          : a.statut === "retire"
                            ? `Retiré le ${dateCourte(a.consentement?.retire_le)}${a.consentement?.retrait_mode === "oral" ? " (à l'oral)" : " (lien en un clic)"}`
                            : a.statut === "expire"
                              ? `Expiré le ${dateCourte(a.consentement?.expire_le)}`
                              : "Aucun accord"}
                      </div>
                    </div>
                    {a.valide ? (
                      <Button variant="ghost" onClick={() => setOral(c)} className="h-8 rounded-lg px-2.5 text-[12px] text-sand-600 hover:text-clay-700">
                        <MicVocal className="size-3.5" /> Retrait oral
                      </Button>
                    ) : (
                      <Puce ton="sable">Bloqué</Puce>
                    )}
                  </div>
                );
              })}
            </div>
            {preuves.length > 0 && (
              <details className="c-carte group mt-4 rounded-2xl border border-sand-200 bg-white">
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[13.5px] font-semibold text-forest-900">
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="size-4 text-forest-600" /> Preuves conservées ({preuves.length})
                  </span>
                  <ChevronRight className="size-4 transition group-open:rotate-90" />
                </summary>
                <div className="space-y-3 border-t border-sand-200 px-4 py-3">
                  {preuves.map((p) => (
                    <div key={p.id} className="text-[12.5px] text-sand-700">
                      <div className="font-semibold text-forest-900">
                        {p.canal === "telephone" ? "Téléphone" : p.canal === "sms" ? "SMS" : "E-mail"} · {dateHeurePrecise(p.recueilli_le)} · {p.source}
                      </div>
                      <div className="mt-0.5 text-sand-500">
                        Texte v{p.version} · {p.appareil} · conservé jusqu'au {dateCourte(p.conserver_jusqu_au)} {new Date(p.conserver_jusqu_au).getFullYear()}
                      </div>
                      <p className="mt-1 line-clamp-3 rounded-xl bg-sand-50 p-2.5 italic">« {p.texte} »</p>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </Carte>

          {client.role === "acheteur" && (
            <Link to={`/acheteurs/${client.id}`} className="group flex items-center gap-3 rounded-3xl border border-gold-300/60 bg-gradient-to-br from-gold-50 to-white p-4 shadow-soft">
              <span className="grid size-11 place-items-center rounded-2xl bg-forest-800 text-gold-300">
                <IconeIA className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[18px] text-forest-900">Les biens trouvés par l'IA</div>
                <div className="text-[13px] text-sand-600">Sa recherche, ses notes et ses messages</div>
              </div>
              <ChevronRight className="size-4 text-sand-500 transition group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>

        <div className="space-y-4">
          <Carte className="p-5">
            <h2 className="mb-3 text-[20px] font-normal text-forest-900">Coordonnées</h2>
            <dl className="space-y-2 text-[14px]">
              <div className="flex justify-between gap-3">
                <dt className="text-sand-500">Téléphone</dt>
                <dd className="text-forest-900 tabular">{telephone(client.telephone)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-sand-500">E-mail</dt>
                <dd className="truncate text-forest-900">{client.email}</dd>
              </div>
              {client.adresse && (
                <div className="flex justify-between gap-3">
                  <dt className="text-sand-500">Adresse</dt>
                  <dd className="text-right text-forest-900">{client.adresse}</dd>
                </div>
              )}
            </dl>
            {client.projet && <p className="mt-4 rounded-2xl bg-sand-50 p-3 text-[13.5px] leading-relaxed text-sand-700">{client.projet}</p>}
          </Carte>

          {bien && (
            <Link to={`/biens/${bien.id}`} className="c-carte group block overflow-hidden rounded-3xl border border-sand-200/80 bg-white shadow-soft">
              <PhotoBien code={bien.photos[0]} className="aspect-[16/8]" tailles="480px" />
              <div className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="truncate font-display text-[17px] text-forest-900">{bien.titre}</div>
                  <div className="text-[13px] text-sand-600">
                    {bien.reference} · {bien.source_annonce ?? (bien.origine === "mandat" ? `Mandat ${bien.mandat_type?.toLowerCase() ?? ""}` : "")}
                  </div>
                </div>
                <div className="font-display text-[19px] text-forest-900 tabular">{prixCourt(bien.prix)}</div>
              </div>
            </Link>
          )}

          {(historique.length > 0 || messages.length > 0) && (
            <Carte className="p-5">
              <h2 className="mb-3 text-[20px] font-normal text-forest-900">Historique</h2>
              <ul className="space-y-2.5 text-[13px]">
                {messages.map((m) => (
                  <li key={m.id} className="flex gap-2 text-sand-700">
                    <Mail className="mt-0.5 size-3.5 shrink-0 text-forest-600" />
                    <span>
                      « {m.objet} » envoyé le {dateCourte(m.valide_le)} par {agentParId(etat, m.valide_par).prenom}
                    </span>
                  </li>
                ))}
                {historique.map((h) => (
                  <li key={h.id} className="flex gap-2 text-sand-700">
                    <Scale className="mt-0.5 size-3.5 shrink-0 text-gold-700" />
                    <span>
                      {h.action} · {dateCourte(h.quand)} · {agentParId(etat, h.agent_id).prenom}
                    </span>
                  </li>
                ))}
              </ul>
            </Carte>
          )}
        </div>
      </div>

      <CourrierSheet client={client} bien={bien} ouvert={courrier} surFermer={() => setCourrier(false)} />

      <Dialog open={oral !== null} onOpenChange={(o) => !o && setOral(null)}>
        <DialogContent className="rounded-3xl bg-cream sm:max-w-md">
          <DialogTitle className="font-display text-2xl font-normal text-forest-900">Noter un retrait à l'oral</DialogTitle>
          <DialogDescription className="text-sand-600">
            {client.prenom} a dit ne plus vouloir être contacté{client.civilite === "Mme" ? "e" : ""} {oral ? NOMS_LONGS[oral] : ""} ? Le retrait prend effet tout de suite et
            reste tracé à votre nom.
          </DialogDescription>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Précision (facultatif) : ex. « au téléphone, ce matin »" className="rounded-xl bg-white" />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOral(null)} className="rounded-xl">
              Annuler
            </Button>
            <Button
              onClick={() => {
                if (oral) retirerAccord(client.id, oral, "oral", agentConnecte.id, note || undefined);
                setOral(null);
                setNote("");
                toast.success("Retrait enregistré", { description: "Plus aucun envoi possible sur ce canal." });
              }}
              className="rounded-xl bg-clay-600 hover:bg-clay-700"
            >
              Enregistrer le retrait
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={qr} onOpenChange={setQr}>
        <DialogContent className="rounded-3xl bg-cream sm:max-w-sm">
          <DialogTitle className="font-display text-2xl font-normal text-forest-900">Demander son accord</DialogTitle>
          <DialogDescription className="text-sand-600">
            {client.prenom} scanne ce code avec son téléphone et coche elle-même ou lui-même les canaux qu'il accepte. Rien n'est coché d'avance.
          </DialogDescription>
          <div className="mx-auto rounded-3xl bg-white p-5 shadow-soft">
            <QRCodeSVG value={lienAccord} size={190} fgColor="#1F3A2E" bgColor="#FFFFFF" level="M" />
          </div>
          <Button asChild variant="outline" className="rounded-xl">
            <a href={`/accord/${client.id}`} target="_blank" rel="noreferrer">
              Ouvrir la page d'accord
            </a>
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
