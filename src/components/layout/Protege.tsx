// Pages publiques : visibles une fois le code d'accès de l'app saisi sur l'appareil.
import type { ReactNode } from "react";
import { useAccesAccorde } from "@/lib/acces";
import { ui } from "@/themes";

export function Protege({ children }: { children: ReactNode }) {
  const accorde = useAccesAccorde();
  if (accorde) return <>{children}</>;
  const P = ui.Porte;
  return <P mode="public" />;
}
