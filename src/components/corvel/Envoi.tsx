// Animation d'envoi : le message s'envole, puis coche animée et récapitulatif réel des canaux.
import { motion } from "framer-motion";
import { Mail, MessageSquare } from "lucide-react";
import { CocheAnimee } from "./Elements";
import type { Message } from "@/lib/types";
import { telephone } from "@/lib/format";

export const variantesEnvol = {
  repos: { y: 0, scale: 1, opacity: 1, rotate: 0 },
  envol: {
    y: -560,
    scale: 0.72,
    opacity: 0,
    rotate: -6,
    transition: { duration: 0.75, ease: [0.55, 0, 0.3, 1] as const },
  },
};

export function EnvoiReussi({ message, nom }: { message: Message; nom: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-20 grid place-items-center bg-cream/85 backdrop-blur-sm"
    >
      <div className="flex flex-col items-center px-6 text-center">
        <CocheAnimee taille={84} />
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-5">
          <div className="font-display text-[26px] leading-tight text-forest-900">Envoyé</div>
          <div className="mt-1 text-[14.5px] text-sand-600">à {nom}</div>
        </motion.div>
        <motion.ul
          initial="i"
          animate="a"
          variants={{ a: { transition: { staggerChildren: 0.12, delayChildren: 0.5 } } }}
          className="mt-4 space-y-1.5"
        >
          {(message.envoi ?? []).map((e) => (
            <motion.li
              key={e.canal}
              variants={{ i: { opacity: 0, y: 6 }, a: { opacity: 1, y: 0 } }}
              className="flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[13px] text-forest-900 shadow-soft"
            >
              {e.canal === "email" ? <Mail className="size-3.5 text-forest-700" /> : <MessageSquare className="size-3.5 text-forest-700" />}
              <span className="font-medium">{e.canal === "email" ? "E-mail" : "SMS"}</span>
              <span className="text-sand-600">{e.canal === "sms" ? telephone(e.a) : e.a}</span>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </motion.div>
  );
}
