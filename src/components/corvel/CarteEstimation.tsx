// Carte de l'estimation : vol vers l'adresse, puis les vraies ventes s'allument une par une.
import { CarteBase, Marker, Tooltip, VolVers, Recalibrer, iconePoint, iconePrix } from "./Carte";
import type { VenteDVF } from "@/lib/types";
import { prixCourt } from "@/lib/format";
import L from "leaflet";

function iconeVente(retenue: boolean) {
  return L.divIcon({
    className: "",
    html: `<span class="vente-dvf ${retenue ? "vente-retenue" : ""}" style="position:absolute;transform:translate(-50%,-50%);display:block;width:${retenue ? 14 : 10}px;height:${retenue ? 14 : 10}px;border-radius:999px;background:${retenue ? "var(--marqueur-accent)" : "var(--marqueur-fond)"};border:2px solid var(--marqueur-clair);box-shadow:0 0 0 ${retenue ? 6 : 4}px ${retenue ? "color-mix(in srgb, var(--marqueur-accent) 28%, transparent)" : "color-mix(in srgb, var(--marqueur-fond) 16%, transparent)"},0 2px 6px rgba(0,0,0,.25)"></span>`,
    iconSize: [0, 0],
  });
}

export default function CarteEstimation({
  cible,
  ventes,
  allumees,
  retenues,
  zoom = 15,
}: {
  cible: [number, number] | null;
  ventes: VenteDVF[];
  allumees: number;
  retenues: Set<string>;
  zoom?: number;
}) {
  return (
    <CarteBase centre={[48.1113, -1.68]} zoom={12}>
      <Recalibrer />
      <VolVers cible={cible} zoom={zoom} duree={1.8} />
      {cible && <Marker position={cible} icon={iconePoint("var(--marqueur-fond)", 18, true)} zIndexOffset={1000} />}
      {ventes.slice(0, allumees).map((v) => {
        const r = retenues.has(v.id);
        return (
          <Marker key={v.id} position={[v.lat, v.lng]} icon={r ? iconePrix(prixCourt(v.valeur), "or") : iconeVente(false)} zIndexOffset={r ? 500 : 0}>
            <Tooltip direction="top" offset={[0, r ? -26 : -8]}>
              {v.adresse} · {v.surface} m² · {prixCourt(v.valeur)} ({new Date(v.date).getFullYear()})
            </Tooltip>
          </Marker>
        );
      })}
    </CarteBase>
  );
}
