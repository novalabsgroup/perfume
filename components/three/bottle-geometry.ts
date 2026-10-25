// Generated from the studio photos' alpha channels by scripts/prepare-bottles.mjs — do not edit by hand.
// All values are fractions of the capped photo (x of its width, y of its height).
export type BottleGeometry = {
  /** Pedestal's bottom edge. */
  bottom: number;
  /** Where the uncapped photo sits: its centre and scale relative to the capped photo. */
  open: { scale: number; cx: number; cy: number };
  /** Cap cut-out box, cut from the capped photo. */
  cap: { x: number; y: number; w: number; h: number };
  /** Spray orifice on the uncapped photo's pump. */
  nozzle: [number, number];
};

export const BOTTLE_GEOMETRY: Record<string, BottleGeometry> = {
  "dried-rose": {"bottom":0.9475,"open":{"scale":1.0149,"cx":0.5038,"cy":0.4933},"cap":{"x":0.3464,"y":0.0728,"w":0.2874,"h":0.1867},"nozzle":[0.5229,0.1834]},
  "citrus-grove": {"bottom":0.9492,"open":{"scale":0.9988,"cx":0.5023,"cy":0.5017},"cap":{"x":0.3387,"y":0.0711,"w":0.2857,"h":0.189},"nozzle":[0.5203,0.212]},
  "salt-and-fig": {"bottom":0.9486,"open":{"scale":0.9926,"cx":0.5016,"cy":0.5039},"cap":{"x":0.3404,"y":0.0705,"w":0.2883,"h":0.1896},"nozzle":[0.5152,0.2013]},
  "cedar-road": {"bottom":0.9475,"open":{"scale":1.0094,"cx":0.5045,"cy":0.4969},"cap":{"x":0.3319,"y":0.0711,"w":0.29,"h":0.189},"nozzle":[0.5148,0.2031]},
  "night-amber": {"bottom":0.9475,"open":{"scale":0.9932,"cx":0.4995,"cy":0.503},"cap":{"x":0.3404,"y":0.0711,"w":0.2857,"h":0.1879},"nozzle":[0.5207,0.2054]},
};
