// Préréglages d'animation, propres à chaque design. MotionConfig reducedMotion="user" les neutralise
// quand le téléphone demande de réduire les animations.
import type { Transition, Variants } from "framer-motion";
import { THEME_ID } from "@/themes/actif";

export const EASE = [0.22, 1, 0.36, 1] as const;

export const T = {
  rapide: { duration: 0.16, ease: EASE } satisfies Transition,
  base: { duration: 0.26, ease: EASE } satisfies Transition,
  lente: { duration: 0.4, ease: EASE } satisfies Transition,
  ressort: { type: "spring", stiffness: 380, damping: 32, mass: 0.8 } satisfies Transition,
};

interface Mouvement {
  page: Variants;
  element: Variants;
  pas: number;
}

const EXPO = [0.16, 1, 0.3, 1] as const;
const SEC = [0.2, 0, 0, 1] as const;

const MOUVEMENTS: Record<string, Mouvement> = {
  corvel: {
    page: {
      initial: { opacity: 0, y: 10 },
      animate: { opacity: 1, y: 0, transition: { duration: 0.32, ease: EASE } },
      exit: { opacity: 0, y: -6, transition: { duration: 0.16, ease: EASE } },
    },
    element: {
      initial: { opacity: 0, y: 14 },
      animate: { opacity: 1, y: 0, transition: { duration: 0.34, ease: EASE } },
      exit: { opacity: 0, scale: 0.98, transition: { duration: 0.16 } },
    },
    pas: 1,
  },
  // Éditorial : la page se pose comme une feuille, les blocs montent lentement.
  editorial: {
    page: {
      initial: { opacity: 0, y: 26 },
      animate: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EXPO } },
      exit: { opacity: 0, transition: { duration: 0.18, ease: EASE } },
    },
    element: {
      initial: { opacity: 0, y: 28 },
      animate: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EXPO } },
      exit: { opacity: 0, transition: { duration: 0.16 } },
    },
    pas: 1.35,
  },
  // Nuit : fondus lents et cinématographiques.
  nuit: {
    page: {
      initial: { opacity: 0, scale: 1.012 },
      animate: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: EXPO } },
      exit: { opacity: 0, transition: { duration: 0.25, ease: EASE } },
    },
    element: {
      initial: { opacity: 0, y: 18, filter: "blur(6px)" },
      animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EXPO } },
      exit: { opacity: 0, transition: { duration: 0.2 } },
    },
    pas: 1.5,
  },
  // Suisse : mécanique, rapide, de gauche à droite.
  suisse: {
    page: {
      initial: { opacity: 0, x: 36 },
      animate: { opacity: 1, x: 0, transition: { duration: 0.32, ease: SEC } },
      exit: { opacity: 0, x: -24, transition: { duration: 0.14, ease: SEC } },
    },
    element: {
      initial: { opacity: 0, x: -18 },
      animate: { opacity: 1, x: 0, transition: { duration: 0.28, ease: SEC } },
      exit: { opacity: 0, transition: { duration: 0.12 } },
    },
    pas: 0.6,
  },
  // Doux : ressorts, un peu de rebond.
  doux: {
    page: {
      initial: { opacity: 0, y: 30, scale: 0.98 },
      animate: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 240, damping: 24 } },
      exit: { opacity: 0, scale: 0.98, transition: { duration: 0.16 } },
    },
    element: {
      initial: { opacity: 0, y: 26, scale: 0.94 },
      animate: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 320, damping: 22 } },
      exit: { opacity: 0, scale: 0.96, transition: { duration: 0.14 } },
    },
    pas: 1.1,
  },
  // Atelier : discret, un fondu qui monte à peine.
  atelier: {
    page: {
      initial: { opacity: 0, y: 10 },
      animate: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.2, 0.7, 0.2, 1] } },
      exit: { opacity: 0, transition: { duration: 0.18 } },
    },
    element: {
      initial: { opacity: 0, y: 12 },
      animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.2, 0.7, 0.2, 1] } },
      exit: { opacity: 0, transition: { duration: 0.14 } },
    },
    pas: 1.1,
  },
};

const M = MOUVEMENTS[THEME_ID] ?? MOUVEMENTS.corvel;

export const pageVariants: Variants = M.page;

export const listeVariants = (pas = 0.06, delai = 0.04): Variants => ({
  initial: {},
  animate: { transition: { staggerChildren: pas * M.pas, delayChildren: delai } },
});

export const elementVariants: Variants = M.element;

export const fonduVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.26, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.16 } },
};
