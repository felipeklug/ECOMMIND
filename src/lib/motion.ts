// ECOMMIND Motion Library - Framer Motion Variants

import { Variants } from "framer-motion"

// Easing function for ECOMMIND brand
export const brandEasing = [0.2, 0.8, 0.2, 1]

// Duration constants
export const duration = {
  fast: 0.12,
  base: 0.24,
  slow: 0.36,
}

// Fade In Up - Primary animation for content entrance
export const fadeInUp: Variants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: duration.base,
      ease: brandEasing,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: duration.fast,
      ease: brandEasing,
    },
  },
}

// Scale In - For modals, tooltips, and popovers
export const scaleIn: Variants = {
  initial: {
    opacity: 0,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: duration.fast,
      ease: brandEasing,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: {
      duration: duration.fast,
      ease: brandEasing,
    },
  },
}

// Slide In from Right - For drawers and side panels
export const slideInRight: Variants = {
  initial: {
    opacity: 0,
    x: 24,
  },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: duration.base,
      ease: brandEasing,
    },
  },
  exit: {
    opacity: 0,
    x: 24,
    transition: {
      duration: duration.base,
      ease: brandEasing,
    },
  },
}

// Slide In from Left - For navigation and menus
export const slideInLeft: Variants = {
  initial: {
    opacity: 0,
    x: -24,
  },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: duration.base,
      ease: brandEasing,
    },
  },
  exit: {
    opacity: 0,
    x: -24,
    transition: {
      duration: duration.base,
      ease: brandEasing,
    },
  },
}

// Stagger Container - For lists and grids
export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
  exit: {
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
}

// Stagger Item - Child items for stagger container
export const staggerItem: Variants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: duration.base,
      ease: brandEasing,
    },
  },
  exit: {
    opacity: 0,
    y: 8,
    transition: {
      duration: duration.fast,
      ease: brandEasing,
    },
  },
}

// Hover Lift - For cards and interactive elements
export const hoverLift: Variants = {
  initial: {
    scale: 1,
  },
  hover: {
    scale: 1.01,
    transition: {
      duration: duration.fast,
      ease: brandEasing,
    },
  },
  tap: {
    scale: 0.99,
    transition: {
      duration: duration.fast,
      ease: brandEasing,
    },
  },
}

// Pulse - For loading states and attention
export const pulse: Variants = {
  initial: {
    opacity: 1,
  },
  animate: {
    opacity: [1, 0.5, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
}

// Bounce - For success states and notifications
export const bounce: Variants = {
  initial: {
    scale: 1,
  },
  animate: {
    scale: [1, 1.1, 1],
    transition: {
      duration: 0.6,
      ease: brandEasing,
    },
  },
}

// Fade - Simple fade in/out
export const fade: Variants = {
  initial: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
    transition: {
      duration: duration.base,
      ease: brandEasing,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: duration.fast,
      ease: brandEasing,
    },
  },
}

// Rotate - For loading spinners
export const rotate: Variants = {
  initial: {
    rotate: 0,
  },
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: "linear",
    },
  },
}

// Page Transition - For page changes
export const pageTransition: Variants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: duration.slow,
      ease: brandEasing,
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: {
      duration: duration.base,
      ease: brandEasing,
    },
  },
}

// Modal Backdrop
export const modalBackdrop: Variants = {
  initial: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
    transition: {
      duration: duration.base,
      ease: brandEasing,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: duration.base,
      ease: brandEasing,
    },
  },
}

// Utility function to create custom variants
export function createVariant(
  initial: any,
  animate: any,
  exit?: any,
  customDuration?: number
): Variants {
  return {
    initial,
    animate: {
      ...animate,
      transition: {
        duration: customDuration || duration.base,
        ease: brandEasing,
      },
    },
    exit: exit
      ? {
          ...exit,
          transition: {
            duration: customDuration || duration.fast,
            ease: brandEasing,
          },
        }
      : undefined,
  }
}

// Preset configurations for common use cases
export const presets = {
  card: hoverLift,
  button: hoverLift,
  modal: scaleIn,
  drawer: slideInRight,
  menu: slideInLeft,
  list: staggerContainer,
  listItem: staggerItem,
  page: pageTransition,
  content: fadeInUp,
  loading: pulse,
  success: bounce,
}
