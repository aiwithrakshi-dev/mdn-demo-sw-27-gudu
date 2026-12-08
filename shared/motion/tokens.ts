/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

export const MOTION = {
  duration: {
    xs: 0.1,
    sm: 0.18,
    md: 0.3,
    lg: 0.5,
    hero: 0.95,
  },
  ease: {
    enter: "power3.out",
    exit: "power2.in",
    smooth: "power2.out",
  },
  stagger: {
    default: 0.03,
    maxItems: 20,
  },
  offset: {
    sm: 8,
    md: 12,
  },
} as const;
