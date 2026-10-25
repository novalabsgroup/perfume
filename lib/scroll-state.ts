/**
 * Plain mutable objects shared between ScrollTrigger (writes) and
 * three.js render loops (reads). Nothing here triggers React renders.
 */
export const heroState = { progress: 0 };

export const collectionState = {
  /** Continuous position across products: 0 … products.length - 1. */
  position: 0,
};

export const pointer = { x: 0, y: 0 };
