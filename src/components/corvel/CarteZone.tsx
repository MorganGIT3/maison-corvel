// Carte de la recherche d'un acheteur : zone dessinée, lieux importants et biens trouvés.
import { CarteBase, Cadrer, Marker, Polygon, Tooltip, Recalibrer, iconeLieu, iconePrix } from "./Carte";
import { couleurTheme } from "@/themes/commun";
import type { Bien, Recherche } from "@/lib/types";
import { prixCourt } from "@/lib/format";

export default function CarteZone({
  recherche,
  biens,
  surBien,
}: {
  recherche: Recherche;
  biens: { bien: Bien; note: number }[];
  surBien?: (id: string) => void;
}) {
  const poly = recherche.zone.mode === "dessin" ? recherche.zone.polygone : [];
  const points: [number, number][] = [
    ...poly.map((p) => [p.lat, p.lng] as [number, number]),
    ...biens.slice(0, 6).map((b) => [b.bien.lat, b.bien.lng] as [number, number]),
    ...recherche.lieux.map((l) => [l.lat, l.lng] as [number, number]),
  ];
  return (
    <CarteBase centre={[48.1113, -1.68]} zoom={13}>
      <Recalibrer />
      <Cadrer points={points} marge={36} max={15} />
      {poly.length > 2 && (
        <Polygon
          positions={poly.map((p) => [p.lat, p.lng])}
          pathOptions={{ color: couleurTheme("marqueur-fond", "#1F3A2E"), weight: 2, dashArray: "6 6", fillColor: couleurTheme("marqueur-accent", "#C8A96A"), fillOpacity: 0.16 }}
        />
      )}
      {recherche.lieux.map((l) => (
        <Marker key={l.nom} position={[l.lat, l.lng]} icon={iconeLieu(l.nom.charAt(0))}>
          <Tooltip direction="top" offset={[0, -14]}>
            {l.nom} · {l.role}
          </Tooltip>
        </Marker>
      ))}
      {biens.slice(0, 8).map(({ bien, note }) => (
        <Marker
          key={bien.id}
          position={[bien.lat, bien.lng]}
          icon={iconePrix(`${note} · ${prixCourt(bien.prix)}`, note >= 85 ? "foret" : note >= 70 ? "or" : "sable")}
          eventHandlers={{ click: () => surBien?.(bien.id) }}
        />
      ))}
    </CarteBase>
  );
}
