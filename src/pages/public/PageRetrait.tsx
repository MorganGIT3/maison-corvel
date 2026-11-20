import { useState } from "react";
import { useParams } from "react-router";
import { motion } from "framer-motion";
import { BellOff } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { CocheAnimee } from "@/components/corvel/Elements";
import { Button } from "@/components/ui/button";
import { useEtat } from "@/demo/store";
import { retirerAccord } from "@/demo/actions";

/** Retrait de l'accord en un clic (lien présent dans chaque message). */
export default function PageRetrait() {
  const { jeton } = useParams();
  const etat = useEtat();
  const client = etat.clients.find((c) => c.id === jeton);
  const [fait, setFait] = useState(false);
  return (
    <PublicShell sansPied>
      <div className="mx-auto max-w-lg px-4 pt-12 pb-16 text-center">
        {fait ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center">
            <CocheAnimee taille={84} />
            <h1 className="mt-6 text-[30px] font-normal text-forest-900">C'est fait.</h1>
            <p className="mt-2 text-[15.5px] text-sand-700">Vous ne recevrez plus aucun message de Maison Corvel Immobilier. Votre choix est enregistré avec sa date et son heure.</p>
          </motion.div>
        ) : (
          <>
            <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-forest-50 text-forest-700">
              <BellOff className="size-7" />
            </span>
            <h1 className="mt-5 text-[32px] leading-tight font-normal text-forest-900">Ne plus recevoir nos messages{client ? `, ${client.prenom}` : ""} ?</h1>
            <p className="mt-2 text-[15.5px] text-sand-600">Un clic suffit. Nous arrêtons tous les envois (téléphone, SMS et e-mail).</p>
            <Button
              onClick={() => {
                if (client) retirerAccord(client.id, "tous", "lien");
                setFait(true);
              }}
              className="mt-7 h-[54px] w-full rounded-2xl bg-forest-800 text-[16px] hover:bg-forest-700"
            >
              Confirmer, je ne veux plus de messages
            </Button>
          </>
        )}
      </div>
    </PublicShell>
  );
}
