import { useState } from "react";
import { useParams } from "react-router";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { CasesAccord } from "@/components/corvel/CasesAccord";
import { CocheAnimee } from "@/components/corvel/Elements";
import { Button } from "@/components/ui/button";
import { useEtat } from "@/demo/store";
import { ajouterAccords } from "@/demo/actions";
import type { Canal } from "@/lib/types";

/** Page ouverte par le client (QR code en agence) : il coche lui-même les canaux qu'il accepte. */
export default function PageAccord() {
  const { jeton } = useParams();
  const etat = useEtat();
  const client = etat.clients.find((c) => c.id === jeton);
  const [canaux, setCanaux] = useState<Canal[]>([]);
  const [fini, setFini] = useState<null | Canal[]>(null);

  return (
    <PublicShell sansPied>
      <div className="mx-auto max-w-lg px-4 pt-8 pb-16">
        {fini ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center pt-10 text-center">
            <CocheAnimee taille={84} />
            <h1 className="mt-6 text-[30px] leading-tight font-normal text-forest-900">Merci{client ? `, ${client.prenom}` : ""} !</h1>
            <p className="mt-2 text-[15.5px] text-sand-700">
              {fini.length
                ? `Votre choix est enregistré : ${fini.map((c) => (c === "email" ? "e-mail" : c === "sms" ? "SMS" : "téléphone")).join(", ")}. Valable 12 mois, retirable à tout moment.`
                : "C'est noté : nous ne vous contacterons ni par téléphone, ni par SMS, ni par e-mail."}
            </p>
          </motion.div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.16em] text-gold-700 uppercase">
              <ShieldCheck className="size-4" /> Vos préférences de contact
            </div>
            <h1 className="mt-2 text-[32px] leading-[1.08] font-normal text-forest-900">Bonjour{client ? ` ${client.prenom}` : ""}, comment souhaitez-vous être contacté ?</h1>
            <p className="mt-2 text-[15px] text-sand-600">Cochez uniquement ce que vous acceptez. Rien n'est coché d'avance.</p>
            <CasesAccord agence={etat.agence} valeur={canaux} surChange={setCanaux} className="mt-5" />
            <div className="mt-5 grid grid-cols-1 gap-2">
              <Button
                onClick={() => {
                  if (client && canaux.length) ajouterAccords(client.id, canaux, "Lien d'accord (QR code en agence)", "Téléphone du client");
                  setFini(canaux);
                }}
                className="h-[52px] rounded-2xl bg-forest-800 text-[15.5px] hover:bg-forest-700"
              >
                Enregistrer mes choix
              </Button>
              <Button variant="ghost" onClick={() => setFini([])} className="h-12 rounded-2xl text-sand-600">
                Je ne souhaite pas être contacté
              </Button>
            </div>
          </>
        )}
      </div>
    </PublicShell>
  );
}
