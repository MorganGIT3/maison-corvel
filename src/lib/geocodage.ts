// Recherche d'adresse : API de géocodage de la Géoplateforme (IGN), publique et sans clé.
import { useEffect, useState } from "react";

export interface Adresse {
  label: string;
  nom: string;
  ville: string;
  citycode: string;
  lat: number;
  lng: number;
}

const URL_GEOCODAGE = "https://data.geopf.fr/geocodage/search";

export function useSuggestionsAdresse(texte: string) {
  const [resultats, setResultats] = useState<Adresse[]>([]);
  const [chargement, setChargement] = useState(false);
  useEffect(() => {
    const q = texte.trim();
    if (q.length < 4) {
      setResultats([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setChargement(true);
      try {
        const r = await fetch(
          `${URL_GEOCODAGE}?q=${encodeURIComponent(q)}&limit=6&autocomplete=1&citycode=35238&index=address`,
          { signal: ctrl.signal },
        );
        const d = (await r.json()) as {
          features: { geometry: { coordinates: [number, number] }; properties: { label: string; name: string; city: string; citycode: string } }[];
        };
        setResultats(
          d.features.map((f) => ({
            label: f.properties.label,
            nom: f.properties.name,
            ville: f.properties.city,
            citycode: f.properties.citycode,
            lng: f.geometry.coordinates[0],
            lat: f.geometry.coordinates[1],
          })),
        );
      } catch {
        if (!ctrl.signal.aborted) setResultats([]);
      } finally {
        if (!ctrl.signal.aborted) setChargement(false);
      }
    }, 220);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [texte]);
  return { resultats, chargement };
}
