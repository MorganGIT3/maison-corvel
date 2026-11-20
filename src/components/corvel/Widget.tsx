// Widget « Messages 24 h/24 » pour le site de l'agence : l'IA répond à toute heure,
// qualifie le projet et réserve un créneau de visite dans l'agenda de l'agent.
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, CalendarClock, MessageCircle, X, Check, ShieldCheck } from "lucide-react";
import { Monogramme } from "@/components/brand/Logo";
import { PhotoBien } from "./Elements";
import { lireEtat, useEtat } from "@/demo/store";
import { ajouterMessageChat, creneauxLibres, majConversation, majMessageChat, nouvelleConversation, reserverDepuisWidget } from "@/demo/actions";
import { repondre, formatCreneau, SUGGESTIONS } from "@/demo/ia/chat";
import { attendre, ecrire } from "@/demo/flux";
import { prix, loyer } from "@/lib/format";
import type { Canal } from "@/lib/types";
import { cn } from "@/lib/utils";

const CLE = "corvel.widget.conversation";

export function PanneauChat({ surFermer, plein = false }: { surFermer?: () => void; plein?: boolean }) {
  const etat = useEtat();
  const [convId, setConvId] = useState<string | null>(() => {
    try {
      const id = sessionStorage.getItem(CLE);
      return id && lireEtat().conversations.some((c) => c.id === id) ? id : null;
    } catch {
      return null;
    }
  });
  const [texte, setTexte] = useState("");
  const [ecrit, setEcrit] = useState(false);
  const [contact, setContact] = useState({ prenom: "", telephone: "" });
  const [accords, setAccords] = useState<Canal[]>([]);
  const [accordsEnvoyes, setAccordsEnvoyes] = useState(false);
  const fil = useRef<HTMLDivElement>(null);
  const conv = useMemo(() => etat.conversations.find((c) => c.id === convId), [etat.conversations, convId]);

  useEffect(() => {
    if (convId) return;
    const id = nouvelleConversation();
    setConvId(id);
    try {
      sessionStorage.setItem(CLE, id);
    } catch {
      /* ignoré */
    }
  }, [convId]);

  useEffect(() => {
    fil.current?.scrollTo({ top: fil.current.scrollHeight, behavior: "smooth" });
  }, [conv?.messages, ecrit]);

  const envoyer = async (message: string) => {
    if (!conv || !message.trim() || ecrit) return;
    setTexte("");
    ajouterMessageChat(conv.id, { role: "visiteur", texte: message.trim() });
    setEcrit(true);
    await attendre(650 + Math.random() * 500);
    const actuelle = lireEtat().conversations.find((c) => c.id === conv.id)!;
    const r = repondre(lireEtat(), actuelle, message, (agent, bien) => {
      void bien;
      return creneauxLibres(agent, 3, 1);
    });
    const idMsg = ajouterMessageChat(conv.id, { role: "ia", texte: "" });
    setEcrit(false);
    await ecrire(r.texte, (t) => majMessageChat(conv.id, idMsg, { texte: t }), { vitesse: 70 });
    majMessageChat(conv.id, idMsg, { biens: r.biens, creneaux: r.creneaux, formulaire: r.formulaire });
    const champs: Record<string, unknown> = {};
    if (r.qualification) champs.qualification = r.qualification;
    if (r.statut) champs.statut = r.statut;
    if (r.prenom) champs.prenom = r.prenom;
    if (r.telephone) champs.telephone = r.telephone;
    majConversation(conv.id, champs);
    if (r.reserver) reserverDepuisWidget(conv.id, r.reserver);
  };

  const derniereIA = conv ? [...conv.messages].reverse().find((m) => m.role === "ia") : undefined;
  const reserve = conv?.statut === "rdv_pris";

  return (
    <div className={cn("flex h-full flex-col overflow-hidden bg-cream", !plein && "rounded-panneau shadow-[0_30px_80px_-30px_rgb(14_28_22/0.55)] ring-1 ring-black/5")}>
      <div className="flex items-center gap-3 bg-forest-800 px-4 pt-[max(0.9rem,env(safe-area-inset-top))] pb-3.5 text-cream">
        <div className="relative">
          <Monogramme taille={40} />
          <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full bg-emerald-400 ring-2 ring-forest-800" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-display text-[17px] leading-tight">Maison Corvel</div>
          <div className="text-[12px] text-cream/70">Répond en quelques secondes, jour et nuit</div>
        </div>
        {surFermer && (
          <button onClick={surFermer} className="grid size-9 place-items-center rounded-full bg-cream/10 transition hover:bg-cream/20" aria-label="Fermer">
            <X className="size-4" />
          </button>
        )}
      </div>

      <div ref={fil} className="flex-1 space-y-3 overflow-y-auto px-3.5 py-4">
        {conv?.messages.map((m) => (
          <div key={m.id}>
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.22 }}
              className={cn("flex", m.role === "visiteur" ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[84%] rounded-[20px] px-3.5 py-2.5 text-[14.5px] leading-snug",
                  m.role === "visiteur" ? "rounded-br-[6px] bg-forest-800 text-cream" : "rounded-bl-[6px] bg-white text-forest-950 shadow-soft",
                )}
              >
                {m.texte || <span className="text-sand-400">…</span>}
              </div>
            </motion.div>
            {m.biens && m.biens.length > 0 && (
              <div className="-mx-3.5 mt-2 flex snap-x gap-2 overflow-x-auto px-3.5 pb-1 no-scrollbar">
                {m.biens.map((id, i) => {
                  const b = etat.biens.find((x) => x.id === id);
                  if (!b) return null;
                  return (
                    <motion.button
                      key={id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.1 }}
                      onClick={() => envoyer(`Je veux visiter « ${b.titre} »`)}
                      className="c-carte w-[210px] shrink-0 snap-start overflow-hidden rounded-2xl border border-sand-200 bg-white text-left shadow-soft"
                    >
                      <PhotoBien code={b.photos[0]} className="aspect-[16/10]" tailles="210px" />
                      <div className="p-2.5">
                        <div className="line-clamp-1 text-[13px] font-semibold text-forest-900">{b.titre}</div>
                        <div className="mt-0.5 flex items-center justify-between text-[12px]">
                          <span className="font-display text-[15px] text-forest-900 tabular">{b.transaction === "location" ? loyer(b.prix) : prix(b.prix)}</span>
                          <span className="font-semibold text-gold-800">Visiter →</span>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
            {m.creneaux && m.creneaux.length > 1 && m === derniereIA && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {m.creneaux.map((c, i) => (
                  <motion.button
                    key={c.debut}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 + i * 0.08 }}
                    onClick={() => envoyer(formatCreneau(c.debut).replace(/^./, (x) => x.toUpperCase()))}
                    className="inline-flex items-center gap-1.5 rounded-full border border-forest-800/15 bg-white px-3 py-2 text-[13px] font-semibold text-forest-900 shadow-soft transition hover:border-forest-800"
                  >
                    <CalendarClock className="size-3.5 text-gold-700" />
                    {formatCreneau(c.debut).replace(/^./, (x) => x.toUpperCase())}
                  </motion.button>
                ))}
              </div>
            )}
            {m.formulaire === "coordonnees" && m === derniereIA && !reserve && (
              <motion.form
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (contact.prenom && contact.telephone) envoyer(`${contact.prenom}, ${contact.telephone}`);
                }}
                className="mt-2 max-w-[84%] space-y-2 rounded-[20px] bg-white p-3 shadow-soft"
              >
                <input value={contact.prenom} onChange={(e) => setContact({ ...contact, prenom: e.target.value })} placeholder="Prénom" className="h-10 w-full rounded-xl border border-sand-200 bg-cream/60 px-3 text-[15px] outline-none focus:border-forest-700" />
                <input value={contact.telephone} onChange={(e) => setContact({ ...contact, telephone: e.target.value })} placeholder="06 12 34 56 78" inputMode="tel" className="h-10 w-full rounded-xl border border-sand-200 bg-cream/60 px-3 text-[15px] outline-none focus:border-forest-700" />
                <button type="submit" className="h-10 w-full rounded-xl bg-forest-800 text-[14px] font-semibold text-cream">
                  Réserver ce créneau
                </button>
              </motion.form>
            )}
          </div>
        ))}

        {conv && conv.messages.length === 1 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => envoyer(s)} className="rounded-full border border-sand-300 bg-white px-3 py-1.5 text-[13px] text-forest-900 transition hover:border-forest-800">
                {s}
              </button>
            ))}
          </div>
        )}

        {reserve && !accordsEnvoyes && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="max-w-[90%] rounded-[20px] bg-white p-3.5 shadow-soft">
            <div className="text-[13.5px] font-semibold text-forest-900">Voulez-vous recevoir d'autres biens de Maison Corvel ?</div>
            <p className="mt-1 text-[11.5px] leading-snug text-sand-500">Facultatif, canal par canal. Valable 12 mois, retrait en un clic à tout moment.</p>
            <div className="mt-2.5 space-y-1.5">
              {(["sms", "email", "telephone"] as Canal[]).map((c) => {
                const coche = accords.includes(c);
                return (
                  <button
                    key={c}
                    onClick={() => setAccords((a) => (a.includes(c) ? a.filter((x) => x !== c) : [...a, c]))}
                    className={cn("flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[13px]", coche ? "border-forest-700 bg-forest-50" : "border-sand-200")}
                  >
                    <span className={cn("grid size-5 place-items-center rounded-md border-2", coche ? "border-forest-800 bg-forest-800" : "border-sand-300")}>{coche && <Check className="size-3.5 text-cream" strokeWidth={3} />}</span>
                    {c === "sms" ? "Par SMS" : c === "email" ? "Par e-mail" : "Par téléphone"}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => {
                if (conv) majConversation(conv.id, { accords });
                setAccordsEnvoyes(true);
              }}
              className="mt-2.5 h-10 w-full rounded-xl bg-forest-800 text-[13.5px] font-semibold text-cream"
            >
              Valider mes choix
            </button>
          </motion.div>
        )}
        {accordsEnvoyes && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-[12.5px] text-sand-600">
            <ShieldCheck className="size-4 text-forest-600" />
            {accords.length ? `Accord enregistré : ${accords.map((a) => (a === "email" ? "e-mail" : a === "sms" ? "SMS" : "téléphone")).join(", ")}.` : "Aucun contact commercial : c'est noté."}
          </motion.div>
        )}

        <AnimatePresence>
          {ecrit && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex">
              <div className="flex items-center gap-1 rounded-[20px] rounded-bl-[6px] bg-white px-4 py-3.5 shadow-soft">
                {[0, 1, 2].map((i) => (
                  <motion.span key={i} className="size-2 rounded-full bg-sand-400" animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          envoyer(texte);
        }}
        className="flex items-center gap-2 border-t border-sand-200 bg-white px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <input value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Écrivez votre message…" className="h-11 flex-1 rounded-full border border-sand-200 bg-cream/60 px-4 text-[15px] outline-none focus:border-forest-700" />
        <button type="submit" disabled={!texte.trim() || ecrit} className="grid size-11 place-items-center rounded-full bg-forest-800 text-cream transition disabled:opacity-40" aria-label="Envoyer">
          <ArrowUp className="size-5" />
        </button>
      </form>
    </div>
  );
}

export function BulleWidget() {
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <AnimatePresence>
        {ouvert && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 340, damping: 30 }}
            className="fixed inset-0 z-[90] sm:inset-auto sm:right-5 sm:bottom-24 sm:h-[640px] sm:w-[400px]"
          >
            <PanneauChat surFermer={() => setOuvert(false)} />
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {!ouvert && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setOuvert(true)}
            className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[80] flex items-center gap-2.5 rounded-full bg-forest-800 py-2.5 pr-5 pl-2.5 text-cream shadow-[0_18px_40px_-14px_rgb(14_28_22/0.7)] sm:right-5 sm:bottom-5"
          >
            <span className="relative grid size-10 place-items-center rounded-full bg-gold-500 text-forest-950">
              <MessageCircle className="size-5" />
              <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-emerald-400 ring-2 ring-forest-800" />
            </span>
            <span className="text-left">
              <span className="block text-[14px] leading-tight font-semibold">Une question ?</span>
              <span className="block text-[11.5px] leading-tight text-cream/70">Réponse immédiate, 24 h/24</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
