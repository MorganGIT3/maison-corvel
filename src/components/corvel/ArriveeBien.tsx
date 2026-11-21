// Séquence « Ajouter un bien (démo) » : le bien arrive, l'IA le compare aux acheteurs, trouve le bon
// et rédige le message en direct. Tout est enregistré (correspondances, message à valider, notification).
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Send, ArrowRight, MapPin, CircleCheck } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { AnneauNote, IAEnTravail, PhotoBien, PointsIA, Puce } from "./Elements";
import { ApercuEmail, CadreTelephone } from "./Apercus";
import { AvatarClient } from "@/components/common/Avatar";
import { lireEtat, useEtat } from "@/demo/store";
import { agentParId } from "@/demo/selecteurs";
import { ajouterBienDemo, analyserPourAcheteurs, creerBrouillon, enregistrerCorrespondance, enregistrerMessage, notifier } from "@/demo/actions";
import { attendre, ecrire, vitesseAdaptee } from "@/demo/flux";
import { prix, surface } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { useOrdinateur } from "@/lib/hooks";
import type { Bien, Client } from "@/lib/types";
import type { AnalyseCorrespondance } from "@/demo/ia/correspondance";
import { cn } from "@/lib/utils";
import { IconeIA } from "./Elements";

type Etape = "arrivee" | "comparaison" | "trouve" | "redaction" | "pret";

