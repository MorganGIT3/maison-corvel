import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, RefreshCw, Wallet, Ruler, BedDouble, Trees, CalendarClock, Landmark, CircleCheck, Sparkle, MapPin, Send, ChevronDown, Check, X, TriangleExclamationPoint } from "lucide-react";
import { useEtat } from "@/demo/store";
import { accordsClient, agentParId, correspondancesAcheteur } from "@/demo/selecteurs";
import { ecarterCorrespondance } from "@/demo/actions";
import { AvatarClient, AvatarInitiales } from "@/components/common/Avatar";
import { AnneauNote, BadgesAccord, Carte, CompteurAnime, IAEnTravail, PhotoBien, PointsIA, Puce } from "@/components/corvel/Elements";
import { RedactionMessage } from "@/components/corvel/RedactionMessage";
import { dateCourte, prixCourt, surface } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { useAgent } from "@/lib/session";
import type { Bien, Correspondance } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { IconeIA } from "@/components/corvel/Elements";

const CarteZone = lazy(() => import("@/components/corvel/CarteZone"));

function Critere({ icone: Icone, label, valeur }: { icone: typeof Wallet; label: string; valeur: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
        <Icone className="size-[17px]" />
      </span>
      <div className="min-w-0">
        <div className="text-[11.5px] font-semibold tracking-[0.08em] text-sand-500 uppercase">{label}</div>
        <div className="text-[14.5px] font-medium text-forest-900">{valeur}</div>
      </div>
    </div>
  );
}

function CarteCorrespondance({
  c,
  index,
  surMessage,
  surEcarter,
  aMessage,
}: {
  c: Correspondance & { bien: Bien };
  index: number;
  surMessage: () => void;
  surEcarter: () => void;
  aMessage: boolean;
}) {
  const b = c.bien;
  const delai = index * 0.14;
  const ext = b.exterieurs[0];
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -28, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: delai, duration: 0.5, ease: EASE }}
      className={cn(
        "group overflow-hidden rounded-panneau border bg-white shadow-soft transition-shadow hover:shadow-lift",
        index === 0 ? "border-gold-300/70 ring-1 ring-gold-200/60" : "border-sand-200/80",
      )}
    >
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
        <Link to={`/biens/${b.id}`} className="relative block">
          <PhotoBien code={b.photos[0]} className="aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[248px]" tailles="(max-width: 640px) 100vw, 420px">
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent sm:hidden" />
            <div className="absolute top-3 left-3 flex gap-1.5">
              {index === 0 && (
                <Puce ton="or" className="shadow-soft">
                  <IconeIA className="size-3" /> Meilleur choix
                </Puce>
              )}
              {b.origine === "annonce" && <Puce ton="blanc">Annonce repérée</Puce>}
              {b.demo_ajout && <Puce ton="blanc">Nouveau</Puce>}
            </div>
            <div className="absolute bottom-3 left-3">
              <AnneauNote note={c.note} taille={62} epaisseur={5} delai={delai + 0.25} surFond />
            </div>
          </PhotoBien>
        </Link>
        <div className="flex min-w-0 flex-col p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-display text-[19px] leading-snug text-forest-900">{b.titre}</h3>
              <div className="mt-1 flex items-center gap-1 text-[13px] text-sand-600">
                <MapPin className="size-3.5 shrink-0" /> <span className="truncate">{b.quartier}</span>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="font-display text-[21px] leading-none text-forest-900 tabular">{prixCourt(b.prix)}</div>
              <div className="mt-1 text-[11.5px] text-sand-500 tabular">{surface(b.surface)}</div>
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[12.5px] text-sand-700">
            <span className="rounded-full bg-sand-100 px-2.5 py-0.5">{b.pieces} p.</span>
            {b.chambres > 0 && <span className="rounded-full bg-sand-100 px-2.5 py-0.5">{b.chambres} ch.</span>}
            {ext && (
              <span className="rounded-full bg-sand-100 px-2.5 py-0.5">
                {ext.type.charAt(0).toUpperCase() + ext.type.slice(1)}
                {ext.surface ? ` ${ext.surface} m²` : ""}
              </span>
            )}
            <span className="rounded-full bg-sand-100 px-2.5 py-0.5">DPE {b.dpe}</span>
          </div>
          <div className="mt-3.5 rounded-2xl bg-gradient-to-br from-gold-50 to-white p-3.5 ring-1 ring-gold-200/50">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-gold-700 uppercase">
              <IconeIA className="size-3" /> Pourquoi il colle
            </div>
            <p className="mt-1.5 text-[14px] leading-relaxed text-forest-950 text-pretty">{c.pourquoi}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {c.points_forts.map((p) => (
              <Puce key={p} ton="foret" icone={<Check className="size-3" strokeWidth={2.6} />}>
                {p}
              </Puce>
            ))}
            {c.vigilance && (
              <Puce ton="argile" icone={<TriangleExclamationPoint className="size-3" />}>
                {c.vigilance}
              </Puce>
            )}
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
            {c.statut === "envoye" ? (
              <span className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-forest-50 px-3.5 text-[13.5px] font-semibold text-forest-800">
                <CircleCheck className="size-4" /> Proposé au client
              </span>
            ) : c.statut === "ecarte" ? (
              <span className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-sand-100 px-3.5 text-[13.5px] text-sand-600">Écarté</span>
            ) : (
              <>
                <Button
                  onClick={surMessage}
                  className={cn(
                    "h-10 rounded-xl px-4 text-[13.5px]",
                    aMessage ? "bg-gold-500 text-forest-950 hover:bg-gold-400" : "bg-forest-800 hover:bg-forest-700",
                  )}
                >
                  {aMessage ? <Send className="size-4" /> : <IconeIA className="size-4" />}
                  {aMessage ? "Voir le message préparé" : "Préparer le message"}
                </Button>
                <Button variant="ghost" onClick={surEcarter} className="h-10 rounded-xl px-3 text-[13.5px] text-sand-600 hover:text-clay-700">
                  <X className="size-4" /> Écarter
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.li>
  );
}

