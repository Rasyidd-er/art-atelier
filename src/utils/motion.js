// Shared spring and choreography curves for ART-ELIER vintage interactions.

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 400,
  damping: 32,
  mass: 0.85,
};

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 270,
  damping: 26,
  mass: 0.9,
};

export const SPRING_SHARED = {
  type: 'spring',
  stiffness: 320,
  damping: 30,
  mass: 0.9,
};

export const STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.03,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.16 },
  },
};

export const STAGGER_ITEM = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: SPRING_GENTLE,
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.97,
    transition: { duration: 0.18 },
  },
};

export const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: SPRING_GENTLE },
  exit: { opacity: 0, y: -10, transition: { duration: 0.16 } },
};

export const MORPH_TRANSITION = {
  layout: SPRING_SHARED,
  opacity: { duration: 0.2 },
};
