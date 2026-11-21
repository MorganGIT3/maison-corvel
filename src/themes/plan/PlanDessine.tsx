// Plan : un plan de maison qui se trace tout seul, cotes et annotations à la main.
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const SEC = [0.2, 0, 0, 1] as const;

const MURS = [
  "M40 40 H190 M250 40 H330 M370 40 H460 V300 H300 M240 300 H40 V40",
  "M48 48 H190 M250 48 H330 M370 48 H452 V292 H300 M240 292 H48 V48",
];
const CLOISONS = ["M270 48 V170", "M270 210 V292", "M48 190 H200", "M240 190 H270", "M370 170 H452", "M370 170 V230"];
const FENETRES = ["M190 40 H250 M190 44 H250 M190 48 H250", "M330 40 H370 M330 44 H370 M330 48 H370"];
const PORTES = ["M200 190 A40 40 0 0 1 240 230", "M270 170 A40 40 0 0 0 310 210", "M300 300 A60 60 0 0 1 240 300"];

export function PlanDessine({ className, valide = false }: { className?: string; valide?: boolean }) {
  const couleur = valide ? "#FFDD4A" : "#EAF2FF";
  let d = 0.1;
  const trace = (duree: number) => {
    const t = { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: duree, delay: d, ease: SEC } };
    d += duree * 0.55;
    return t;
  };
  return (
    <svg viewBox="0 0 500 360" className={cn("overflow-visible", className)} fill="none" aria-hidden="true">
      <g stroke={couleur} style={{ transition: "stroke 0.8s" }}>
        {MURS.map((p, i) => (
          <motion.path key={`m${i}`} d={p} strokeWidth="2.2" {...trace(1.4)} />
        ))}
        {CLOISONS.map((p, i) => (
          <motion.path key={`c${i}`} d={p} strokeWidth="1.6" {...trace(0.45)} />
        ))}
        {FENETRES.map((p, i) => (
          <motion.path key={`f${i}`} d={p} strokeWidth="1" opacity="0.8" {...trace(0.4)} />
        ))}
        {PORTES.map((p, i) => (
          <motion.path key={`p${i}`} d={p} strokeWidth="1" strokeDasharray="3 3" opacity="0.7" {...trace(0.5)} />
        ))}
      </g>
      {/* cotes */}
      <g stroke="#FFDD4A" strokeWidth="1" opacity="0.9">
        <motion.path d="M40 18 H460 M40 12 V24 M460 12 V24" {...trace(0.9)} />
        <motion.path d="M18 40 V300 M12 40 H24 M12 300 H24" {...trace(0.9)} />
      </g>
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: d, duration: 0.6 }}>
        <rect x="222" y="10" width="56" height="16" fill="#0A2A5E" />
        <text x="250" y="22" textAnchor="middle" fill="#FFDD4A" fontFamily="IBM Plex Mono" fontSize="11">12,40 m</text>
        <rect x="8" y="150" width="20" height="56" fill="#0A2A5E" />
        <text x="22" y="178" textAnchor="middle" fill="#FFDD4A" fontFamily="IBM Plex Mono" fontSize="11" transform="rotate(-90 22 178)">8,60 m</text>
        <g fill="#EAF2FF" fontFamily="Caveat Variable, Caveat, cursive" fontSize="22">
          <text x="120" y="120">Séjour 38 m²</text>
          <text x="310" y="110">Cuisine</text>
          <text x="95" y="250">Chambre 1</text>
          <text x="296" y="262">Chambre 2</text>
          <text x="382" y="205" fontSize="17">Sdb</text>
        </g>
        <text x="380" y="340" fill="#FFDD4A" fontFamily="Caveat Variable, Caveat, cursive" fontSize="20">↖ plein sud !</text>
      </motion.g>
    </svg>
  );
}
