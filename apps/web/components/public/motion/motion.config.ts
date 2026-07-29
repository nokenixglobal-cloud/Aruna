//============================================================
// D:\aruna\apps\web\components\public\motion\motion.config.ts
//============================================================

export const motionEase = [0.22, 1, 0.36, 1]; // premium ease

export const pageTransition = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: motionEase,
    },
  },
  exit: {
    opacity: 0,
    y: -16,
    transition: {
      duration: 0.25,
      ease: motionEase,
    },
  },
};

export const sectionTransition = {
  hidden: { opacity: 0, y: 12 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay,
      duration: 0.35,
      ease: motionEase,
    },
  }),
};

export const cardHover = {
  whileHover: {
    scale: 1.015,
    transition: { duration: 0.2, ease: motionEase },
  },
};

export const buttonTap = {
  whileTap: { scale: 0.97 },
};
