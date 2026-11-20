import {
  Sparkles,
  LayoutDashboard,
  Calculator,
  MessagesSquare,
  House,
  KeyRound,
  FolderCheck,
  CalendarDays,
  Users,
  ShieldCheck,
  Settings2,
  type LucideIcon,
} from "lucide-react";

export interface EntreeNav {
  to: string;
  label: string;
  court?: string;
  icone: LucideIcon;
  badge?: "messages";
}

export const NAVIGATION: EntreeNav[] = [
  { to: "/", label: "Mes acheteurs", court: "Acheteurs", icone: Sparkles, badge: "messages" },
  { to: "/tableau-de-bord", label: "Tableau de bord", icone: LayoutDashboard },
  { to: "/estimations", label: "Estimations", icone: Calculator },
  { to: "/messages", label: "Messages 24 h/24", court: "Messages", icone: MessagesSquare },
  { to: "/biens", label: "Biens", icone: House },
  { to: "/visites", label: "Visites", icone: KeyRound },
  { to: "/locataires", label: "Dossiers locataires", court: "Locataires", icone: FolderCheck },
  { to: "/agenda", label: "Agenda", icone: CalendarDays },
  { to: "/clients", label: "Clients", icone: Users },
  { to: "/accords", label: "Accords", icone: ShieldCheck },
  { to: "/reglages", label: "Réglages", icone: Settings2 },
];

export function titrePage(pathname: string): string {
  if (pathname === "/") return "Mes acheteurs";
  if (pathname.startsWith("/acheteurs")) return "Mes acheteurs";
  if (pathname.startsWith("/validation")) return "Messages à valider";
  const e = NAVIGATION.find((n) => n.to !== "/" && pathname.startsWith(n.to));
  return e?.label ?? "Maison Corvel";
}
