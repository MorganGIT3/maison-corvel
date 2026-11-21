import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Search, Minus, Plus, LoaderCircle, Building, House, CircleCheck, ShieldCheck, TrendingUp, CalendarDays, Ruler } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { CompteurAnime, IAEnTravail, PointsIA } from "@/components/corvel/Elements";
import { CasesAccord } from "@/components/corvel/CasesAccord";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSuggestionsAdresse, type Adresse } from "@/lib/geocodage";
import { chargerVentes, comparables, estimer, redigerAnalyse } from "@/demo/ia/estimation";
import { attendre, ecrire } from "@/demo/flux";
import { enregistrerEstimation } from "@/demo/actions";
import { useEtat } from "@/demo/store";
import { dateCourte, prix, prixCourt } from "@/lib/format";
import { EASE } from "@/lib/motion";
import type { Canal, ResultatEstimation, VenteDVF } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IconeIA } from "@/components/corvel/Elements";

const CarteEstimation = lazy(() => import("@/components/corvel/CarteEstimation"));

type Phase = "saisie" | "carte" | "analyse" | "resultat";

function Choix<T extends string>({ options, valeur, surChange }: { options: { v: T; l: string }[]; valeur: T; surChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => surChange(o.v)}
          className={cn(
            "rounded-full border px-3.5 py-2 text-[13.5px] font-medium transition",
            valeur === o.v ? "border-forest-800 bg-forest-800 text-cream" : "border-sand-200 bg-white text-sand-700 hover:border-sand-300",
          )}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

export default function EstimationPublique() {
  const { agence } = useEtat();
  const [texte, setTexte] = useState("");
  const [adresse, setAdresse] = useState<Adresse | null>(null);
  const [focus, setFocus] = useState(false);
  const { resultats, chargement } = useSuggestionsAdresse(adresse ? "" : texte);
  const [type, setType] = useState<"appartement" | "maison">("appartement");
  const [surface, setSurface] = useState("");
  const [pieces, setPieces] = useState(3);
  const [etat, setEtat] = useState("Bon état");
  const [exterieur, setExterieur] = useState("Balcon");
  const [terrain, setTerrain] = useState("");
  const [phase, setPhase] = useState<Phase>("saisie");
  const [erreur, setErreur] = useState("");
  const [proches, setProches] = useState<VenteDVF[]>([]);
  const [allumees, setAllumees] = useState(0);
  const [resultat, setResultat] = useState<ResultatEstimation | null>(null);
  const [analyse, setAnalyse] = useState("");
  const [ecritureFinie, setEcritureFinie] = useState(false);
  const [accords, setAccords] = useState<Canal[]>([]);
  const [contact, setContact] = useState({ prenom: "", nom: "", email: "", telephone: "" });
  const [envoye, setEnvoye] = useState(false);
  const refCarte = useRef<HTMLDivElement>(null);
  const refResultat = useRef<HTMLDivElement>(null);
  const retenues = useMemo(() => new Set(phase === "resultat" && resultat ? resultat.ventes.map((v) => v.id) : []), [phase, resultat]);

  useEffect(() => {
    chargerVentes().catch(() => undefined);
  }, []);

  const lancer = async () => {
    setErreur("");
    if (!adresse) return setErreur("Choisissez votre adresse dans la liste.");
    if (adresse.citycode !== "35238") return setErreur("Cette démonstration couvre la ville de Rennes : choisissez une adresse à Rennes.");
    const s = Number(surface.replace(",", "."));
    if (!s || s < 9 || s > 1000) return setErreur("Indiquez une surface habitable en m².");
    setPhase("carte");
    setResultat(null);
    setAnalyse("");
    setEcritureFinie(false);
    setAllumees(0);
    if (window.innerWidth < 1024) setTimeout(() => refCarte.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    const ventes = await chargerVentes();
    const demande = { lat: adresse.lat, lng: adresse.lng, type, surface: s, pieces, etat, exterieur, terrain: Number(terrain) || undefined };
    const c = comparables(ventes, demande);
    setProches(c.proches);
    await attendre(1500);
    for (let i = 1; i <= c.proches.length; i++) {
      setAllumees(i);
      await attendre(c.proches.length > 40 ? 38 : 60);
    }
    setPhase("analyse");
    await attendre(1500);
    const r = estimer(demande, c.retenues);
    setResultat(r);
    setPhase("resultat");
    setTimeout(() => refResultat.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
    await attendre(900);
    await ecrire(redigerAnalyse({ ...demande, adresse: adresse.label }, r), (t) => setAnalyse(t), { vitesse: 150 });
    setEcritureFinie(true);
  };

  const envoyer = () => {
    if (!adresse || !resultat) return;
    enregistrerEstimation(
      {
        adresse: adresse.label,
        lat: adresse.lat,
        lng: adresse.lng,
        type,
        surface: Number(surface),
        pieces,
        etat,
        exterieur,
        terrain: Number(terrain) || undefined,
        prenom: contact.prenom || undefined,
        nom: contact.nom || undefined,
        email: contact.email || undefined,
        telephone: contact.telephone || undefined,
        resultat,
        analyse,
      },
      accords,
    );
    setEnvoye(true);
  };

  return (
    <PublicShell>
      <section className="mx-auto max-w-6xl px-4 pt-7 sm:px-6 lg:pt-12">
        <div className="grid grid-cols-1 gap-6 [grid-template-areas:'form'_'carte'_'res'] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-8 lg:[grid-template-areas:'form_carte'_'res_carte']">
          {/* Formulaire */}
          <div className="[grid-area:form]">
            <div className="text-[11.5px] font-semibold tracking-[0.18em] text-gold-700 uppercase">Estimation gratuite · ventes réelles</div>
            <h1 className="mt-2 text-[38px] leading-[1.02] font-normal text-forest-900 sm:text-[52px]">
              Estimez votre bien <em className="font-normal text-gold-700">en deux minutes.</em>
            </h1>
            <p className="mt-3 max-w-lg text-[15.5px] text-sand-600">
              Notre IA compare votre bien aux ventes réellement signées autour de chez vous (données publiques DVF), puis vous donne une fourchette argumentée.
            </p>

            <div className="c-carte mt-6 rounded-panneau border border-sand-200/80 bg-white p-4 shadow-soft sm:p-5">
              <label className="text-[12px] font-semibold tracking-[0.08em] text-sand-500 uppercase">Adresse du bien</label>
              <div className="relative mt-1.5">
                <MapPin className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-forest-700" />
                <Input
                  value={adresse ? adresse.label : texte}
                  onChange={(e) => {
                    setAdresse(null);
                    setTexte(e.target.value);
                  }}
                  onFocus={() => setFocus(true)}
                  onBlur={() => setTimeout(() => setFocus(false), 180)}
                  placeholder="Ex. 12 rue de Paris, Rennes"
                  className="h-[52px] rounded-2xl border-sand-200 bg-cream/60 pl-10 text-[16px]"
                  autoComplete="off"
                />
                {chargement && <LoaderCircle className="absolute top-1/2 right-3.5 size-4 -translate-y-1/2 animate-spin text-sand-500" />}
                <AnimatePresence>
                  {focus && !adresse && resultats.length > 0 && (
                    <motion.ul
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="c-carte absolute inset-x-0 top-full z-40 mt-1.5 overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-lift"
                    >
                      {resultats.map((r) => (
                        <li key={r.label}>
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              setAdresse(r);
                              setFocus(false);
                            }}
                            className="flex w-full items-center gap-2.5 px-3.5 py-3 text-left text-[14.5px] transition hover:bg-sand-50"
                          >
                            <Search className="size-4 shrink-0 text-sand-400" />
                            <span className="truncate text-forest-900">{r.label}</span>
                          </button>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {(["appartement", "maison"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setType(t);
                      setExterieur(t === "maison" ? "Jardin" : "Balcon");
                    }}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-2xl border py-3 text-[14.5px] font-semibold transition",
                      type === t ? "border-forest-800 bg-forest-800 text-cream" : "border-sand-200 bg-white text-sand-700",
                    )}
                  >
                    {t === "maison" ? <House className="size-4" /> : <Building className="size-4" />}
                    {t === "maison" ? "Maison" : "Appartement"}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] font-semibold tracking-[0.08em] text-sand-500 uppercase">Surface</label>
                  <div className="relative mt-1.5">
                    <Input value={surface} onChange={(e) => setSurface(e.target.value.replace(/[^\d,]/g, ""))} inputMode="decimal" placeholder="68" className="h-12 rounded-2xl bg-cream/60 pr-10 text-[16px] tabular" />
                    <span className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[14px] text-sand-500">m²</span>
                  </div>
                </div>
                <div>
                  <label className="text-[12px] font-semibold tracking-[0.08em] text-sand-500 uppercase">Pièces</label>
                  <div className="mt-1.5 flex h-12 items-center justify-between rounded-2xl border border-input bg-cream/60 px-1.5">
                    <button type="button" onClick={() => setPieces((p) => Math.max(1, p - 1))} className="grid size-9 place-items-center rounded-xl text-forest-800 hover:bg-white" aria-label="Moins">
                      <Minus className="size-4" />
                    </button>
                    <span className="font-display text-[20px] text-forest-900 tabular">{pieces}</span>
                    <button type="button" onClick={() => setPieces((p) => Math.min(12, p + 1))} className="grid size-9 place-items-center rounded-xl text-forest-800 hover:bg-white" aria-label="Plus">
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="text-[12px] font-semibold tracking-[0.08em] text-sand-500 uppercase">État</label>
                <div className="mt-1.5">
                  <Choix
                    options={[
                      { v: "À rafraîchir", l: "À rafraîchir" },
                      { v: "Bon état", l: "Bon état" },
                      { v: "Très bon état", l: "Très bon état" },
                    ]}
                    valeur={etat}
                    surChange={setEtat}
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="text-[12px] font-semibold tracking-[0.08em] text-sand-500 uppercase">Extérieur</label>
                <div className="mt-1.5">
                  <Choix
                    options={[
                      { v: "Aucun", l: "Aucun" },
                      { v: "Balcon", l: "Balcon" },
                      { v: "Terrasse", l: "Terrasse" },
                      { v: "Jardin", l: "Jardin" },
                    ]}
                    valeur={exterieur}
                    surChange={setExterieur}
                  />
                </div>
              </div>
              {type === "maison" && (
                <div className="mt-4">
                  <label className="text-[12px] font-semibold tracking-[0.08em] text-sand-500 uppercase">Terrain</label>
                  <div className="relative mt-1.5">
                    <Input value={terrain} onChange={(e) => setTerrain(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="300" className="h-12 rounded-2xl bg-cream/60 pr-10 text-[16px] tabular" />
                    <span className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[14px] text-sand-500">m²</span>
                  </div>
                </div>
              )}

              {erreur && <p className="mt-3 text-[13.5px] text-clay-600">{erreur}</p>}
              <Button
                onClick={lancer}
                disabled={phase === "carte" || phase === "analyse"}
                className="mt-5 h-[54px] w-full rounded-2xl bg-forest-800 text-[16px] shadow-[0_14px_28px_-14px_rgb(31_58_46/0.85)] hover:bg-forest-700"
              >
                {phase === "carte" || phase === "analyse" ? <LoaderCircle className="size-5 animate-spin" /> : <IconeIA className="size-5" />}
                {phase === "carte" ? "Recherche des ventes…" : phase === "analyse" ? "Analyse en cours…" : phase === "resultat" ? "Relancer l'estimation" : "Estimer mon bien"}
              </Button>
            </div>
          </div>

          {/* Carte */}
          <div ref={refCarte} className="scroll-mt-20 [grid-area:carte] lg:sticky lg:top-24 lg:self-start">
            <div className="relative h-[360px] overflow-hidden rounded-panneau border border-sand-200/80 bg-sand-100 shadow-soft sm:h-[440px] lg:h-[calc(100dvh-8rem)]">
              <Suspense fallback={<div className="size-full animate-pulse bg-sand-100" />}>
                <CarteEstimation cible={phase === "saisie" || !adresse ? null : [adresse.lat, adresse.lng]} ventes={proches} allumees={phase === "saisie" ? 0 : allumees} retenues={retenues} />
              </Suspense>
              <AnimatePresence>
                {(phase === "carte" || phase === "analyse") && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 12 }}
                    className="absolute inset-x-3 bottom-3 z-[500] rounded-2xl bg-white/95 p-3.5 shadow-lift backdrop-blur"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-forest-800 text-gold-300">
                        {phase === "carte" ? <MapPin className="size-5" /> : <IconeIA className="size-5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[14.5px] font-semibold text-forest-900">
                          {phase === "carte" ? (
                            <>
                              <span className="tabular">{allumees}</span> ventes réelles autour de chez vous
                            </>
                          ) : (
                            "L'IA sélectionne les ventes comparables…"
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[12.5px] text-sand-600">
                          {phase === "carte" ? "Actes notariés 2023 – 2025 · DVF" : "Surface, date, distance, état"} <PointsIA />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {phase === "saisie" && (
                <div className="pointer-events-none absolute inset-0 z-[500] grid place-items-center bg-gradient-to-t from-cream/90 via-cream/30 to-transparent">
                  <div className="mt-auto mb-6 rounded-full bg-white/90 px-4 py-2 text-[13px] text-sand-700 shadow-soft">Saisissez une adresse à Rennes</div>
                </div>
              )}
            </div>
          </div>

          {/* Résultat */}
          <div ref={refResultat} className="scroll-mt-20 [grid-area:res]">
            <AnimatePresence>
              {phase === "analyse" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <IAEnTravail actif className="rounded-panneau">
                    <div className="rounded-panneau bg-white p-6">
                      <div className="h-4 w-40 animate-pulse rounded-full bg-sand-200" />
                      <div className="mt-4 h-10 w-64 animate-pulse rounded-2xl bg-sand-200" />
                      <div className="mt-4 h-3 w-full animate-pulse rounded-full bg-sand-100" />
                      <div className="mt-2 h-3 w-4/5 animate-pulse rounded-full bg-sand-100" />
                    </div>
                  </IAEnTravail>
                </motion.div>
              )}
            </AnimatePresence>
            {phase === "resultat" && resultat && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                <div className="relative overflow-hidden rounded-panneau bg-forest-800 p-6 text-cream shadow-[0_30px_60px_-30px_rgb(14_28_22/0.75)] sm:p-7">
                  <div className="pointer-events-none absolute -top-20 -right-10 size-64 rounded-full bg-gold-500/25 blur-3xl" />
                  <div className="relative">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-[11.5px] font-semibold tracking-[0.16em] text-gold-300 uppercase">Votre estimation</div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-cream/10 px-2.5 py-1 text-[11.5px] text-cream/85">
                        <ShieldCheck className="size-3.5 text-gold-300" /> Confiance {resultat.confiance}
                      </span>
                    </div>
                    <div className="mt-3 font-display text-[40px] leading-none font-light tabular sm:text-[52px]">
                      <CompteurAnime valeur={resultat.bas} duree={1.3} /> <span className="text-cream/50">–</span>{" "}
                      <CompteurAnime valeur={resultat.haut} duree={1.5} /> <span className="text-[0.6em]">€</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-[13px] text-cream/75">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/10 px-3 py-1">
                        <TrendingUp className="size-3.5 text-gold-300" /> {new Intl.NumberFormat("fr-FR").format(resultat.prix_m2)} €/m²
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/10 px-3 py-1">
                        <CircleCheck className="size-3.5 text-gold-300" /> {resultat.ventes.length} ventes retenues
                      </span>
                    </div>
                  </div>
                </div>

                <div className="c-carte mt-4 rounded-panneau border border-sand-200/80 bg-white p-5 shadow-soft">
                  <div className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.14em] text-gold-700 uppercase">
                    <IconeIA className="size-3.5" /> L'analyse de l'IA
                  </div>
                  <div className={cn("mt-2 space-y-3 text-[15px] leading-relaxed whitespace-pre-line text-forest-950", !ecritureFinie && "stream-caret")}>
                    {analyse || " "}
                  </div>
                </div>

                <div className="mt-6">
                  <h2 className="text-[22px] font-normal text-forest-900">Les ventes que l'IA a retenues</h2>
                  <p className="mt-1 text-[13.5px] text-sand-600">Ventes réelles enregistrées par les notaires, en doré sur la carte.</p>
                  <ul className="mt-3 space-y-2">
                    {resultat.ventes.map((v, i) => (
                      <motion.li
                        key={v.id}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + i * 0.07 }}
                        className="c-carte flex items-center gap-3 rounded-2xl border border-sand-200/80 bg-white p-3"
                      >
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-100 font-display text-[15px] text-gold-800">{i + 1}</span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[14px] font-medium text-forest-900">{v.adresse}</div>
                          <div className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-sand-600">
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="size-3" /> {dateCourte(v.date)} {new Date(v.date).getFullYear()}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Ruler className="size-3" /> {v.surface} m² · {v.pieces} p.
                            </span>
                            <span>{Math.round(v.distance ?? 0)} m</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-display text-[16px] text-forest-900 tabular">{prixCourt(v.valeur)}</div>
                          <div className="text-[11.5px] text-sand-500 tabular">{new Intl.NumberFormat("fr-FR").format(Math.round(v.valeur / v.surface))} €/m²</div>
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <h2 className="text-[22px] font-normal text-forest-900">Être recontacté par l'agence ?</h2>
                  <p className="mt-1 text-[13.5px] text-sand-600">Facultatif. Un conseiller peut affiner cette estimation sur place, gratuitement.</p>
                  {envoye ? (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-start gap-3 rounded-3xl border border-forest-200 bg-forest-50 p-5">
                      <CircleCheck className="mt-0.5 size-6 shrink-0 text-forest-700" />
                      <div>
                        <div className="font-display text-[19px] text-forest-900">Merci, c'est bien reçu.</div>
                        <p className="mt-1 text-[14px] text-sand-700">
                          {accords.length
                            ? `Nous vous recontacterons uniquement par ${accords.map((a) => (a === "email" ? "e-mail" : a === "sms" ? "SMS" : "téléphone")).join(" et ")}, comme vous l'avez choisi.`
                            : "Vous n'avez coché aucune case : nous ne vous contacterons pas. Votre estimation reste disponible sur cette page."}
                        </p>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <Input value={contact.prenom} onChange={(e) => setContact({ ...contact, prenom: e.target.value })} placeholder="Prénom" className="h-12 rounded-2xl bg-white text-[15px]" />
                        <Input value={contact.nom} onChange={(e) => setContact({ ...contact, nom: e.target.value })} placeholder="Nom" className="h-12 rounded-2xl bg-white text-[15px]" />
                      </div>
                      <Input value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} placeholder="E-mail" type="email" className="h-12 rounded-2xl bg-white text-[15px]" />
                      <Input value={contact.telephone} onChange={(e) => setContact({ ...contact, telephone: e.target.value })} placeholder="Téléphone" inputMode="tel" className="h-12 rounded-2xl bg-white text-[15px]" />
                      <CasesAccord agence={agence} valeur={accords} surChange={setAccords} />
                      <Button onClick={envoyer} className="h-[52px] w-full rounded-2xl bg-forest-800 text-[15.5px] hover:bg-forest-700">
                        Envoyer à l'agence
                      </Button>
                    </div>
                  )}
                </div>
                <p className="mt-6 text-center text-[12px] text-sand-500">Estimation indicative fondée sur {resultat.ventes.length} ventes DVF · {prix(resultat.median)} en valeur centrale</p>
              </motion.div>
            )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
