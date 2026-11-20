// Briques communes aux mises en page des différents designs.
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useOutlet } from "react-router";
import { toast } from "sonner";
import { useEtat } from "@/demo/store";
import { compteurs as calculerCompteurs } from "@/demo/selecteurs";

export function useCompteurs() {
  const etat = useEtat();
  return useMemo(() => calculerCompteurs(etat), [etat]);
}

/** Garde le contenu de la page qui sort pendant son animation de sortie. */
export function OutletFige() {
  const o = useOutlet();
  const [fige] = useState(o);
  return fige;
}

/** Toast quand une nouvelle notification arrive (bien repéré, visite réservée…) et retour en haut à chaque page. */
export function useVieDuShell() {
  const etat = useEtat();
  const navigate = useNavigate();
  const location = useLocation();
  const derniere = useRef<string | undefined>(etat.notifications[0]?.id);

  useEffect(() => {
    const n = etat.notifications[0];
    if (!n || n.id === derniere.current) return;
    derniere.current = n.id;
    if (!n.lu) {
      toast(n.titre, {
        description: n.corps,
        action: n.lien ? { label: "Voir", onClick: () => navigate(n.lien!) } : undefined,
        duration: 6000,
      });
    }
  }, [etat.notifications, navigate]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);
}
