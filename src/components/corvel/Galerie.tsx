// Galerie plein écran (glisser au doigt, flèches, clavier).
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { urlPhoto } from "@/lib/photos";

export function Galerie({ photos, index, surFermer, titre }: { photos: string[]; index: number | null; surFermer: () => void; titre?: string }) {
  const [i, setI] = useState(index ?? 0);
  const [sens, setSens] = useState(0);
  useEffect(() => {
    if (index !== null) setI(index);
  }, [index]);
  const aller = useCallback(
    (d: number) => {
      setSens(d);
      setI((x) => (x + d + photos.length) % photos.length);
    },
    [photos.length],
  );
  useEffect(() => {
    if (index === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") aller(1);
      else if (e.key === "ArrowLeft") aller(-1);
      else if (e.key === "Escape") surFermer();
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [index, aller, surFermer]);

  return createPortal(
    <AnimatePresence>
      {index !== null && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="fixed inset-0 z-[100] bg-black">
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 text-white">
            <div className="min-w-0">
              {titre && <div className="truncate font-display text-[17px]">{titre}</div>}
              <div className="text-[12.5px] text-white/60 tabular">
                {i + 1} / {photos.length}
              </div>
            </div>
            <button onClick={surFermer} className="grid size-10 place-items-center rounded-full bg-white/10 backdrop-blur transition hover:bg-white/20" aria-label="Fermer">
              <X className="size-5" />
            </button>
          </div>
          <div className="absolute inset-0 grid place-items-center overflow-hidden">
            <AnimatePresence initial={false} custom={sens} mode="popLayout">
              <motion.img
                key={i}
                src={urlPhoto(photos[i], 1800)}
                alt=""
                custom={sens}
                initial={{ x: sens > 0 ? "100%" : sens < 0 ? "-100%" : 0, opacity: 0.4 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: sens > 0 ? "-100%" : "100%", opacity: 0.4 }}
                transition={{ type: "spring", stiffness: 300, damping: 34 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70) aller(1);
                  else if (info.offset.x > 70) aller(-1);
                }}
                className="max-h-full w-full touch-pan-y object-contain select-none"
                draggable={false}
              />
            </AnimatePresence>
          </div>
          <button onClick={() => aller(-1)} className="absolute top-1/2 left-3 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20 sm:grid" aria-label="Précédente">
            <ChevronLeft className="size-6" />
          </button>
          <button onClick={() => aller(1)} className="absolute top-1/2 right-3 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20 sm:grid" aria-label="Suivante">
            <ChevronRight className="size-6" />
          </button>
          <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1.5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {photos.map((_, k) => (
              <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-white" : "w-1.5 bg-white/40"}`} />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