export default function FicheAcheteur() {
  const { id } = useParams();
  const etat = useEtat();
  const agentConnecte = useAgent();
  const acheteur = etat.clients.find((c) => c.id === id && c.role === "acheteur");
  const [phase, setPhase] = useState<"analyse" | "cascade">("analyse");
  const [relance, setRelance] = useState(0);
  const [redaction, setRedaction] = useState<Bien | null>(null);
  const [tout, setTout] = useState(false);

  const corr = useMemo(() => (acheteur ? correspondancesAcheteur(etat, acheteur.id) : []), [etat, acheteur]);
  const nbBiens = corr.length;

  useEffect(() => {
    setPhase("analyse");
    const t = setTimeout(() => setPhase("cascade"), relance ? 2600 : 1250);
    return () => clearTimeout(t);
  }, [relance, id]);

  if (!acheteur || !acheteur.recherche) {
    return (
      <div className="py-20 text-center text-sand-600">
        Acheteur introuvable. <Link to="/" className="text-forest-800 underline">Retour</Link>
      </div>
    );
  }
  const r = acheteur.recherche;
  const prenoms = (acheteur.prenoms_message ?? acheteur.prenom).split(", bonjour ").join(" & ");
  const agent = agentParId(etat, acheteur.agent_id);
  const accords = accordsClient(etat, acheteur.id);
  const visibles = corr.filter((c) => c.note >= 60 && c.statut !== "ecarte").slice(0, 6);
  const autres = corr.filter((c) => !visibles.includes(c));
  const messageEnAttente = (bienId: string) =>
    etat.messages.some((m) => m.correspondance_id === `cor_${acheteur.id}_${bienId}` && m.statut === "a_valider");

  return (
    <div>
      <Link to="/" className="mb-4 inline-flex items-center gap-1.5 text-[14px] text-sand-600 transition hover:text-forest-900">
        <ArrowLeft className="size-4" /> Mes acheteurs
      </Link>

      {/* En-tête acheteur */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="flex items-start gap-4">
        <AvatarClient nom={acheteur.nom_affiche} taille="xl" className="ring-4 ring-white" />
        <div className="min-w-0 flex-1">
          <h1 className="text-[28px] leading-[1.08] font-normal text-forest-900 sm:text-[38px]">{acheteur.nom_affiche}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-sand-600">
            <span className="inline-flex items-center gap-1.5">
              <AvatarInitiales prenom={agent.prenom} nom={agent.nom} couleur={agent.couleur} taille="xs" /> Suivi par {agent.prenom}
            </span>
            <span>·</span>
            <span>Inscrit le {dateCourte(acheteur.cree_le)}</span>
          </div>
          <BadgesAccord accords={accords} className="mt-2.5" />
        </div>
      </motion.div>
      {acheteur.projet && <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-sand-700">{acheteur.projet}</p>}

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Carte className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[20px] font-normal text-forest-900">Sa recherche</h2>
            <Puce ton="or">{r.delai}</Puce>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Critere icone={Wallet} label="Budget" valeur={`${r.budget_min ? `${prixCourt(r.budget_min)} – ` : "jusqu'à "}${prixCourt(r.budget_max)}`} />
            <Critere
              icone={MapPin}
              label="Zone"
              valeur={r.zone.mode === "dessin" ? `Dessinée : ${r.zone.libelle}` : `${r.zone.quartiers.length} quartiers`}
            />
            <Critere icone={Ruler} label="Surface" valeur={`${surface(r.surface_min)} minimum · ${r.types.map((t) => (t === "maison" ? "maison" : "appartement")).join(" ou ")}`} />
            <Critere icone={BedDouble} label="Pièces" valeur={`${r.pieces_min} pièces · ${r.chambres_min} chambre${r.chambres_min > 1 ? "s" : ""} min.`} />
            <Critere
              icone={Trees}
              label="Extérieur"
              valeur={r.exterieur === "indifferent" ? "Indifférent" : `${r.exterieur === "indispensable" ? "Indispensable" : "Souhaité"} : ${(r.exterieur_types ?? []).join(", ")}`}
            />
            <Critere icone={Landmark} label="Financement" valeur={r.financement} />
          </div>
          {r.zone.mode === "quartiers" && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {r.zone.quartiers.map((q) => (
                <Puce key={q}>{q}</Puce>
              ))}
            </div>
          )}
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-sand-200 pt-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 text-[11.5px] font-semibold tracking-[0.08em] text-sand-500 uppercase">Indispensables</div>
              <ul className="space-y-1.5">
                {r.indispensables.map((i) => (
                  <li key={i} className="flex items-start gap-2 text-[14px] text-forest-900">
                    <CircleCheck className="mt-0.5 size-4 shrink-0 text-forest-600" /> {i}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="mb-2 text-[11.5px] font-semibold tracking-[0.08em] text-sand-500 uppercase">Bonus</div>
              <ul className="space-y-1.5">
                {r.bonus.map((i) => (
                  <li key={i} className="flex items-start gap-2 text-[14px] text-forest-900">
                    <Sparkle className="mt-0.5 size-4 shrink-0 text-gold-600" /> {i}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {r.lieux.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {r.lieux.map((l) => (
                <Puce key={l.nom} ton="or" icone={<MapPin className="size-3" />}>
                  {l.nom} · {l.role.toLowerCase()}
                </Puce>
              ))}
            </div>
          )}
        </Carte>
        <Carte className="relative h-[300px] overflow-hidden p-0 lg:h-auto lg:min-h-[420px]">
          <Suspense fallback={<div className="size-full animate-pulse bg-sand-100" />}>
            <CarteZone recherche={r} biens={visibles.map((c) => ({ bien: c.bien, note: c.note }))} />
          </Suspense>
          <div className="pointer-events-none absolute top-3 right-3 z-[400] flex gap-1.5">
            <Puce ton="blanc">
              <CalendarClock className="size-3" /> Recherche toutes les heures
            </Puce>
          </div>
        </Carte>
      </div>

      {/* Les biens trouvés */}
      <div className="mt-10 mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-[11.5px] font-semibold tracking-[0.16em] text-gold-700 uppercase">Classement par l'IA</div>
          <h2 className="mt-1 text-[26px] leading-tight font-normal text-forest-900 sm:text-[30px]">
            Les biens pour {prenoms}
          </h2>
        </div>
        <Button
          variant="outline"
          onClick={() => setRelance((n) => n + 1)}
          disabled={phase === "analyse"}
          className="c-carte h-11 rounded-2xl border-sand-300 bg-white px-4 text-[14px]"
        >
          <RefreshCw className={cn("size-4", phase === "analyse" && "animate-spin")} /> Relancer la recherche
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {phase === "analyse" ? (
          <motion.div key="analyse" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            <IAEnTravail actif className="rounded-panneau">
              <div className="rounded-panneau bg-white p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-forest-800 text-gold-300">
                    <IconeIA className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-[19px] leading-tight text-forest-900">
                      L'IA compare <CompteurAnime valeur={nbBiens} duree={relance ? 2.2 : 1} /> biens
                    </div>
                    <div className="flex items-center gap-2 text-[13.5px] text-sand-600">
                      Mandats et annonces repérées · critères, trajets, budget <PointsIA />
                    </div>
                  </div>
                </div>
                <div className="mt-5 flex gap-2 overflow-hidden">
                  {corr.slice(0, 9).map((c, i) => (
                    <motion.div
                      key={c.bien_id}
                      initial={{ opacity: 0.25, scale: 0.92 }}
                      animate={{ opacity: [0.25, 1, 0.35], scale: [0.92, 1, 0.94] }}
                      transition={{ duration: relance ? 1.2 : 0.8, delay: i * (relance ? 0.16 : 0.08), repeat: Infinity, repeatDelay: 0.6 }}
                      className="w-16 shrink-0"
                    >
                      <PhotoBien code={c.bien.photos[0]} className="aspect-square rounded-xl" tailles="64px" zoom={false} />
                    </motion.div>
                  ))}
                </div>
              </div>
            </IAEnTravail>
          </motion.div>
        ) : (
          <motion.div key={`cascade-${relance}`} initial={{ opacity: 1 }} animate={{ opacity: 1 }}>
            {visibles.length === 0 ? (
              <Carte className="p-8 text-center">
                <p className="font-display text-xl text-forest-900">Aucun bien ne colle encore assez</p>
                <p className="mt-2 text-sand-600">La recherche tourne toutes les heures : dès qu'un nouveau bien correspond, il apparaît ici.</p>
              </Carte>
            ) : (
              <ul className="space-y-4">
                <AnimatePresence>
                  {visibles.map((c, i) => (
                    <CarteCorrespondance
                      key={c.id}
                      c={c}
                      index={i}
                      aMessage={messageEnAttente(c.bien_id)}
                      surMessage={() => setRedaction(c.bien)}
                      surEcarter={() => ecarterCorrespondance(c.id, agentConnecte.id)}
                    />
                  ))}
                </AnimatePresence>
              </ul>
            )}

            {autres.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: visibles.length * 0.14 + 0.3 }} className="mt-6">
                <button
                  onClick={() => setTout((v) => !v)}
                  className="c-carte flex w-full items-center justify-between rounded-2xl border border-sand-200 bg-white px-4 py-3 text-left text-[14px] text-sand-700 transition hover:border-sand-300"
                >
                  <span>
                    {autres.length} autres biens analysés <span className="text-sand-500">· moins adaptés</span>
                  </span>
                  <ChevronDown className={cn("size-4 transition", tout && "rotate-180")} />
                </button>
                <AnimatePresence>
                  {tout && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="c-carte mt-2 divide-y divide-sand-200 overflow-hidden rounded-2xl border border-sand-200 bg-white"
                    >
                      {autres.map((c) => (
                        <li key={c.id} className="flex items-center gap-3 p-3">
                          <PhotoBien code={c.bien.photos[0]} className="size-12 shrink-0 rounded-xl" tailles="48px" />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[14px] font-medium text-forest-900">{c.bien.titre}</div>
                            <div className="line-clamp-1 text-[12.5px] text-sand-600">{c.pourquoi.split(". ").slice(-1)[0]}</div>
                          </div>
                          <div className="text-right">
                            <AnneauNote note={c.note} taille={38} epaisseur={3.5} />
                          </div>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {redaction && (
        <RedactionMessage key={redaction.id} acheteur={acheteur} bien={redaction} ouvert={Boolean(redaction)} surFermer={() => setRedaction(null)} />
      )}
    </div>
  );
}
