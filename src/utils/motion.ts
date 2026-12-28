export const EASE_SILK: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING_SOFT = {
  type: 'spring' as const,
  stiffness: 115,
  damping: 20,
  mass: 1.15,
};

export const SPRING_SPONGE = {
  type: 'spring' as const,
  stiffness: 130,
  damping: 18,
  mass: 1.05,
};

export const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 18 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: EASE_SILK,
    },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: {
      duration: 0.32,
      ease: EASE_SILK,
    },
  },
};

export const STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.06,
    },
  },
};

export const REVEAL_ITEM = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: EASE_SILK,
    },
  },
};

export const CLIP_REVEAL = {
  hidden: {
    opacity: 0,
    clipPath: 'inset(6% 0% 6% 0% round 30px)',
    scale: 1.03,
  },
  visible: {
    opacity: 1,
    clipPath: 'inset(0% 0% 0% 0% round 30px)',
    scale: 1,
    transition: {
      duration: 0.85,
      ease: EASE_SILK,
    },
  },
};
