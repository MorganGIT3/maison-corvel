// Préréglages d'animation : fluides, entre 150 et 400 ms. MotionConfig reducedMotion="user" les neutralise
// quand le téléphone demande de réduire les animations.
import type { Transition, Variants } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1] as const;

export const T = {
  rapide: { duration: 0.16, ease: EASE } satisfies Transition,
  base: { duration: 0.26, ease: EASE } satisfies Transition,
  lente: { duration: 0.4, ease: EASE } satisfies Transition,
  ressort: { type: "spring", stiffness: 380, damping: 32, mass: 0.8 } satisfies Transition,
};

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.32, ease: EASE } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.16, ease: EASE } },
};

export const listeVariants = (pas = 0.06, delai = 0.04): Variants => ({
  initial: {},
  animate: { transition: { staggerChildren: pas, delayChildren: delai } },
});

export const elementVariants: Variants = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.34, ease: EASE } },
  exit: { opacity: 0, scale: 0.98, transition: { duration: 0.16 } },
};

export const fonduVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.26, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.16 } },
};
