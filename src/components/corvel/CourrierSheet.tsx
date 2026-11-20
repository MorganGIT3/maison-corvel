// Courrier papier : l'IA écrit la lettre dans un aperçu « papier », puis PDF à télécharger et imprimer.
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, Printer, LoaderCircle, Mailbox } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { IAEnTravail, PointsIA, PhotoBien } from "./Elements";
import { Monogramme } from "@/components/brand/Logo";
import { useEtat } from "@/demo/store";
import { agentParId } from "@/demo/selecteurs";
import { genererCourrierPdf, redigerCourrier } from "@/demo/courrier";
import { attendre, ecrire, vitesseAdaptee } from "@/demo/flux";
import { useOrdinateur } from "@/lib/hooks";
import type { Bien, Client } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CourrierSheet({ client, bien, ouvert, surFermer }: { client: Client; bien?: Bien; ouvert: boolean; surFermer: () => void }) {
  const etat = useEtat();
  const ordinateur = useOrdinateur();
  const agent = agentParId(etat, client.agent_id);
  const [texte, setTexte] = useState("");
  const [phase, setPhase] = useState<"reflexion" | "ecriture" | "pret">("reflexion");
  const [pdf, setPdf] = useState<"" | "creation">("");

  useEffect(() => {
    if (!ouvert) return;
    const ctrl = new AbortController();
    (async () => {
      try {
        setPhase("reflexion");
        setTexte("");
        await attendre(1300, ctrl.signal);
        const acquereurs = bien ? etat.correspondances.filter((c) => c.bien_id === bien.id && c.note >= 70).length : 0;
        const t = redigerCourrier({ client, bien, agence: etat.agence, agent, acquereurs: Math.max(acquereurs, 2) });
        setPhase("ecriture");
        await ecrire(t, (c) => setTexte(c), { vitesse: vitesseAdaptee(t, 4, 6.5), signal: ctrl.signal });
        setPhase("pret");
      } catch {
        /* fermé */
      }
    })();
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvert]);

  const produire = async (imprimer: boolean) => {
    setPdf("creation");
    try {
      const blob = await genererCourrierPdf({ client, bien, agence: etat.agence, agent, texte });
      const url = URL.createObjectURL(blob);
      if (imprimer) {
        window.open(url, "_blank");
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = `courrier-${client.nom.toLowerCase().replace(/[^a-z]+/g, "-")}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      toast.success("Courrier prêt", { description: "PDF A4 avec la photo, le message et la mention pour refuser les prochains courriers." });
    } catch {
      toast.error("Impossible de créer le PDF.");
    } finally {
      setPdf("");
    }
  };

  const paragraphes = texte.split(/\n{2,}/);
  return (
    <Sheet open={ouvert} onOpenChange={(o) => !o && surFermer()}>
      <SheetContent
        side={ordinateur ? "right" : "bottom"}
        className={cn("gap-0 border-0 bg-cream p-0", ordinateur ? "w-[560px] max-w-[560px] sm:max-w-[560px]" : "h-[96dvh] rounded-t-panneau")}
      >
        <SheetTitle className="sr-only">Courrier pour {client.nom_affiche}</SheetTitle>
        <div className="flex h-full flex-col">
          <div className="border-b border-sand-200 px-5 pt-5 pb-4">
            {!ordinateur && <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-sand-300" />}
            <div className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.16em] text-gold-700 uppercase">
              <Mailbox className="size-3.5" /> Courrier papier
            </div>
            <div className="mt-1 font-display text-[24px] leading-tight text-forest-900">Pour {client.nom_affiche}</div>
            <div className="mt-1.5 flex items-center gap-2 text-[13.5px] text-sand-600">
              {phase !== "pret" ? (
                <>
                  <PointsIA /> {phase === "reflexion" ? "L'IA prépare une lettre sobre et respectueuse…" : "L'IA écrit la lettre…"}
                </>
              ) : (
                "Prêt à imprimer · aucun appel, SMS ni e-mail sans accord"
              )}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-5">
            <IAEnTravail actif={phase !== "pret"} className="rounded-[10px]">
              <motion.div
                initial={{ opacity: 0, y: 14, rotate: -0.6 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                className="mx-auto max-w-[460px] overflow-hidden rounded-[10px] bg-white shadow-[0_24px_50px_-24px_rgb(31_58_46/0.5),0_1px_2px_rgb(0_0_0/0.06)]"
              >
                <div className="flex items-center justify-between bg-forest-800 px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <Monogramme taille={30} />
                    <div>
                      <div className="font-display text-[16px] leading-none text-cream">Maison Corvel</div>
                      <div className="mt-1 text-[7.5px] font-semibold tracking-[0.25em] text-gold-300">IMMOBILIER · RENNES</div>
                    </div>
                  </div>
                  <div className="text-right text-[8.5px] leading-tight text-cream/70">
                    {etat.agence.adresse}
                    <br />
                    {etat.agence.telephone}
                  </div>
                </div>
                <div className="h-[2px] bg-gold-500" />
                <div className="px-6 pt-5 pb-6">
                  <div className="ml-auto w-fit text-[11px] leading-snug text-forest-950">
                    <div className="font-semibold">{client.nom_affiche}</div>
                    {(client.adresse ?? "").split(",").map((l) => (
                      <div key={l}>{l.trim()}</div>
                    ))}
                  </div>
                  {bien && <PhotoBien code={bien.photos[0]} className="mt-4 aspect-[2.3/1]" tailles="460px" zoom={false} />}
                  <div className={cn("mt-4 space-y-2.5 text-[11.5px] leading-[1.6] text-forest-950", phase !== "pret" && "stream-caret")}>
                    {paragraphes.map((p, i) => (
                      <p key={i} className={cn("whitespace-pre-line", i === paragraphes.length - 1 && phase === "pret" && "font-display text-[14px] text-forest-900")}>
                        {p}
                      </p>
                    ))}
                  </div>
                  <div className="mt-5 border-t border-gold-300 pt-2.5 text-[8.5px] leading-snug text-sand-500">
                    <span className="font-semibold text-forest-800">Vous ne souhaitez plus recevoir nos courriers ?</span> Dites-le-nous par téléphone, par e-mail ou en renvoyant ce
                    courrier avec la mention « STOP COURRIER ».
                  </div>
                </div>
              </motion.div>
            </IAEnTravail>
          </div>
          <div className="border-t border-sand-200 bg-white/70 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
            <div className="flex gap-2">
              <Button variant="outline" disabled={phase !== "pret" || pdf !== ""} onClick={() => produire(true)} className="c-carte h-12 flex-1 rounded-2xl border-sand-300 bg-white">
                <Printer className="size-4" /> Imprimer
              </Button>
              <Button disabled={phase !== "pret" || pdf !== ""} onClick={() => produire(false)} className="h-12 flex-[1.4] rounded-2xl bg-forest-800 hover:bg-forest-700">
                {pdf ? <LoaderCircle className="size-4 animate-spin" /> : <Download className="size-4" />} Télécharger le PDF
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
