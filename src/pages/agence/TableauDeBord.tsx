import { useMemo } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { Area, Bar, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { House, KeyRound, FileSignature, Calculator, ArrowUpRight, MapPin, CalendarDays, ChevronRight, Activity } from "lucide-react";
import { useEtat } from "@/demo/store";
import { agentParId } from "@/demo/selecteurs";
import { lundiDe } from "@/demo/temps";
import { BlocAcheteursHero } from "./MesAcheteurs";
import { Carte, CompteurAnime, PhotoBien, TitreSection } from "@/components/corvel/Elements";
import { AvatarInitiales } from "@/components/common/Avatar";
import { heure, relatif } from "@/lib/format";
import { EASE, elementVariants, listeVariants } from "@/lib/motion";
import type { RendezVous } from "@/lib/types";
import { cn } from "@/lib/utils";
import { couleurTheme } from "@/themes/commun";
import { THEME_ID } from "@/themes/actif";

/** Barres arrondies ou franches selon le design. */
const RAYON_BARRE = THEME_ID === "editorial" || THEME_ID === "suisse" ? 0 : THEME_ID === "doux" ? 10 : THEME_ID === "corvel" ? 8 : 4;

const TYPE_RDV: Record<RendezVous["type"], { libelle: string; couleur: string }> = {
  visite: { libelle: "Visite", couleur: "#1F3A2E" },
  estimation: { libelle: "Estimation", couleur: "#C8A96A" },
  signature_compromis: { libelle: "Compromis", couleur: "#6E5A7E" },
  signature_acte: { libelle: "Acte", couleur: "#6E5A7E" },
  rendez_vous: { libelle: "Rendez-vous", couleur: "#4A6378" },
  etat_des_lieux: { libelle: "État des lieux", couleur: "#4A6378" },
};

function Kpi({ icone: Icone, valeur, libelle, detail, lien, index }: { icone: typeof House; valeur: number; libelle: string; detail: string; lien: string; index: number }) {
  return (
    <motion.div variants={elementVariants}>
      <Link to={lien} className="c-carte group block h-full rounded-3xl border border-sand-200/80 bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift sm:p-5">
        <div className="flex items-center justify-between">
          <span className={cn("grid size-10 place-items-center rounded-2xl", index === 0 ? "bg-forest-800 text-gold-300" : "bg-forest-50 text-forest-700")}>
            <Icone className="size-5" />
          </span>
          <ArrowUpRight className="size-4 text-sand-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest-800" />
        </div>
        <CompteurAnime valeur={valeur} duree={1 + index * 0.15} className="mt-4 block font-display text-[44px] leading-none font-light text-forest-900" />
        <div className="mt-2 text-[14.5px] font-semibold text-forest-900">{libelle}</div>
        <div className="mt-0.5 text-[12.5px] text-sand-600">{detail}</div>
      </Link>
    </motion.div>
  );
}

export default function TableauDeBord() {
  const etat = useEtat();
  const stats = useMemo(() => {
    const lundi = new Date(`${lundiDe()}T00:00:00`);
    const dimanche = new Date(lundi.getTime() + 7 * 86400000);
    const visitesSemaine = etat.rdv.filter((r) => r.type === "visite" && new Date(r.debut) >= lundi && new Date(r.debut) < dimanche && r.statut !== "annule");
    return {
      mandats: etat.biens.filter((b) => b.origine === "mandat" && b.transaction === "vente" && (b.statut === "disponible" || b.statut === "sous_offre")).length,
      exclusifs: etat.biens.filter((b) => b.mandat_type === "Exclusif" && b.statut === "disponible").length,
      visites: visitesSemaine.length,
      visitesFaites: visitesSemaine.filter((v) => v.statut === "effectue").length,
      compromis: etat.biens.filter((b) => b.statut === "compromis").length + etat.rdv.filter((r) => r.type === "signature_compromis" && new Date(r.debut) < new Date()).length,
      estimations: etat.estimations.length,
      nouvelles: etat.estimations.filter((e) => e.statut === "nouvelle").length,
    };
  }, [etat]);

  const aujourdhui = useMemo(() => {
    const jour = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
    return etat.rdv
      .filter((r) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date(r.debut)) === jour && r.statut !== "annule")
      .sort((a, b) => a.debut.localeCompare(b.debut));
  }, [etat.rdv]);
  const prochain = aujourdhui.find((r) => new Date(r.fin) > new Date());

  const serie = useMemo(() => {
    const base = [9, 12, 10, 14, 13, 17, 15];
    const offres = [1, 2, 1, 3, 2, 3, 2];
    const sem = (i: number) => {
      const d = new Date(Date.now() - (7 - i) * 7 * 86400000);
      return `S${Math.ceil(((d.getTime() - new Date(d.getFullYear(), 0, 1).getTime()) / 86400000 + 1) / 7)}`;
    };
    return [...base.map((v, i) => ({ semaine: sem(i), visites: v, offres: offres[i] })), { semaine: "Actuelle", visites: stats.visites, offres: 3 }];
  }, [stats.visites]);

  const activite = etat.journal.slice(0, 5);

  return (
    <div>
      <div className="mb-5">
        <div className="text-[11.5px] font-semibold tracking-[0.18em] text-gold-700 uppercase">Tableau de bord</div>
        <h1 className="mt-1 text-[30px] leading-tight font-normal text-forest-900 sm:text-[40px]">
          {new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" }).format(new Date()).replace(/^./, (c) => c.toUpperCase())}
        </h1>
      </div>

      <BlocAcheteursHero compact />

      <motion.div variants={listeVariants(0.07, 0.15)} initial="initial" animate="animate" className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi index={0} icone={House} valeur={stats.mandats} libelle="Mandats en cours" detail={`dont ${stats.exclusifs} exclusifs`} lien="/biens" />
        <Kpi index={1} icone={KeyRound} valeur={stats.visites} libelle="Visites cette semaine" detail={`${stats.visitesFaites} déjà faites`} lien="/visites" />
        <Kpi index={2} icone={FileSignature} valeur={stats.compromis} libelle="Compromis signés" detail="ce mois-ci" lien="/agenda" />
        <Kpi index={3} icone={Calculator} valeur={stats.estimations} libelle="Estimations reçues" detail={`${stats.nouvelles} nouvelles`} lien="/estimations" />
      </motion.div>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <TitreSection
            action={
              <Link to="/agenda" className="inline-flex items-center gap-1 text-[13.5px] font-medium text-forest-800">
                Agenda <ChevronRight className="size-4" />
              </Link>
            }
          >
            Aujourd'hui
          </TitreSection>
          <Carte className="p-2">
            {aujourdhui.length === 0 ? (
              <p className="p-6 text-center text-sand-600">Aucun rendez-vous aujourd'hui.</p>
            ) : (
              <ul>
                {aujourdhui.map((r, i) => {
                  const t = TYPE_RDV[r.type];
                  const agent = agentParId(etat, r.agent_id);
                  const bien = etat.biens.find((b) => b.id === r.bien_id);
                  const passe = new Date(r.fin) < new Date();
                  const estProchain = prochain?.id === r.id;
                  return (
                    <motion.li
                      key={r.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.25 + i * 0.07, ease: EASE }}
                      className={cn("relative flex items-center gap-3 rounded-2xl p-3", estProchain && "bg-gold-50 ring-1 ring-gold-200", passe && "opacity-55")}
                    >
                      <div className="w-12 shrink-0 text-right">
                        <div className="font-display text-[17px] leading-none text-forest-900 tabular">{heure(r.debut).replace(" h ", ":").replace(/ h$/, ":00")}</div>
                      </div>
                      <span className="h-10 w-[3px] shrink-0 rounded-full" style={{ background: t.couleur }} />
                      {bien ? <PhotoBien code={bien.photos[0]} className="size-11 shrink-0 rounded-xl" tailles="48px" /> : <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sand-100 text-sand-500"><MapPin className="size-4" /></span>}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[14px] font-semibold text-forest-900">{(r.titre.split(" · ")[1] ?? r.titre).replace(/^./, (c) => c.toUpperCase())}</div>
                        <div className="truncate text-[12.5px] text-sand-600">
                          {t.libelle}
                          {r.contact_nom ? ` · ${r.contact_nom}` : ""}
                        </div>
                      </div>
                      {estProchain && <span className="hidden shrink-0 rounded-full bg-gold-500 px-2 py-0.5 text-[11px] font-bold text-forest-950 sm:inline">{new Date(r.debut) < new Date() ? "En cours" : relatif(r.debut)}</span>}
                      <AvatarInitiales prenom={agent.prenom} nom={agent.nom} couleur={agent.couleur} taille="sm" />
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </Carte>
        </div>

        <div className="space-y-5">
          <div>
            <TitreSection>Activité des 8 dernières semaines</TitreSection>
            <Carte className="p-4 sm:p-5">
              <div className="mb-3 flex gap-4 text-[12.5px] text-sand-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-forest-800" /> Visites
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-gold-500" /> Offres reçues
                </span>
              </div>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={serie} margin={{ top: 6, right: 4, left: -24, bottom: 0 }}>
                    <defs>
                      <linearGradient id="degradeVisites" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={couleurTheme("forest-800", "#1F3A2E")} stopOpacity={0.95} />
                        <stop offset="100%" stopColor={couleurTheme("forest-600", "#365B49")} stopOpacity={0.75} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="semaine" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: couleurTheme("sand-500", "#968D7F") }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: couleurTheme("sand-500", "#968D7F") }} allowDecimals={false} />
                    <Tooltip
                      cursor={{ fill: "rgba(200,169,106,.12)" }}
                      contentStyle={{ borderRadius: RAYON_BARRE ? 14 : 0, border: `1px solid ${couleurTheme("sand-200", "#E9E3D9")}`, background: couleurTheme("card", "#FFFFFF"), color: couleurTheme("forest-900", "#172C23"), boxShadow: "0 12px 30px -12px rgba(0,0,0,.3)", fontSize: 12.5 }}
                    />
                    <Bar dataKey="visites" name="Visites" fill="url(#degradeVisites)" radius={[RAYON_BARRE, RAYON_BARRE, Math.min(3, RAYON_BARRE), Math.min(3, RAYON_BARRE)]} barSize={22} animationDuration={900} />
                    <Area type="monotone" dataKey="offres" name="Offres" stroke={couleurTheme("gold-500", "#C8A96A")} strokeWidth={2.5} fill={couleurTheme("gold-500", "#C8A96A")} fillOpacity={0.12} animationDuration={1200} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </Carte>
          </div>

          <div>
            <TitreSection>Dernières actions</TitreSection>
            <Carte className="divide-y divide-sand-200 p-0">
              {activite.map((a) => {
                const ag = agentParId(etat, a.agent_id);
                return (
                  <div key={a.id} className="flex items-center gap-3 px-4 py-3">
                    <AvatarInitiales prenom={ag.prenom} nom={ag.nom} couleur={ag.couleur} taille="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] text-forest-900">
                        <span className="font-semibold">{ag.prenom}</span> · {a.action.toLowerCase()}
                      </div>
                      <div className="truncate text-[12px] text-sand-500">{a.cible}</div>
                    </div>
                    <span className="shrink-0 text-[11.5px] text-sand-500">{relatif(a.quand)}</span>
                  </div>
                );
              })}
              {activite.length === 0 && (
                <div className="flex items-center gap-2 p-5 text-[13.5px] text-sand-600">
                  <Activity className="size-4" /> Les validations et envois apparaîtront ici.
                </div>
              )}
            </Carte>
          </div>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-center gap-2 text-[12px] text-sand-500">
        <CalendarDays className="size-3.5" /> Chiffres mis à jour en temps réel
      </div>
    </div>
  );
}

