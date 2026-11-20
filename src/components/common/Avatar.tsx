import { cn } from "@/lib/utils";
import { initiales } from "@/lib/format";

const TAILLES = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-[11px]",
  md: "size-10 text-[13px]",
  lg: "size-12 text-[15px]",
  xl: "size-16 text-lg",
};

export function AvatarInitiales({
  prenom,
  nom,
  couleur = "#1F3A2E",
  taille = "md",
  className,
  anneau = false,
}: {
  prenom?: string | null;
  nom?: string | null;
  couleur?: string;
  taille?: keyof typeof TAILLES;
  className?: string;
  anneau?: boolean;
}) {
  return (
    <span
      className={cn(
        "c-avatar inline-grid shrink-0 place-items-center rounded-full font-semibold tracking-wide text-white select-none",
        TAILLES[taille],
        anneau && "ring-2 ring-white ring-offset-0",
        className,
      )}
      style={{ background: `linear-gradient(145deg, ${couleur}, color-mix(in oklab, ${couleur} 72%, black))` }}
      aria-hidden="true"
    >
      {initiales(prenom, nom)}
    </span>
  );
}

/** Avatar d'un client (tons sable et or, pour se distinguer des agents). */
export function AvatarClient({ nom, taille = "md", className }: { nom: string; taille?: keyof typeof TAILLES; className?: string }) {
  const mots = nom.replace(/&/g, " ").split(/\s+/).filter(Boolean);
  const ini = mots.length >= 2 ? `${mots[0][0]}${mots[mots.length - 1][0]}` : (mots[0]?.slice(0, 2) ?? "?");
  let h = 0;
  for (const c of nom) h = (h * 31 + c.charCodeAt(0)) % 360;
  const teintes = ["#C8A96A", "#8E713B", "#6F957F", "#B4664A", "#6E5A7E", "#4A6378"];
  const couleur = teintes[h % teintes.length];
  return (
    <span
      className={cn("c-avatar inline-grid shrink-0 place-items-center rounded-full font-semibold text-white select-none", TAILLES[taille], className)}
      style={{ background: `linear-gradient(145deg, ${couleur}, color-mix(in oklab, ${couleur} 70%, black))` }}
      aria-hidden="true"
    >
      {ini.toUpperCase()}
    </span>
  );
}
