import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";
import { Phone, LockKeyhole } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useEtat } from "@/demo/store";
import { cn } from "@/lib/utils";

export function PublicShell({ children, sansPied = false }: { children: ReactNode; sansPied?: boolean }) {
  const { agence } = useEtat();
  const lien = ({ isActive }: { isActive: boolean }) =>
    cn("rounded-full px-3.5 py-2 text-[14px] transition", isActive ? "bg-white text-forest-900 shadow-soft" : "text-sand-700 hover:text-forest-900");
  return (
    <div className="min-h-dvh bg-cream">
      <header className="sticky top-0 z-30 border-b border-sand-200/60 bg-cream/80 backdrop-blur-xl">
        <div className="safe-top" />
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link to="/site" className="mr-auto">
            <Logo compact />
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/site" end className={lien}>
              Nos biens
            </NavLink>
            <NavLink to="/estimation" className={lien}>
              Estimer mon bien
            </NavLink>
          </nav>
          <a
            href={`tel:${agence.telephone.replace(/\s/g, "")}`}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-forest-800 px-4 text-[13.5px] font-semibold text-cream transition hover:bg-forest-700"
          >
            <Phone className="size-4" />
            <span className="hidden sm:inline">{agence.telephone}</span>
            <span className="sm:hidden">Appeler</span>
          </a>
        </div>
      </header>
      <main>{children}</main>
      {!sansPied && (
        <footer className="mt-16 border-t border-sand-200 bg-white/50">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <Logo />
              <p className="mt-4 max-w-sm text-[14px] text-sand-600">
                {agence.slogan}. Vente, location et estimation à Rennes, du Thabor aux bords de Vilaine.
              </p>
            </div>
            <div className="text-[14px] text-sand-700">
              <div className="mb-2 font-semibold text-forest-900">L'agence</div>
              {agence.adresse}
              <br />
              {agence.ville}
              <br />
              {agence.horaires}
            </div>
            <div className="text-[14px] text-sand-700">
              <div className="mb-2 font-semibold text-forest-900">Contact</div>
              {agence.telephone}
              <br />
              {agence.email}
              <br />
              <Link to="/" className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-sand-500 hover:text-forest-900">
                <LockKeyhole className="size-3.5" /> Espace agence
              </Link>
            </div>
          </div>
          <div className="border-t border-sand-200 px-4 py-4 text-center text-[12px] text-sand-500">
            Démonstration · agence, biens et personnes fictifs · carte © OpenStreetMap · ventes : DVF (data.gouv.fr)
          </div>
        </footer>
      )}
    </div>
  );
}
