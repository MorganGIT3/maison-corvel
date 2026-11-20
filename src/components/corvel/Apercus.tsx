// Aperçus exacts de ce que reçoit le client : cadre de téléphone, e-mail et SMS (avec aperçu de lien).
import type { ReactNode } from "react";
import { ChevronLeft, Archive, Trash, Reply, Camera, ArrowUp, Wifi, BatteryFull, SignalHigh, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { urlPhoto } from "@/lib/photos";
import { prix as fPrix, surface as fSurface } from "@/lib/format";
import type { Agent, Agence, Bien, Client, Correspondance } from "@/lib/types";
import { Monogramme } from "@/components/brand/Logo";

export function CadreTelephone({ children, className, sombre = false }: { children: ReactNode; className?: string; sombre?: boolean }) {
  return (
    <div className={cn("relative mx-auto w-[292px] sm:w-[318px]", className)}>
      <div className="relative aspect-[9/19.3] garder-arrondi rounded-[3.1rem] bg-[#121212] p-[9px] shadow-[0_40px_80px_-30px_rgb(31_58_46/0.55),0_0_0_1.5px_rgb(255_255_255/0.06)_inset]">
        <span className="absolute top-[22%] -left-[3px] h-14 w-[3px] rounded-l bg-[#0b0b0b]" />
        <span className="absolute top-[33%] -left-[3px] h-14 w-[3px] rounded-l bg-[#0b0b0b]" />
        <span className="absolute top-[27%] -right-[3px] h-20 w-[3px] rounded-r bg-[#0b0b0b]" />
        <div className={cn("relative h-full overflow-hidden garder-arrondi rounded-[2.45rem]", sombre ? "bg-black" : "bg-white")}>
          <div className={cn("absolute inset-x-0 top-0 z-20 flex h-11 items-center justify-between px-7 text-[13px] font-semibold", sombre ? "text-white" : "text-black")}>
            <span className="tabular">9:41</span>
            <span className="flex items-center gap-1">
              <SignalHigh className="size-3.5" strokeWidth={2.6} />
              <Wifi className="size-3.5" strokeWidth={2.6} />
              <BatteryFull className="size-4" strokeWidth={2} />
            </span>
          </div>
          <div className="absolute top-2.5 left-1/2 z-30 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
          <div className="absolute inset-0 overflow-y-auto pt-11 no-scrollbar">{children}</div>
          <div className="pointer-events-none absolute bottom-1.5 left-1/2 z-30 h-[4px] w-[108px] -translate-x-1/2 rounded-full bg-black/80" />
        </div>
      </div>
    </div>
  );
}

function paragraphes(texte: string) {
  return texte.split(/\n{2,}/).map((p, i) => (
    <p key={i} className="whitespace-pre-line">
      {p}
    </p>
  ));
}

function resumeBien(b: Bien) {
  const ext = b.exterieurs[0];
  return [
    `${b.pieces} pièce${b.pieces > 1 ? "s" : ""}`,
    fSurface(b.surface),
    b.chambres ? `${b.chambres} ch.` : null,
    ext ? `${ext.type.charAt(0).toUpperCase() + ext.type.slice(1)}${ext.surface ? ` ${ext.surface} m²` : ""}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Corps de l'e-mail tel que le client le reçoit (même rendu que l'envoi). */
export function CorpsEmail({
  corps,
  bien,
  correspondance,
  agent,
  agence,
  client,
  compact = false,
}: {
  corps: string;
  bien?: Bien;
  correspondance?: Correspondance;
  agent: Agent;
  agence: Agence;
  client?: Client;
  compact?: boolean;
}) {
  return (
    <div className={cn("bg-[#F4F1EC] font-sans text-[#1A1A1A]", compact ? "px-2.5 py-3" : "px-4 py-6")}>
      <div className="mx-auto max-w-[560px] overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgb(0_0_0/0.06)]">
        <div className="flex items-center justify-center gap-2 border-b border-[#EFE9DF] px-4 py-3.5">
          <Monogramme taille={22} />
          <span className="font-serif text-[12.5px] tracking-[0.28em] text-[#1F3A2E] uppercase">Maison Corvel</span>
        </div>
        {bien && (
          <div className={cn(compact ? "p-2.5" : "p-4")}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-sand-200">
              <img src={urlPhoto(bien.photos[0], 900, 675)} alt="" className="size-full object-cover" />
            </div>
          </div>
        )}
        <div className={cn("space-y-3 text-[13px] leading-[1.6]", compact ? "px-3.5" : "px-6")}>{paragraphes(corps)}</div>
        <div className={cn("mt-1 text-[12.5px] leading-snug whitespace-pre-line text-[#57524A]", compact ? "px-3.5" : "px-6")}>
          <span className="font-semibold text-[#1A1A1A]">
            {agent.prenom} {agent.nom}
          </span>
          {`\n${agent.role} · ${agence.nom}\n${agent.telephone}`}
        </div>
        {bien && (
          <div className={cn("mt-5", compact ? "px-2.5" : "px-4")}>
            <div className="rounded-xl border border-[#EFE9DF] p-3.5">
              <div className="font-serif text-[16px] leading-snug text-[#1F3A2E]">{bien.titre}</div>
              <div className="mt-1 text-[11.5px] text-[#746C60]">
                {resumeBien(bien)} · {bien.quartier}
              </div>
              <div className="mt-2 font-serif text-[20px] text-[#1F3A2E] tabular">{fPrix(bien.prix)}</div>
              {correspondance && (
                <div className="mt-3 rounded-lg border-l-[3px] border-[#C8A96A] bg-[#FBF7EF] px-3 py-2.5">
                  <div className="text-[10px] font-semibold tracking-[0.14em] text-[#8E713B] uppercase">Pourquoi ce bien pour vous</div>
                  <div className="mt-1 text-[12px] leading-relaxed text-[#3B3732]">{correspondance.pourquoi}</div>
                </div>
              )}
              {bien.photos.length > 2 && (
                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  {bien.photos.slice(1, 3).map((p) => (
                    <div key={p} className="aspect-[4/3] overflow-hidden rounded-lg bg-sand-200">
                      <img src={urlPhoto(p, 500, 375)} alt="" className="size-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-3.5 rounded-lg bg-[#1F3A2E] px-4 py-3 text-center text-[12.5px] font-semibold text-[#FAF8F5]">
                Voir le bien et réserver une visite
              </div>
            </div>
          </div>
        )}
        <div className={cn("mt-5 border-t border-[#EFE9DF] py-4 text-center text-[10px] leading-relaxed text-[#968D7F]", compact ? "px-3" : "px-6")}>
          {agence.nom} · {agence.adresse}, {agence.ville} · {agence.telephone}
          <br />
          Vous recevez ce message car vous avez accepté d'être contacté(e) par e-mail{client ? `, ${client.prenom}` : ""}. Votre accord expire
          automatiquement après 12 mois.
          <br />
          <span className="text-[#8E713B] underline">Ne plus recevoir nos messages</span> (en un clic)
        </div>
      </div>
    </div>
  );
}

export function ApercuEmail(props: {
  objet: string;
  corps: string;
  bien?: Bien;
  correspondance?: Correspondance;
  agent: Agent;
  agence: Agence;
  client?: Client;
}) {
  return (
    <div className="min-h-full bg-white">
      <div className="flex items-center justify-between px-3 py-1.5 text-[#007AFF]">
        <span className="flex items-center text-[14px]">
          <ChevronLeft className="size-5" /> Boîte de réception
        </span>
        <span className="flex items-center gap-3.5">
          <Archive className="size-[17px]" />
          <Trash className="size-[17px]" />
          <Reply className="size-[17px]" />
        </span>
      </div>
      <div className="border-b border-black/5 px-4 pt-2 pb-3">
        <div className="text-[17px] leading-snug font-semibold text-black">{props.objet}</div>
        <div className="mt-2.5 flex items-center gap-2.5">
          <Monogramme taille={34} />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-[13.5px] font-semibold text-black">Maison Corvel Immobilier</span>
              <span className="shrink-0 text-[11px] text-black/40">9:41</span>
            </div>
            <div className="truncate text-[11.5px] text-black/45">À : {props.client?.prenom ?? "vous"}</div>
          </div>
        </div>
      </div>
      <CorpsEmail {...props} compact />
    </div>
  );
}

function rendreLien(texte: string) {
  const morceaux = texte.split(/(maisoncorvel\.fr\/[^\s]+)/g);
  return morceaux.map((m, i) =>
    /^maisoncorvel\.fr\//.test(m) ? (
      <span key={i} className="text-[#0A84FF] underline">
        {m}
      </span>
    ) : (
      <span key={i}>{m}</span>
    ),
  );
}

export function ApercuSMS({ sms, bien, heure = "10:24" }: { sms: string; bien?: Bien; heure?: string }) {
  return (
    <div className="flex min-h-full flex-col bg-white">
      <div className="flex flex-col items-center border-b border-black/5 pt-1 pb-2.5">
        <span className="grid size-11 place-items-center overflow-hidden rounded-full">
          <Monogramme taille={44} />
        </span>
        <span className="mt-1 flex items-center gap-0.5 text-[11.5px] text-black">
          Maison Corvel <ChevronLeft className="size-3 rotate-180 text-black/30" />
        </span>
        <Info className="absolute top-14 right-4 size-4 text-[#007AFF]" />
      </div>
      <div className="flex-1 px-3 py-3">
        <div className="mb-2 text-center text-[10.5px] text-black/40">
          SMS · Aujourd'hui <span className="tabular">{heure}</span>
        </div>
        <div className="max-w-[86%] rounded-[18px] rounded-bl-[6px] bg-[#E9E9EB] px-3 py-2 text-[13.5px] leading-snug text-black">
          {rendreLien(sms)}
        </div>
        {bien && (
          <div className="mt-1.5 max-w-[86%] overflow-hidden rounded-[18px] rounded-bl-[6px] bg-[#E9E9EB]">
            <div className="aspect-[1.91/1] bg-sand-200">
              <img src={urlPhoto(bien.photos[0], 600, 314)} alt="" className="size-full object-cover" />
            </div>
            <div className="px-3 py-2">
              <div className="line-clamp-2 text-[12.5px] leading-snug font-semibold text-black">
                {bien.titre} · {fPrix(bien.prix)}
              </div>
              <div className="mt-0.5 text-[11px] text-black/45">maisoncorvel.fr</div>
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 px-3 pt-1 pb-6">
        <Camera className="size-6 text-black/35" />
        <div className="flex flex-1 items-center justify-between rounded-full border border-black/12 px-3 py-1.5 text-[13px] text-black/30">
          SMS <ArrowUp className="size-5 rounded-full bg-black/15 p-0.5 text-white" />
        </div>
      </div>
    </div>
  );
}
