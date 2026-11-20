// Carte d'un bien (marqueur prix) avec, au besoin, les lieux qui comptent pour l'acheteur.
import { CarteBase, Marker, Tooltip, Recalibrer, Cadrer, iconeLieu, iconePrix } from "./Carte";

export default function CartePoint({
  lat,
  lng,
  label,
  lieux = [],
  zoom = 15,
}: {
  lat: number;
  lng: number;
  label: string;
  lieux?: { nom: string; lat: number; lng: number; detail?: string }[];
  zoom?: number;
}) {
  return (
    <CarteBase centre={[lat, lng]} zoom={zoom}>
      <Recalibrer />
      {lieux.length > 0 && <Cadrer points={[[lat, lng], ...lieux.map((l) => [l.lat, l.lng] as [number, number])]} marge={50} max={16} />}
      <Marker position={[lat, lng]} icon={iconePrix(label, "foret")} />
      {lieux.map((l) => (
        <Marker key={l.nom} position={[l.lat, l.lng]} icon={iconeLieu(l.nom.charAt(0))}>
          <Tooltip direction="top" offset={[0, -14]} permanent={lieux.length <= 2}>
            {l.nom}
            {l.detail ? ` · ${l.detail}` : ""}
          </Tooltip>
        </Marker>
      ))}
    </CarteBase>
  );
}
