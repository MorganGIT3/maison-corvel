// Éléments visuels réutilisables. Les éléments de base viennent de Primitives ;
// ceux qui changent d'un design à l'autre délèguent au design actif (src/themes).
import type { ReactNode } from "react";
import { ui } from "@/themes";
import type { ProprietesEntete, ProprietesIcone, ProprietesNote } from "@/themes/types";

export * from "./Primitives";
export { couleurNote } from "@/themes/corvel/Elements";

export function EntetePage(p: ProprietesEntete) {
  const C = ui.EntetePage;
  return <C {...p} />;
}

export function AnneauNote(p: ProprietesNote) {
  const C = ui.Note;
  return <C {...p} />;
}

export function IconeIA(p: ProprietesIcone) {
  const C = ui.IconeIA;
  return <C {...p} />;
}

export function IAEnTravail(p: { actif: boolean; children: ReactNode; className?: string }) {
  const C = ui.EnTravail;
  return <C {...p} />;
}

export function PointsIA(p: { className?: string }) {
  const C = ui.PointsIA;
  return <C {...p} />;
}

export function CocheAnimee(p: { taille?: number; className?: string }) {
  const C = ui.Coche;
  return <C {...p} />;
}
