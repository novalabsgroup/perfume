import { easeInOutSine, smoothstep } from "./math";

/** The four bottles on the hero carousel, in ring order. */
export const LINEUP = ["dried-rose", "citrus-grove", "salt-and-fig", "cedar-road"] as const;
/** The one that is chosen to spray once each has had its turn. */
export const CHOSEN = 0;

/**
 * Hero pin, as fractions of its scroll length:
 *   intro     copy fades, the carousel moves to centre stage
 *   carousel  per bottle: its cap lifts and closes, then the ring turns to the next;
 *             the last turn comes full circle back to the chosen bottle
 *   focus     the chosen bottle steps out to centre stage, the others recede
 *   zoom      camera pushes in on its neck
 *   uncap     cap lifts off for good
 *   spray     golden mist
 *   exit      bottle sinks away, page carries on
 */
export const T = {
  intro: [0, 0.1],
  carousel: [0.1, 0.66],
  focus: [0.64, 0.76],
  zoom: [0.66, 0.82],
  uncap: [0.76, 0.83],
  spray: [0.81, 0.98],
  exit: [0.93, 1],
} as const;

/**
 * Relative lengths of the two beats each bottle gets. They follow each other
 * with no gap, so every bit of scroll moves something.
 */
const CAP_BEAT = 1.15;
const TURN_BEAT = 0.85;

/** 0 → 1 → 0 envelope: rises over [a, b], falls over [c, d]. */
export const bump = (u: number, a: number, b: number, c: number, d: number) =>
  smoothstep(a, b, u) * (1 - smoothstep(c, d, u));

export type CarouselState = {
  /** Ring rotation in slots (1 = one bottle along). */
  slots: number;
  /** Bottle at the front whose cap/caption is showing, or -1. */
  front: number;
  /** Its cap height, 0–1. */
  cap: number;
  /** Its caption visibility, 0–1. */
  caption: number;
};

export function carouselAt(p: number): CarouselState {
  const n = LINEUP.length;
  const [start, end] = T.carousel;
  if (p <= start) return { slots: 0, front: 0, cap: 0, caption: 0 };
  if (p >= end) return { slots: n, front: -1, cap: 0, caption: 0 };

  let beat = ((p - start) / (end - start)) * n * (CAP_BEAT + TURN_BEAT);
  for (let k = 0; k < n; k++) {
    if (beat < CAP_BEAT) {
      const v = beat / CAP_BEAT;
      return { slots: k, front: k, cap: bump(v, 0.04, 0.3, 0.66, 0.94), caption: bump(v, 0, 0.14, 0.86, 1) };
    }
    beat -= CAP_BEAT;
    if (beat < TURN_BEAT) {
      // Sine ease: gentle start and stop, but never a flat stretch where the ring seems stuck.
      return { slots: k + easeInOutSine(beat / TURN_BEAT), front: -1, cap: 0, caption: 0 };
    }
    beat -= TURN_BEAT;
  }
  return { slots: n, front: -1, cap: 0, caption: 0 };
}
