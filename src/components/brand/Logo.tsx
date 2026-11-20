// Logo du design actif.
import { ui } from "@/themes";
import type { ProprietesLogo } from "@/themes/types";

export function Monogramme(p: { className?: string; taille?: number }) {
  const C = ui.Monogramme;
  return <C {...p} />;
}

export function Logo(p: ProprietesLogo) {
  const C = ui.Logo;
  return <C {...p} />;
}
