import { motion } from "framer-motion";
import { Monogramme } from "@/components/brand/Logo";

export function ChargementPage() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut", delay: 0.25 }}
      >
        <Monogramme taille={44} />
      </motion.div>
    </div>
  );
}
