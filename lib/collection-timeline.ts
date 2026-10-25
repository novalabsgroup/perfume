import { range, smoothstep } from "./math";
import { products } from "./products";

/**
 * The collection pin gives each scent one unit of scroll. Within its unit (u = 0 → 1):
 *   0.00–0.12  bottle arrives            0.70–0.84  cap goes back on
 *   0.14–0.28  cap lifts                 0.88–1.00  bottle leaves for the next one
 *   0.26–0.72  it sprays
 * The pin stops a little before the last unit ends, so the last bottle stays.
 */
export const COLLECTION_UNITS = products.length - 0.1;

export function collectionAt(position: number) {
  const index = Math.min(products.length - 1, Math.max(0, Math.floor(position)));
  return { index, u: position - index };
}

export const enterOf = (index: number, u: number) => (index === 0 ? 1 : smoothstep(0, 0.12, u));
export const leaveOf = (index: number, u: number) => (index === products.length - 1 ? 0 : smoothstep(0.88, 1, u));
export const capOf = (u: number) => smoothstep(0.14, 0.28, u) * (1 - smoothstep(0.7, 0.84, u));
export const sprayOf = (u: number) => range(u, 0.26, 0.72);

/** Scroll position (in units) where a scent is fully on stage, for the arrows and dots. */
export const restingPosition = (index: number) => index + (index === 0 ? 0 : 0.13);
