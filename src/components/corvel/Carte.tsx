// Cartes Leaflet (fond OpenStreetMap, rendu CARTO Voyager) avec marqueurs Corvel.
import { useEffect, type ReactNode } from "react";
import { MapContainer, TileLayer, Marker, Polygon, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import { cn } from "@/lib/utils";

export const FOND_CARTE = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
};

export function CarteBase({
  centre,
  zoom = 14,
  children,
  className,
  interactive = true,
}: {
  centre: [number, number];
  zoom?: number;
  children?: ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <MapContainer
      center={centre}
      zoom={zoom}
      zoomControl={interactive}
      scrollWheelZoom={false}
      dragging={interactive}
      touchZoom={interactive}
      doubleClickZoom={interactive}
      attributionControl
      className={cn("size-full", className)}
    >
      <TileLayer url={FOND_CARTE.url} attribution={FOND_CARTE.attribution} className="corvel-tiles" />
      {children}
    </MapContainer>
  );
}

export function iconePrix(texte: string, ton: "foret" | "or" | "sable" = "foret", actif = false) {
  const couleurs = {
    foret: "background:var(--marqueur-fond);color:var(--marqueur-texte);border:1px solid var(--marqueur-cadre, transparent);",
    or: "background:var(--marqueur-accent);color:var(--marqueur-accent-texte);",
    sable: "background:var(--marqueur-clair);color:var(--marqueur-clair-texte);border:1px solid var(--marqueur-bordure);",
  };
  return L.divIcon({
    className: "",
    html: `<div style="transform:translate(-50%,-100%) ${actif ? "scale(1.12)" : ""};transition:transform .25s;display:inline-flex;flex-direction:column;align-items:center;">
      <span style="${couleurs[ton]}padding:4px 9px;border-radius:var(--marqueur-rayon);font:600 12px var(--police-texte);white-space:nowrap;box-shadow:0 6px 16px -6px rgba(31,58,46,.55)">${texte}</span>
      <span style="width:2px;height:7px;background:${ton === "or" ? "var(--marqueur-accent)" : "var(--marqueur-fond)"};opacity:.8"></span>
    </div>`,
    iconSize: [0, 0],
  });
}

export function iconePoint(couleur = "var(--marqueur-fond)", taille = 14, halo = false) {
  return L.divIcon({
    className: "",
    html: `<span style="position:absolute;transform:translate(-50%,-50%);display:block;width:${taille}px;height:${taille}px;border-radius:999px;background:${couleur};border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.25)${halo ? `,0 0 0 8px color-mix(in srgb, ${couleur} 20%, transparent)` : ""}"></span>`,
    iconSize: [0, 0],
  });
}

export function iconeLieu(lettre: string) {
  return L.divIcon({
    className: "",
    html: `<span style="position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;width:28px;height:28px;border-radius:min(10px, var(--marqueur-rayon));background:var(--marqueur-accent);color:var(--marqueur-accent-texte);font:700 12px var(--police-texte);border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.25)">${lettre}</span>`,
    iconSize: [0, 0],
  });
}

/** Ajuste la vue pour englober des points. */
export function Cadrer({ points, marge = 40, max = 15 }: { points: [number, number][]; marge?: number; max?: number }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], max);
      return;
    }
    map.fitBounds(L.latLngBounds(points), { padding: [marge, marge], maxZoom: max });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, JSON.stringify(points)]);
  return null;
}

/** Vol en douceur vers un point (estimation). */
export function VolVers({ cible, zoom = 16, duree = 1.6 }: { cible: [number, number] | null; zoom?: number; duree?: number }) {
  const map = useMap();
  useEffect(() => {
    if (!cible) return;
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduit) map.setView(cible, zoom);
    else map.flyTo(cible, zoom, { duration: duree, easeLinearity: 0.2 });
  }, [map, cible, zoom, duree]);
  return null;
}

export function Recalibrer() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 250);
    return () => clearTimeout(t);
  }, [map]);
  return null;
}

export { Marker, Polygon, Tooltip };
