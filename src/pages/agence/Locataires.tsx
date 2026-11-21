import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Upload, Camera, FolderCheck, Flag, CircleCheck, CircleDashed, FileText, X, ChevronRight, Scale } from "lucide-react";
import { lireEtat, useEtat } from "@/demo/store";
import { apercusLocaux, creerDossier } from "@/demo/actions";
import { libellePiece, typeDepuisNom } from "@/demo/ia/dossier";
import { EntetePage, PhotoBien, Puce } from "@/components/corvel/Elements";
import { ApercuPiece } from "@/components/corvel/ApercuPiece";
import { AvatarClient } from "@/components/common/Avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { loyer } from "@/lib/format";
import { elementVariants, listeVariants } from "@/lib/motion";
import { useOrdinateur } from "@/lib/hooks";
import type { Dossier, Piece } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IconeIA } from "@/components/corvel/Elements";

export const STATUTS: Record<Dossier["statut"], { libelle: string; classe: string; icone: React.ComponentType<{ className?: string; strokeWidth?: number }> }> = {
  alerte: { libelle: "Incohérence", classe: "bg-clay-500 text-white", icone: Flag },
  a_completer: { libelle: "À compléter", classe: "bg-gold-100 text-gold-800", icone: CircleDashed },
  complet: { libelle: "Complet", classe: "bg-forest-800 text-cream", icone: CircleCheck },
  a_analyser: { libelle: "À analyser", classe: "bg-sand-100 text-sand-700", icone: IconeIA },
};

const ORDRE: Dossier["statut"][] = ["alerte", "a_analyser", "a_completer", "complet"];

type Fichier = { id: string; nom: string; taille: number; url?: string; demo?: Omit<Piece, "id"> };

const DEMO: Omit<Piece, "id">[] = [
  { nom: "bulletin-salaire-octobre.pdf", type: "fiche_paie", libelle: "Bulletin de salaire · octobre", statut: "a_analyser", apercu: "paie", taille: 186000, champs: [{ label: "Employeur", valeur: "Atelier Kerbrat SAS" }, { label: "Période", valeur: "Octobre 2026" }, { label: "Salaire brut", valeur: "2 300,00 €" }, { label: "Net à payer", valeur: "2 980,00 €" }] },
  { nom: "avis-imposition-2026.pdf", type: "avis_imposition", libelle: "Avis d'impôt 2026 (revenus 2025)", statut: "a_analyser", apercu: "impots", taille: 242000, champs: [{ label: "Revenu fiscal de référence", valeur: "20 376 €" }] },
  { nom: "contrat-de-travail.pdf", type: "contrat_travail", libelle: "Contrat de travail", statut: "a_analyser", apercu: "contrat", taille: 318000, champs: [{ label: "Type", valeur: "CDI depuis le 01/09/2026" }] },
];

