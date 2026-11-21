import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Flag, CircleCheck, Info, ScanLine, Scale, Send, Wallet, Percent } from "lucide-react";
import { toast } from "sonner";
import { useEtat, lireEtat } from "@/demo/store";
import { conclureDossier, enregistrerPiece } from "@/demo/actions";
import { lirePiece, synthetiser } from "@/demo/ia/dossier";
import { attendre, ecrire } from "@/demo/flux";
import { ApercuPiece } from "@/components/corvel/ApercuPiece";
import { AvatarClient } from "@/components/common/Avatar";
import { Carte, CompteurAnime, IAEnTravail, PhotoBien, PointsIA } from "@/components/corvel/Elements";
import { Button } from "@/components/ui/button";
import { loyer, prix } from "@/lib/format";
import { EASE } from "@/lib/motion";
import type { Piece } from "@/lib/types";
import { cn } from "@/lib/utils";
import { STATUTS } from "./Locataires";
import { IconeIA } from "@/components/corvel/Elements";

function CartePiece({ piece, enLecture, revelee, index }: { piece: Piece; enLecture: boolean; revelee: boolean; index: number }) {
  const alerte = revelee && piece.statut === "alerte";
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35, ease: EASE }}
      id={`piece-${piece.id}`}
      className={cn("relative scroll-mt-24 rounded-panneau", enLecture && "ai-shimmer")}
    >
      <div
        className={cn(
          "relative flex gap-3.5 rounded-panneau border bg-white p-3.5 shadow-soft transition-colors duration-500",
          alerte ? "border-clay-300 bg-gradient-to-br from-clay-50 to-white" : "border-sand-200/80",
        )}
      >
        <div className="relative shrink-0">
          <ApercuPiece piece={piece} className="h-[112px] w-[86px]" />
          {enLecture && (
            <motion.div
              className="absolute inset-x-0 h-6 bg-gradient-to-b from-transparent via-gold-300/60 to-transparent"
              initial={{ top: "-10%" }}
              animate={{ top: ["-10%", "90%", "-10%"] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-[15px] font-semibold text-forest-900">{revelee || piece.statut !== "a_analyser" ? piece.libelle : "Document"}</div>
              <div className="truncate text-[12px] text-sand-500">{piece.nom}</div>
            </div>
            <AnimatePresence mode="wait">
              {enLecture ? (
                <motion.span key="l" exit={{ opacity: 0 }} className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-2.5 py-1 text-[11.5px] font-semibold text-gold-800">
                  <ScanLine className="size-3.5" /> Lecture
                </motion.span>
              ) : revelee && piece.statut === "alerte" ? (
                <motion.span
                  key="a"
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 14 }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-clay-500 px-2.5 py-1 text-[11.5px] font-bold text-white shadow-[0_8px_18px_-8px_rgb(196_85_60/0.9)]"
                >
                  <motion.span animate={{ rotate: [0, -14, 10, -6, 0] }} transition={{ delay: 0.25, duration: 0.7 }}>
                    <Flag className="size-3.5" />
                  </motion.span>
                  Incohérence
                </motion.span>
              ) : revelee && piece.statut === "info" ? (
                <motion.span key="i" initial={{ scale: 0 }} animate={{ scale: 1 }} className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-2.5 py-1 text-[11.5px] font-semibold text-gold-800">
                  <Info className="size-3.5" /> À noter
                </motion.span>
              ) : revelee && piece.statut === "ok" ? (
                <motion.span key="o" initial={{ scale: 0 }} animate={{ scale: 1 }} className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2.5 py-1 text-[11.5px] font-semibold text-forest-800">
                  <CircleCheck className="size-3.5" /> Cohérent
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
          {revelee && piece.champs && (
            <motion.dl initial="i" animate="a" variants={{ a: { transition: { staggerChildren: 0.06 } } }} className="mt-2.5 grid grid-cols-1 gap-y-1 text-[12.5px] sm:grid-cols-2 sm:gap-x-4">
              {piece.champs.map((c) => (
                <motion.div key={c.label} variants={{ i: { opacity: 0, x: -6 }, a: { opacity: 1, x: 0 } }} className="flex justify-between gap-2 sm:block">
                  <dt className="text-sand-500">{c.label}</dt>
                  <dd className={cn("text-right font-medium tabular sm:text-left", c.alerte ? "font-bold text-clay-600" : "text-forest-900")}>{c.valeur}</dd>
                </motion.div>
              ))}
            </motion.dl>
          )}
          {!revelee && piece.statut === "a_analyser" && !enLecture && <div className="mt-3 space-y-1.5">{[70, 52, 63].map((w) => <div key={w} className="h-2 rounded-full bg-sand-100" style={{ width: `${w}%` }} />)}</div>}
        </div>
      </div>
      <AnimatePresence>
        {revelee && piece.remarque && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ delay: 0.3, duration: 0.35 }}
            className={cn("mx-3 -mt-3 overflow-hidden rounded-b-[20px] border border-t-0 px-4 pt-5 pb-3.5 text-[13.5px] leading-relaxed", piece.statut === "alerte" ? "border-clay-200 bg-clay-50 text-clay-700" : "border-gold-200 bg-gold-50 text-gold-900")}
          >
            <span className="font-semibold">{piece.statut === "alerte" ? "Pourquoi le drapeau rouge : " : "À noter : "}</span>
            {piece.remarque}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FicheDossier() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const etat = useEtat();
  const dossier = etat.dossiers.find((d) => d.id === id);
  const [enCours, setEnCours] = useState<number | null>(null);
  const [revelees, setRevelees] = useState<Set<string>>(() => new Set(dossier?.statut !== "a_analyser" ? dossier?.pieces.map((p) => p.id) : []));
  const [phase, setPhase] = useState<"repos" | "lecture" | "synthese" | "fin">(dossier?.statut === "a_analyser" ? "repos" : "fin");
  const [synthese, setSynthese] = useState(dossier?.synthese ?? "");
  const demarre = useRef(false);

  const analyser = async (signal?: AbortSignal) => {
    const d = lireEtat().dossiers.find((x) => x.id === id);
    if (!d) return;
    const bien = lireEtat().biens.find((b) => b.id === d.bien_id)!;
    const loc = lireEtat().clients.find((c) => c.id === d.locataire_id)!;
    setPhase("lecture");
    let premierePaie = true;
    for (let i = 0; i < d.pieces.length; i++) {
      const p = d.pieces[i];
      setEnCours(i);
      setTimeout(() => document.getElementById(`piece-${p.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
      await attendre(1150, signal);
      let maj: Partial<Piece>;
      if (d.depot_direct) {
        const lu = lirePiece(p.type, p.type === "fiche_paie" && premierePaie, loc.prenom);
        if (p.type === "fiche_paie") premierePaie = false;
        maj = { ...lu };
      } else {
        maj = {
          statut: p.type === "autre" ? "info" : "ok",
          remarque: p.type === "autre" ? "Activité indépendante : les deux derniers avis d'imposition confirment des revenus réguliers. Une attestation comptable récente peut compléter le dossier." : undefined,
        };
      }
      enregistrerPiece(d.id, p.id, maj);
      setRevelees((s) => new Set(s).add(p.id));
      setEnCours(null);
      await attendre(p.type === "fiche_paie" && maj.statut === "alerte" ? 1400 : 420, signal);
    }
    setPhase("synthese");
    setTimeout(() => document.getElementById("synthese-dossier")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    await attendre(1100, signal);
    const apres = lireEtat().dossiers.find((x) => x.id === id)!;
    const r = synthetiser(apres.pieces, bien.prix, loc.prenom);
    await ecrire(r.synthese, (t) => setSynthese(t), { vitesse: 130, signal });
    conclureDossier(d.id, { statut: r.statut, synthese: r.synthese, revenus_mensuels: r.revenus, taux_effort: r.taux });
    setPhase("fin");
  };

  useEffect(() => {
    if (!dossier || dossier.statut !== "a_analyser" || params.get("analyse") !== "1") return;
    const ctrl = new AbortController();
    (async () => {
      try {
        await attendre(700, ctrl.signal);
        if (demarre.current) return;
        demarre.current = true;
        await analyser(ctrl.signal);
      } catch {
        demarre.current = false;
      }
    })();
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!dossier) {
    return (
      <div className="py-20 text-center text-sand-600">
        Dossier introuvable. <Link to="/locataires" className="text-forest-800 underline">Retour</Link>
      </div>
    );
  }
  const loc = etat.clients.find((c) => c.id === dossier.locataire_id);
  const bien = etat.biens.find((b) => b.id === dossier.bien_id);
  const S = STATUTS[dossier.statut];
  const fini = phase === "fin" && dossier.statut !== "a_analyser";

  return (
    <div>
      <Link to="/locataires" className="mb-4 inline-flex items-center gap-1.5 text-[14px] text-sand-600 transition hover:text-forest-900">
        <ArrowLeft className="size-4" /> Dossiers locataires
      </Link>
      <div className="flex items-start gap-4">
        <AvatarClient nom={loc?.nom_affiche ?? "?"} taille="xl" />
        <div className="min-w-0 flex-1">
          <div className="text-[11.5px] font-semibold tracking-[0.16em] text-gold-700 uppercase">Dossier locataire</div>
          <h1 className="mt-0.5 text-[28px] leading-[1.08] font-normal text-forest-900 sm:text-[36px]">{loc?.nom_affiche}</h1>
          <AnimatePresence mode="wait">
            <motion.span
              key={dossier.statut}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn("mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-bold", S.classe)}
            >
              <S.icone className="size-3.5" /> {S.libelle}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      {bien && (
        <div className="c-carte mt-5 flex items-center gap-3 rounded-3xl border border-sand-200/80 bg-white p-2.5 pr-4 shadow-soft">
          <PhotoBien code={bien.photos[0]} className="size-16 shrink-0 rounded-2xl" tailles="64px" />
          <div className="min-w-0 flex-1">
            <div className="truncate font-display text-[16.5px] text-forest-900">{bien.titre}</div>
            <div className="text-[13px] text-sand-600">{bien.quartier}</div>
          </div>
          <div className="text-right font-display text-[18px] text-forest-900 tabular">{loyer(bien.prix)}</div>
        </div>
      )}

      {phase === "repos" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5">
          <Button onClick={() => analyser()} className="h-[52px] w-full rounded-2xl bg-forest-800 text-[15.5px] hover:bg-forest-700 sm:w-auto sm:px-8">
            <IconeIA className="size-5 text-gold-300" /> Lancer l'analyse IA
          </Button>
        </motion.div>
      )}

      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-[22px] font-normal text-forest-900">Les pièces ({dossier.pieces.length})</h2>
        {phase === "lecture" && (
          <span className="inline-flex items-center gap-2 text-[13px] text-sand-600">
            L'IA lit les documents <PointsIA />
          </span>
        )}
      </div>
      <div className="mt-3 space-y-3">
        {dossier.pieces.map((p, i) => (
          <CartePiece key={p.id} piece={p} index={i} enLecture={enCours === i} revelee={revelees.has(p.id)} />
        ))}
      </div>

      {(phase === "synthese" || phase === "fin") && (
        <motion.div id="synthese-dossier" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }} className="mt-6 scroll-mt-24">
          <IAEnTravail actif={phase === "synthese"} className="rounded-panneau">
            <Carte className="p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.14em] text-gold-700 uppercase">
                <IconeIA className="size-3.5" /> L'avis de l'IA sur les documents
              </div>
              {fini && dossier.revenus_mensuels ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-sand-50 p-3.5">
                    <div className="flex items-center gap-1.5 text-[12px] text-sand-500">
                      <Wallet className="size-3.5" /> Revenus mensuels justifiés
                    </div>
                    <div className="mt-1 font-display text-[24px] text-forest-900 tabular">
                      <CompteurAnime valeur={dossier.revenus_mensuels} format={(n) => prix(n)} />
                    </div>
                  </div>
                  <div className={cn("rounded-2xl p-3.5", (dossier.taux_effort ?? 0) > 35 ? "bg-gold-50" : "bg-forest-50")}>
                    <div className="flex items-center gap-1.5 text-[12px] text-sand-500">
                      <Percent className="size-3.5" /> Taux d'effort
                    </div>
                    <div className="mt-1 font-display text-[24px] text-forest-900 tabular">
                      <CompteurAnime valeur={dossier.taux_effort ?? 0} /> %
                    </div>
                  </div>
                </div>
              ) : null}
              <p className={cn("mt-4 text-[15px] leading-relaxed text-forest-950", phase === "synthese" && "stream-caret")}>{synthese || dossier.synthese}</p>
              <div className="mt-4 flex items-start gap-2 rounded-2xl bg-sand-50 p-3 text-[12.5px] text-sand-600">
                <Scale className="mt-0.5 size-4 shrink-0" />
                Analyse fondée uniquement sur la cohérence des documents fournis, jamais sur la personne. La décision revient à l'agent.
              </div>
              {fini && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {dossier.statut !== "complet" && (
                    <Button
                      onClick={() => toast.success("Demande envoyée", { description: `${loc?.prenom} reçoit la liste des pièces à fournir.` })}
                      className="h-11 rounded-2xl bg-forest-800 hover:bg-forest-700"
                    >
                      <Send className="size-4" /> Demander une nouvelle pièce
                    </Button>
                  )}
                  {dossier.statut === "complet" && (
                    <Button onClick={() => toast.success("Dossier transmis au propriétaire")} className="h-11 rounded-2xl bg-forest-800 hover:bg-forest-700">
                      <Send className="size-4" /> Transmettre au propriétaire
                    </Button>
                  )}
                </div>
              )}
            </Carte>
          </IAEnTravail>
        </motion.div>
      )}
    </div>
  );
}
