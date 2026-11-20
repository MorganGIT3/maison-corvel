// Miniature « papier » d'une pièce de dossier (ou la photo prise en direct).
import { FileText } from "lucide-react";
import type { Piece } from "@/lib/types";
import { apercusLocaux } from "@/demo/actions";
import { cn } from "@/lib/utils";

function Lignes({ n, className }: { n: number; className?: string }) {
  return (
    <div className={cn("space-y-1", className)}>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="h-[3px] rounded-full bg-sand-200" style={{ width: `${55 + ((i * 37) % 40)}%` }} />
      ))}
    </div>
  );
}

export function ApercuPiece({ piece, className }: { piece: Piece; className?: string }) {
  const local = apercusLocaux.get(piece.id);
  if (local && /^blob:|^data:/.test(local)) {
    return (
      <div className={cn("relative overflow-hidden rounded-xl bg-sand-100", className)}>
        <img src={local} alt="" className="absolute inset-0 size-full object-cover" />
      </div>
    );
  }
  const val = (label: string) => piece.champs?.find((c) => c.label === label);
  const enAlerte = (label: string) => val(label)?.alerte;
  return (
    <div className={cn("relative overflow-hidden rounded-xl border border-sand-200 bg-white p-2.5 shadow-[0_1px_2px_rgb(0_0_0/0.05)]", className)}>
      {piece.apercu === "paie" ? (
        <>
          <div className="flex items-start justify-between">
            <div className="text-[6.5px] font-bold tracking-wide text-forest-900 uppercase">Bulletin de paie</div>
            <div className="text-[5.5px] text-sand-500">{val("Période")?.valeur}</div>
          </div>
          <div className={cn("mt-1 truncate text-[6.5px] font-semibold", enAlerte("Employeur") ? "text-clay-600" : "text-sand-700")}>{val("Employeur")?.valeur}</div>
          <Lignes n={4} className="mt-1.5" />
          <div className="mt-1.5 space-y-0.5 border-t border-sand-200 pt-1 text-[6px]">
            <div className={cn("flex justify-between", enAlerte("Salaire brut") && "font-bold text-clay-600")}>
              <span>Brut</span>
              <span>{val("Salaire brut")?.valeur}</span>
            </div>
            <div className={cn("flex justify-between", enAlerte("Net à payer") && "font-bold text-clay-600")}>
              <span>Net à payer</span>
              <span>{val("Net à payer")?.valeur}</span>
            </div>
          </div>
        </>
      ) : piece.apercu === "impots" ? (
        <>
          <div className="text-[6.5px] font-bold text-forest-900">Avis d'impôt 2026</div>
          <div className="text-[5.5px] text-sand-500">sur les revenus de 2025</div>
          <Lignes n={5} className="mt-1.5" />
          <div className="mt-1.5 rounded bg-sand-50 p-1 text-[6px] text-sand-700">
            Revenu fiscal de référence
            <div className="font-bold text-forest-900">{val("Revenu fiscal de référence")?.valeur}</div>
          </div>
        </>
      ) : piece.apercu === "contrat" ? (
        <>
          <div className="text-center text-[6.5px] font-bold text-forest-900 uppercase">Contrat de travail</div>
          <div className="mt-0.5 text-center text-[5.5px] text-sand-500">{val("Type")?.valeur}</div>
          <Lignes n={7} className="mt-1.5" />
          <div className="mt-1.5 flex justify-between text-[5.5px] text-sand-500">
            <span>L'employeur</span>
            <span>Le salarié</span>
          </div>
        </>
      ) : piece.apercu === "identite" ? (
        <div className="flex h-full flex-col justify-center gap-1.5 rounded-lg bg-gradient-to-br from-sky-50 to-white p-1.5">
          <div className="flex gap-1.5">
            <div className="h-8 w-6 rounded bg-sand-200" />
            <Lignes n={3} className="flex-1 pt-1" />
          </div>
          <div className="h-[3px] w-4/5 rounded-full bg-sand-300" />
        </div>
      ) : piece.apercu === "attestation" ? (
        <>
          <div className="text-[6.5px] font-bold text-forest-900">Attestation</div>
          <Lignes n={6} className="mt-1.5" />
        </>
      ) : (
        <div className="grid h-full place-items-center text-sand-400">
          <FileText className="size-7" />
        </div>
      )}
    </div>
  );
}