function DeposerDossier({ ouvert, surFermer }: { ouvert: boolean; surFermer: () => void }) {
  const etat = useEtat();
  const navigate = useNavigate();
  const ordinateur = useOrdinateur();
  const locations = etat.biens.filter((b) => b.transaction === "location");
  const [bienId, setBienId] = useState(locations[3]?.id ?? locations[0]?.id);
  const [prenom, setPrenom] = useState("Julie");
  const [nom, setNom] = useState("Moreau");
  const [fichiers, setFichiers] = useState<Fichier[]>([]);
  const photo = useRef<HTMLInputElement>(null);
  const fichier = useRef<HTMLInputElement>(null);

  const ajouter = (liste: FileList | null) => {
    if (!liste) return;
    const nouveaux = [...liste].map((f) => ({
      id: Math.random().toString(36).slice(2),
      nom: f.name || `photo-${Date.now()}.jpg`,
      taille: f.size,
      url: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined,
    }));
    setFichiers((x) => [...x, ...nouveaux]);
  };

  const lancer = () => {
    const pieces: Omit<Piece, "id">[] = fichiers.map((f, i) => {
      if (f.demo) return { ...f.demo, statut: "a_analyser" as const };
      const type = typeDepuisNom(f.nom, i);
      return { nom: f.nom, type, libelle: libellePiece(type, f.nom), statut: "a_analyser" as const, taille: f.taille, apercu: f.url ? "photo" : type === "fiche_paie" ? "paie" : type === "avis_imposition" ? "impots" : type === "contrat_travail" ? "contrat" : type === "piece_identite" ? "identite" : "autre" };
    });
    const id = creerDossier({ prenom: prenom || "Candidat", nom, bienId, pieces });
    const cree = lireEtat().dossiers.find((d) => d.id === id);
    fichiers.forEach((f, i) => {
      if (f.url && cree?.pieces[i]) apercusLocaux.set(cree.pieces[i].id, f.url);
    });
    surFermer();
    navigate(`/locataires/${id}?analyse=1`);
  };

  return (
    <Sheet open={ouvert} onOpenChange={(o) => !o && surFermer()}>
      <SheetContent side={ordinateur ? "right" : "bottom"} className={cn("gap-0 border-0 bg-cream p-0", ordinateur ? "w-[520px] max-w-[520px] sm:max-w-[520px]" : "h-[94dvh] rounded-t-panneau")}>
        <SheetTitle className="sr-only">Déposer un dossier</SheetTitle>
        <div className="flex h-full flex-col">
          <div className="border-b border-sand-200 px-5 pt-5 pb-4">
            {!ordinateur && <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-sand-300" />}
            <div className="text-[11.5px] font-semibold tracking-[0.16em] text-gold-700 uppercase">Nouveau dossier</div>
            <div className="mt-1 font-display text-[24px] leading-tight text-forest-900">Déposer les pièces</div>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
            <div className="grid grid-cols-2 gap-2">
              <Input value={prenom} onChange={(e) => setPrenom(e.target.value)} placeholder="Prénom" className="h-11 rounded-xl bg-white" />
              <Input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Nom" className="h-11 rounded-xl bg-white" />
            </div>
            <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
              {locations.map((b) => (
                <button
                  key={b.id}
                  onClick={() => setBienId(b.id)}
                  className={cn("c-carte w-[150px] shrink-0 snap-start overflow-hidden rounded-2xl border bg-white text-left transition", bienId === b.id ? "border-forest-800 ring-2 ring-forest-800/15" : "border-sand-200")}
                >
                  <PhotoBien code={b.photos[0]} className="aspect-[16/10]" tailles="150px" />
                  <div className="p-2">
                    <div className="truncate text-[12.5px] font-semibold text-forest-900">{b.titre}</div>
                    <div className="text-[11.5px] text-sand-600 tabular">{loyer(b.prix)}</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="c-carte rounded-3xl border-2 border-dashed border-sand-300 bg-white/70 p-5 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-forest-50 text-forest-700">
                <Upload className="size-5" />
              </span>
              <p className="mt-3 font-display text-[18px] text-forest-900">Fiches de paie, avis d'imposition, contrat</p>
              <p className="mt-1 text-[13px] text-sand-600">PDF ou photos. L'IA vérifie que tout concorde.</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => photo.current?.click()} className="c-carte h-12 rounded-2xl border-sand-300 bg-white">
                  <Camera className="size-4" /> Prendre en photo
                </Button>
                <Button variant="outline" onClick={() => fichier.current?.click()} className="c-carte h-12 rounded-2xl border-sand-300 bg-white">
                  <FileText className="size-4" /> Choisir des fichiers
                </Button>
              </div>
              <input ref={photo} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => ajouter(e.target.files)} />
              <input ref={fichier} type="file" accept="image/*,application/pdf" multiple className="hidden" onChange={(e) => ajouter(e.target.files)} />
              <button
                onClick={() => setFichiers(DEMO.map((d, i) => ({ id: `demo${i}`, nom: d.nom, taille: d.taille ?? 0, demo: d })))}
                className="mt-3 text-[13px] font-medium text-gold-800 underline decoration-gold-300 underline-offset-4"
              >
                Utiliser les pièces de démonstration
              </button>
            </div>

            <AnimatePresence>
              {fichiers.map((f, i) => (
                <motion.div key={f.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} className="c-carte flex items-center gap-3 rounded-2xl border border-sand-200 bg-white p-2.5">
                  {f.url ? (
                    <img src={f.url} alt="" className="size-12 rounded-lg object-cover" />
                  ) : (
                    <ApercuPiece piece={{ id: f.id, nom: f.nom, type: f.demo?.type ?? "autre", libelle: "", statut: "a_analyser", apercu: f.demo?.apercu, champs: f.demo?.champs }} className="h-14 w-11 p-1" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-medium text-forest-900">{f.nom}</div>
                    <div className="text-[12px] text-sand-500">{f.demo ? libellePiece(f.demo.type, f.nom) : libellePiece(typeDepuisNom(f.nom, i), f.nom)}</div>
                  </div>
                  <button onClick={() => setFichiers((x) => x.filter((y) => y.id !== f.id))} className="grid size-8 place-items-center rounded-lg text-sand-500 hover:bg-sand-100" aria-label="Retirer">
                    <X className="size-4" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="border-t border-sand-200 bg-white/70 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
            <Button onClick={lancer} disabled={fichiers.length === 0} className="h-[52px] w-full rounded-2xl bg-forest-800 text-[15.5px] hover:bg-forest-700">
              <IconeIA className="size-5 text-gold-300" /> Analyser le dossier ({fichiers.length} pièce{fichiers.length > 1 ? "s" : ""})
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function Locataires() {
  const etat = useEtat();
  const [depot, setDepot] = useState(false);
  const [cle, setCle] = useState(0);
  const dossiers = useMemo(() => [...etat.dossiers].sort((a, b) => ORDRE.indexOf(a.statut) - ORDRE.indexOf(b.statut) || b.cree_le.localeCompare(a.cree_le)), [etat.dossiers]);
  const compte = (s: Dossier["statut"]) => etat.dossiers.filter((d) => d.statut === s).length;

  return (
    <div>
      <EntetePage
        surtitre="Dossiers locataires"
        titre="Des dossiers vérifiés, pièce par pièce"
        sousTitre="L'IA lit chaque document, croise montants, dates et employeur, et lève un drapeau rouge quand quelque chose ne colle pas. Elle juge les documents, jamais la personne."
        actions={
          <Button
            onClick={() => {
              setCle((k) => k + 1);
              setDepot(true);
            }}
            className="h-12 rounded-2xl bg-forest-800 px-5 text-[15px] hover:bg-forest-700"
          >
            <Upload className="size-4" /> Déposer un dossier
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {ORDRE.map((s) => {
          const S = STATUTS[s];
          return (
            <span key={s} className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold", S.classe)}>
              <S.icone className="size-3.5" /> {S.libelle} <span className="tabular opacity-80">{compte(s)}</span>
            </span>
          );
        })}
      </div>

      <motion.ul variants={listeVariants(0.05)} initial="initial" animate="animate" className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {dossiers.map((d) => {
          const loc = etat.clients.find((c) => c.id === d.locataire_id);
          const b = etat.biens.find((x) => x.id === d.bien_id);
          const S = STATUTS[d.statut];
          return (
            <motion.li key={d.id} variants={elementVariants}>
              <Link
                to={`/locataires/${d.id}`}
                className={cn("c-carte group block rounded-3xl border bg-white p-4 shadow-soft transition hover:shadow-lift", d.statut === "alerte" ? "border-clay-200 ring-1 ring-clay-100" : "border-sand-200/80")}
              >
                <div className="flex items-start gap-3">
                  <AvatarClient nom={loc?.nom_affiche ?? "?"} taille="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-display text-[18px] text-forest-900">{loc?.nom_affiche}</div>
                    <div className="truncate text-[13px] text-sand-600">
                      {b?.titre} · {loyer(b?.prix)}
                    </div>
                  </div>
                  <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-bold", S.classe)}>
                    <S.icone className="size-3" /> {S.libelle}
                  </span>
                </div>
                <div className="mt-3.5 flex items-center gap-2">
                  {d.pieces.slice(0, 5).map((p) => (
                    <div key={p.id} className="relative">
                      <ApercuPiece piece={p} className="h-[58px] w-[46px] p-1.5" />
                      {p.statut === "alerte" && (
                        <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-clay-500 text-white ring-2 ring-white">
                          <Flag className="size-2.5" />
                        </span>
                      )}
                    </div>
                  ))}
                  <div className="ml-auto text-right">
                    {d.taux_effort ? (
                      <>
                        <div className="font-display text-[20px] leading-none text-forest-900 tabular">{d.taux_effort} %</div>
                        <div className="mt-1 text-[11.5px] text-sand-500">taux d'effort</div>
                      </>
                    ) : (
                      <Puce>
                        <FolderCheck className="size-3" /> {d.pieces.length} pièces
                      </Puce>
                    )}
                  </div>
                  <ChevronRight className="size-4 text-sand-400 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            </motion.li>
          );
        })}
      </motion.ul>

      <p className="mt-6 flex items-center justify-center gap-2 text-center text-[12.5px] text-sand-500">
        <Scale className="size-3.5" /> Analyse des documents uniquement : aucune décision automatique, aucun critère personnel.
      </p>

      {depot && <DeposerDossier key={cle} ouvert={depot} surFermer={() => setDepot(false)} />}
    </div>
  );
}