export function ArriveeBien({ ouvert, surFermer }: { ouvert: boolean; surFermer: () => void }) {
  const etat = useEtat();
  const navigate = useNavigate();
  const ordinateur = useOrdinateur();
  const [etape, setEtape] = useState<Etape>("arrivee");
  const [bien, setBien] = useState<Bien | null>(null);
  const [resultats, setResultats] = useState<{ acheteur: Client; analyse: AnalyseCorrespondance }[]>([]);
  const [reveles, setReveles] = useState(0);
  const [pourquoi, setPourquoi] = useState("");
  const [objet, setObjet] = useState("");
  const [corps, setCorps] = useState("");
  const defilement = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    const ctrl = new AbortController();
    (async () => {
      try {
        await attendre(60, ctrl.signal);
        const b = ajouterBienDemo();
        setBien(b);
        setEtape("arrivee");
        await attendre(1700, ctrl.signal);
        const r = analyserPourAcheteurs(b);
        setResultats(r);
        setEtape("comparaison");
        for (let i = 1; i <= r.length; i++) {
          setReveles(i);
          await attendre(170, ctrl.signal);
        }
        await attendre(700, ctrl.signal);
        for (const { acheteur, analyse } of r) {
          if (analyse.note >= 50) enregistrerCorrespondance(acheteur.id, b.id, analyse, "demo");
        }
        const meilleur = r[0];
        setEtape("trouve");
        notifier({
          type: "correspondance",
          titre: `Nouveau bien pour ${meilleur.acheteur.nom_affiche}`,
          corps: `${b.titre} · ${meilleur.analyse.note}/100 · message en préparation`,
          lien: `/acheteurs/${meilleur.acheteur.id}`,
          image: b.photos[0],
        });
        await ecrire(meilleur.analyse.pourquoi, (t) => setPourquoi(t), { vitesse: 95, signal: ctrl.signal });
        await attendre(900, ctrl.signal);
        setEtape("redaction");
        const brouillon = creerBrouillon(lireEtat(), meilleur.acheteur, b, meilleur.analyse, true);
        await attendre(900, ctrl.signal);
        await ecrire(brouillon.objet, (t) => setObjet(t), { vitesse: 90, signal: ctrl.signal });
        await ecrire(brouillon.corps, (t) => setCorps(t), { vitesse: vitesseAdaptee(brouillon.corps, 4, 6), signal: ctrl.signal });
        enregistrerMessage(brouillon);
        setEtape("pret");
      } catch {
        /* fermé en cours de route */
      }
    })();
    return () => ctrl.abort();
  }, [ouvert]);

  useEffect(() => {
    if (etape === "trouve" || etape === "redaction") {
      const t = setTimeout(() => defilement.current?.scrollTo({ top: defilement.current.scrollHeight, behavior: "smooth" }), etape === "redaction" ? 450 : 200);
      return () => clearTimeout(t);
    }
  }, [etape]);

  const meilleur = resultats[0];
  const agent = meilleur ? agentParId(etat, meilleur.acheteur.agent_id) : etat.agents[0];
  const correspondance = meilleur && bien ? etat.correspondances.find((c) => c.id === `cor_${meilleur.acheteur.id}_${bien.id}`) : undefined;

  const titreEtape: Record<Etape, string> = {
    arrivee: "Un nouveau bien vient d'arriver",
    comparaison: `L'IA le compare à vos ${resultats.length || 12} acheteurs`,
    trouve: "Le bon acheteur est trouvé",
    redaction: "L'IA rédige le message",
    pret: "Message prêt à valider",
  };

  return (
    <Sheet open={ouvert} onOpenChange={(o) => !o && surFermer()}>
      <SheetContent
        side={ordinateur ? "right" : "bottom"}
        className={cn("gap-0 border-0 bg-cream p-0", ordinateur ? "w-[560px] max-w-[560px] sm:max-w-[560px]" : "h-[96dvh] rounded-t-panneau")}
      >
        <SheetTitle className="sr-only">Nouveau bien</SheetTitle>
        <div className="flex h-full flex-col">
          <div className="border-b border-sand-200 px-5 pt-5 pb-4">
            {!ordinateur && <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-sand-300" />}
            <div className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.16em] text-gold-700 uppercase">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold-500 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-gold-500" />
              </span>
              Recherche automatique
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={etape}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="mt-1 flex items-center gap-2 font-display text-[24px] leading-tight text-forest-900"
              >
                {titreEtape[etape]}
                {(etape === "comparaison" || etape === "redaction") && <PointsIA />}
              </motion.div>
            </AnimatePresence>
          </div>

          <div ref={defilement} className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
            {bien && (
              <motion.div
                initial={{ opacity: 0, y: -40, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                className="c-carte overflow-hidden rounded-panneau border border-sand-200 bg-white shadow-lift"
              >
                <PhotoBien code={bien.photos[0]} className="aspect-[16/9]" tailles="560px" priorite>
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3">
                    <Puce ton="or">
                      <IconeIA className="size-3" /> Nouveau mandat
                    </Puce>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-4 text-cream">
                    <div className="font-display text-[20px] leading-snug">{bien.titre}</div>
                    <div className="mt-1 flex items-center gap-3 text-[13px] text-cream/80">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5" /> {bien.quartier}
                      </span>
                      <span>{surface(bien.surface)}</span>
                      <span className="font-semibold text-cream">{prix(bien.prix)}</span>
                    </div>
                  </div>
                </PhotoBien>
              </motion.div>
            )}

            {resultats.length > 0 && (etape === "comparaison" || etape === "trouve") && (
              <IAEnTravail actif={etape === "comparaison"} className="rounded-panneau">
                <div className="rounded-panneau bg-white p-4">
                  <div className="grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-6">
                    {resultats.map((r, i) => {
                      const visible = i < reveles;
                      const gagnant = etape === "trouve" && i === 0;
                      return (
                        <motion.div
                          key={r.acheteur.id}
                          initial={{ opacity: 0.3 }}
                          animate={{ opacity: visible ? (etape === "trouve" && !gagnant ? 0.35 : 1) : 0.3, scale: gagnant ? 1.08 : 1 }}
                          transition={{ duration: 0.3 }}
                          className="flex flex-col items-center gap-1.5"
                        >
                          <div className="relative">
                            <AvatarClient nom={r.acheteur.nom_affiche} taille="md" className={cn(gagnant && "ring-4 ring-gold-400")} />
                          </div>
                          {visible ? <AnneauNote note={r.analyse.note} taille={34} epaisseur={3} /> : <div className="size-[34px] rounded-full bg-sand-100" />}
                          <span className="w-full truncate text-center text-[10.5px] text-sand-600">{r.acheteur.prenom}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </IAEnTravail>
            )}

            {meilleur && etape !== "arrivee" && etape !== "comparaison" && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="rounded-panneau border border-gold-300/70 bg-gradient-to-br from-gold-50 to-white p-4 shadow-glow"
              >
                <div className="flex items-center gap-3">
                  <AvatarClient nom={meilleur.acheteur.nom_affiche} taille="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-display text-[19px] text-forest-900">{meilleur.acheteur.nom_affiche}</div>
                    <div className="text-[13px] text-sand-600">Le meilleur acheteur pour ce bien</div>
                  </div>
                  <AnneauNote note={meilleur.analyse.note} taille={58} epaisseur={5} />
                </div>
                <p className={cn("mt-3 text-[14.5px] leading-relaxed text-forest-950", etape === "trouve" && pourquoi.length < meilleur.analyse.pourquoi.length && "stream-caret")}>
                  {pourquoi}
                </p>
              </motion.div>
            )}

            {(etape === "redaction" || etape === "pret") && bien && meilleur && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}>
                <IAEnTravail actif={etape === "redaction"} className="mx-auto w-fit garder-arrondi rounded-[3.1rem]">
                  <CadreTelephone>
                    <ApercuEmail
                      objet={objet || " "}
                      corps={corps}
                      bien={bien}
                      correspondance={correspondance}
                      agent={agent}
                      agence={etat.agence}
                      client={meilleur.acheteur}
                    />
                  </CadreTelephone>
                </IAEnTravail>
              </motion.div>
            )}
          </div>

          <div className="border-t border-sand-200 bg-white/70 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
            {etape === "pret" && meilleur ? (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    surFermer();
                    navigate(`/acheteurs/${meilleur.acheteur.id}`);
                  }}
                  className="c-carte h-12 flex-1 rounded-2xl border-sand-300 bg-white"
                >
                  Voir la fiche <ArrowRight className="size-4" />
                </Button>
                <Button
                  onClick={() => {
                    surFermer();
                    navigate("/validation");
                  }}
                  className="h-12 flex-[1.4] rounded-2xl bg-forest-800 hover:bg-forest-700"
                >
                  <Send className="size-4" /> Valider le message
                </Button>
              </div>
            ) : (
              <div className="flex h-12 items-center justify-center gap-2 text-[14px] text-sand-600">
                {etape === "trouve" ? <CircleCheck className="size-4 text-forest-700" /> : <PointsIA />}
                {etape === "arrivee" ? "Lecture du bien…" : etape === "comparaison" ? "Comparaison en cours…" : etape === "trouve" ? "Correspondance trouvée" : "Rédaction en cours…"}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
