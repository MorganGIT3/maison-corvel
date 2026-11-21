import { useEffect } from "react";
import { useNavigate } from "react-router";
import { motion } from "framer-motion";
import { Bell, CalendarCheck, MessagesSquare, Calculator, Building, Send } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { relatif } from "@/lib/format";
import { listeVariants, elementVariants } from "@/lib/motion";
import { urlPhoto } from "@/lib/photos";
import { cn } from "@/lib/utils";
import { useEtat } from "@/demo/store";
import { marquerNotificationsLues } from "@/demo/actions";
import { IconeIA } from "@/components/corvel/Elements";

const ICONES: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  correspondance: IconeIA,
  visite: CalendarCheck,
  conversation: MessagesSquare,
  estimation: Calculator,
  bien: Building,
  message: Send,
};

export function PanneauNotifications({ ouvert, surFermer }: { ouvert: boolean; surFermer: () => void }) {
  const navigate = useNavigate();
  const { notifications } = useEtat();

  useEffect(() => {
    if (!ouvert) return;
    const t = setTimeout(() => marquerNotificationsLues(), 1500);
    return () => clearTimeout(t);
  }, [ouvert]);

  return (
    <Sheet open={ouvert} onOpenChange={(o) => !o && surFermer()}>
      <SheetContent side="right" className="w-[92vw] max-w-[420px] border-l-0 bg-cream p-0">
        <SheetTitle className="sr-only">Notifications</SheetTitle>
        <div className="flex h-full flex-col">
          <div className="border-b border-sand-200 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4">
            <h2 className="text-2xl font-medium text-forest-900">Notifications</h2>
            <p className="mt-1 text-sm text-sand-600">Biens repérés par la recherche automatique, visites réservées, demandes du site.</p>
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            {notifications.length === 0 ? (
              <div className="grid place-items-center px-6 py-16 text-center">
                <span className="grid size-14 place-items-center rounded-2xl bg-sand-100 text-sand-500">
                  <Bell className="size-6" />
                </span>
                <p className="mt-4 font-display text-lg text-forest-900">Rien de nouveau</p>
                <p className="mt-1 text-sm text-sand-600">Quand l'IA repère un bien pour un acheteur, il apparaît ici.</p>
              </div>
            ) : (
              <motion.ul variants={listeVariants(0.04)} initial="initial" animate="animate" className="space-y-2">
                {notifications.slice(0, 30).map((n) => {
                  const Icone = ICONES[n.type] ?? Bell;
                  return (
                    <motion.li key={n.id} variants={elementVariants}>
                      <button
                        onClick={() => {
                          surFermer();
                          if (n.lien) navigate(n.lien);
                        }}
                        className={cn("flex w-full items-start gap-3 rounded-2xl p-3 text-left transition hover:bg-white", !n.lu && "bg-white shadow-soft")}
                      >
                        {n.image ? (
                          <img src={urlPhoto(n.image, 160, 160)} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
                        ) : (
                          <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
                            <Icone className="size-5" />
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            {!n.lu && <span className="size-2 shrink-0 rounded-full bg-gold-500" />}
                            <span className="truncate text-[14.5px] font-semibold text-forest-900">{n.titre}</span>
                          </span>
                          {n.corps && <span className="mt-0.5 line-clamp-2 block text-sm text-sand-700">{n.corps}</span>}
                          <span className="mt-1 block text-xs text-sand-500">{relatif(n.cree_le)}</span>
                        </span>
                      </button>
                    </motion.li>
                  );
                })}
              </motion.ul>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
