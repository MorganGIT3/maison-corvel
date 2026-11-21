import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight, MapPinned, Users, Calculator, KeyRound, House } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { BulleWidget } from "@/components/corvel/Widget";
import { PhotoBien } from "@/components/corvel/Elements";
import { AvatarInitiales } from "@/components/common/Avatar";
import { useEtat } from "@/demo/store";
import { prix, surface } from "@/lib/format";
import { urlPhoto } from "@/lib/photos";
import { EASE } from "@/lib/motion";
import { IconeIA } from "@/components/corvel/Elements";

export default function SiteVitrine() {
  const etat = useEtat();
  const vitrine = etat.biens.filter((b) => b.origine === "mandat" && b.transaction === "vente" && b.statut === "disponible").slice(0, 6);
  return (
    <PublicShell>
      <section className="relative mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="relative overflow-hidden rounded-panneau bg-forest-900">
          <motion.img
            src={urlPhoto("R6", 1800)}
            alt="Rennes, parc et Parlement"
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.6, ease: EASE }}
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/40 to-forest-950/20" />
          <div className="relative flex min-h-[520px] flex-col justify-end p-6 sm:min-h-[560px] sm:p-12">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6, ease: EASE }}>
              <div className="text-[12px] font-semibold tracking-[0.2em] text-gold-300 uppercase">Agence immobilière · Rennes</div>
              <h1 className="mt-3 max-w-2xl text-[44px] leading-[1.02] font-light text-cream sm:text-[68px]">
                Le bon bien,
                <br />
                <em className="font-normal text-gold-300">au bon moment.</em>
              </h1>
              <p className="mt-4 max-w-xl text-[16px] text-cream/80">
                Notre IA compare chaque nouveau bien à votre recherche, toutes les heures. Vous êtes prévenu le premier, avec un message écrit pour vous.
              </p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5, ease: EASE }} className="mt-7 grid grid-cols-1 gap-2 sm:flex">
              <a href="#biens" className="inline-flex h-[52px] items-center justify-center gap-2 rounded-2xl bg-cream px-6 text-[15px] font-semibold text-forest-900 transition hover:bg-white">
                <House className="size-4" /> Voir nos biens
              </a>
              <Link to="/estimation" className="inline-flex h-[52px] items-center justify-center gap-2 rounded-2xl bg-gold-500 px-6 text-[15px] font-semibold text-forest-950 transition hover:bg-gold-400">
                <Calculator className="size-4" /> Estimer mon bien
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { i: IconeIA, t: "Des biens choisis pour vous", d: "Chaque nouveau mandat est noté sur 100 par rapport à votre recherche, avec deux phrases pour expliquer pourquoi." },
            { i: MapPinned, t: "Estimation sur ventes réelles", d: "Une fourchette argumentée par les ventes notariées autour de chez vous, en deux minutes." },
            { i: Users, t: "Quatre conseillers du quartier", d: "Rien ne part sans un humain : chaque message est relu et validé par votre conseiller." },
          ].map(({ i: I, t, d }, k) => (
            <motion.div
              key={t}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: k * 0.08, duration: 0.45 }}
              className="c-carte rounded-3xl border border-sand-200/80 bg-white p-5 shadow-soft"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-forest-800 text-gold-300">
                <I className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-[21px] leading-tight text-forest-900">{t}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-sand-600">{d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="biens" className="mx-auto mt-16 max-w-6xl scroll-mt-20 px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-[12px] font-semibold tracking-[0.18em] text-gold-700 uppercase">À vendre</div>
            <h2 className="mt-1 text-[32px] leading-tight font-normal text-forest-900 sm:text-[40px]">Nos biens du moment</h2>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vitrine.map((b, i) => (
            <motion.div key={b.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ delay: (i % 3) * 0.08, duration: 0.45 }}>
              <Link to={`/b/${b.id}`} className="c-carte group block overflow-hidden rounded-panneau border border-sand-200/80 bg-white shadow-soft transition hover:shadow-lift">
                <PhotoBien code={b.photos[0]} className="aspect-[4/3]" tailles="(max-width: 640px) 100vw, 400px">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3.5 font-display text-[24px] text-white tabular drop-shadow">{prix(b.prix)}</div>
                </PhotoBien>
                <div className="p-4">
                  <h3 className="line-clamp-1 font-display text-[18px] text-forest-900">{b.titre}</h3>
                  <div className="mt-1 text-[13px] text-sand-600">
                    {b.quartier} · {surface(b.surface)} · {b.pieces} pièces
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-6 rounded-panneau bg-forest-800 p-6 text-cream sm:p-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="text-[12px] font-semibold tracking-[0.18em] text-gold-300 uppercase">L'équipe</div>
            <h2 className="mt-2 text-[30px] leading-tight font-light sm:text-[40px]">Quatre conseillers, un seul quartier : le vôtre.</h2>
            <p className="mt-3 max-w-lg text-[15px] text-cream/75">Vente, location, estimation et gestion. L'IA prépare, nous décidons, et nous vous répondons de vive voix.</p>
            <Link to="/estimation" className="mt-6 inline-flex h-12 items-center gap-2 rounded-2xl bg-gold-500 px-5 text-[15px] font-semibold text-forest-950">
              Estimer mon bien <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {etat.agents.map((a) => (
              <div key={a.id} className="rounded-2xl bg-cream/8 p-3.5 ring-1 ring-cream/10">
                <AvatarInitiales prenom={a.prenom} nom={a.nom} couleur={a.couleur === "#1F3A2E" ? "#C8A96A" : a.couleur} taille="lg" />
                <div className="mt-2.5 font-display text-[16px]">
                  {a.prenom} {a.nom}
                </div>
                <div className="text-[12px] text-cream/60">{a.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-10 flex max-w-6xl items-center gap-3 px-4 text-[14px] text-sand-600 sm:px-6">
        <KeyRound className="size-4 text-gold-700" /> Une question à 23 h ? Notre assistant répond tout de suite et réserve votre visite.
      </section>
      <BulleWidget />
    </PublicShell>
  );
}
