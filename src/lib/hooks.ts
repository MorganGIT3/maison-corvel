import { useEffect, useState } from "react";

export function useMedia(requete: string): boolean {
  const [ok, setOk] = useState(() => (typeof window !== "undefined" ? window.matchMedia(requete).matches : false));
  useEffect(() => {
    const m = window.matchMedia(requete);
    const maj = () => setOk(m.matches);
    maj();
    m.addEventListener("change", maj);
    return () => m.removeEventListener("change", maj);
  }, [requete]);
  return ok;
}

export const useOrdinateur = () => useMedia("(min-width: 1024px)");
