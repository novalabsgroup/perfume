// For each scent: align the uncapped shot to the capped one, cut the cap out of the
// capped shot, find the spray orifice, write WebP assets and a geometry module.
// Usage: node prepare.mjs <genDir> <publicMediaDir> <outTs> <ffmpeg>
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const [, , GEN, MEDIA, OUT_TS, FFMPEG] = process.argv;
const IDS = ["dried-rose", "citrus-grove", "salt-and-fig", "cedar-road", "night-amber"];
const W = 1168;
const H = 1752;

const rgbaOf = (png) =>
  execFileSync(FFMPEG, ["-v", "error", "-i", png, "-vf", `scale=${W}:${H}`, "-f", "rawvideo", "-pix_fmt", "rgba", "-"], {
    maxBuffer: W * H * 4 + 1024,
  });

function measure(px) {
  const row = (y) => {
    let a = -1, b = -1;
    for (let x = 0; x < W; x++) {
      if (px[(y * W + x) * 4 + 3] > 128) {
        if (a < 0) a = x;
        b = x;
      }
    }
    return [a, b];
  };
  const rows = Array.from({ length: H }, (_, y) => row(y));
  const top = rows.findIndex(([a]) => a >= 0);
  let bottom = H - 1;
  while (rows[bottom][0] < 0) bottom--;
  const probeY = top + Math.round(H * 0.03);
  const probe = rows[probeY];
  const topW = probe[1] - probe[0];
  let end = probeY;
  while (end < H && Math.abs(rows[end][1] - rows[end][0] - topW) < topW * 0.08) end++;
  const mid = rows[Math.round(H * 0.5)];
  const ped = rows[Math.round(H * 0.86)];
  return {
    top: top / H,
    bottom: bottom / H,
    topPart: { x0: probe[0] / W, x1: probe[1] / W, end: end / H },
    body: { x0: mid[0] / W, x1: mid[1] / W },
    pedestal: { x0: ped[0] / W, x1: ped[1] / W },
  };
}

/**
 * The spray hole is a small dark disc ringed by bright metal. Score each point by
 * ring brightness minus centre brightness, which rejects the long vertical dark
 * reflection bands on the cylinder (dark above and below as well).
 */
function findNozzle(px, m) {
  const lum = (x, y) => {
    const i = (y * W + x) * 4;
    return px[i + 3] < 200 ? 0 : 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
  };
  const x0 = Math.round(m.topPart.x0 * W);
  const x1 = Math.round(m.topPart.x1 * W);
  const y0 = Math.round(m.top * H);
  const y1 = Math.round(m.topPart.end * H);
  const rc = 4;
  const rr = 15;
  const ring = Array.from({ length: 16 }, (_, k) => [Math.cos((k / 16) * Math.PI * 2) * rr, Math.sin((k / 16) * Math.PI * 2) * rr]);
  let best = { v: -Infinity, x: 0, y: 0 };
  for (let y = y0 + rr; y < y1 - rr; y++) {
    for (let x = x0 + rr; x < x1 - rr; x++) {
      let centre = 0;
      let n = 0;
      for (let dy = -rc; dy <= rc; dy++)
        for (let dx = -rc; dx <= rc; dx++) {
          centre += lum(x + dx, y + dy);
          n++;
        }
      centre /= n;
      // Use the darker half of the ring so a bright highlight on one side doesn't dominate.
      const samples = ring.map(([dx, dy]) => lum(Math.round(x + dx), Math.round(y + dy))).sort((a, b) => a - b);
      const ringMin = samples.slice(0, 8).reduce((a, b) => a + b, 0) / 8;
      const v = ringMin - centre;
      if (v > best.v) best = { v, x, y };
    }
  }
  return [best.x / W, best.y / H];
}

const round = (v) => Math.round(v * 10000) / 10000;
const geometry = {};

for (const id of IDS) {
  const cappedPng = join(GEN, `${id}.png`);
  const openPng = join(GEN, `${id}-open.png`);
  const c = measure(rgbaOf(cappedPng));
  const openPx = rgbaOf(openPng);
  const o = measure(openPx);

  // Uncapped → capped image fractions: scale about the pedestal, match horizontal centres.
  const width = (s) => s.x1 - s.x0;
  const centre = (m) => ((m.body.x0 + m.body.x1) / 2 + (m.pedestal.x0 + m.pedestal.x1) / 2) / 2;
  const s = (width(c.body) / width(o.body) + width(c.pedestal) / width(o.pedestal)) / 2;
  const toCapped = ([fx, fy]) => [centre(c) + (fx - centre(o)) * s, c.bottom - (o.bottom - fy) * s];

  const cap = {
    x: c.topPart.x0 - 0.02,
    y: Math.max(0, c.top - 0.01),
    w: c.topPart.x1 - c.topPart.x0 + 0.04,
    h: c.topPart.end + 0.0015 - Math.max(0, c.top - 0.01),
  };
  const nozzleOpen = findNozzle(openPx, o);
  const [ocx, ocy] = toCapped([0.5, 0.5]);

  geometry[id] = {
    bottom: round(c.bottom),
    open: { scale: round(s), cx: round(ocx), cy: round(ocy) },
    cap: { x: round(cap.x), y: round(cap.y), w: round(cap.w), h: round(cap.h) },
    nozzle: toCapped(nozzleOpen).map(round),
    nozzleOpen: nozzleOpen.map(round),
  };

  // Mid-res assets for the collection and the hero line-up.
  const mw = 1068;
  const mh = 1602;
  const crop = `crop=${Math.round(cap.w * mw)}:${Math.round(cap.h * mh)}:${Math.round(cap.x * mw)}:${Math.round(cap.y * mh)}`;
  const webp = ["-c:v", "libwebp", "-quality", "88", "-pix_fmt", "yuva420p"];
  execFileSync(FFMPEG, ["-v", "error", "-y", "-i", openPng, "-vf", `scale=${mw}:${mh}:flags=lanczos`, ...webp, join(MEDIA, "bottles", `open-${id}.webp`)]);
  execFileSync(FFMPEG, ["-v", "error", "-y", "-i", cappedPng, "-vf", `scale=${mw}:${mh}:flags=lanczos,${crop}`, ...webp, join(MEDIA, "bottles", `cap-${id}.webp`)]);
}

// Full-resolution hero assets for the bottle the camera zooms into.
{
  const g = geometry["dried-rose"];
  const fw = 2336;
  const fh = 3504;
  const crop = `crop=${Math.round(g.cap.w * fw)}:${Math.round(g.cap.h * fh)}:${Math.round(g.cap.x * fw)}:${Math.round(g.cap.y * fh)}`;
  const webp = ["-c:v", "libwebp", "-quality", "90", "-pix_fmt", "yuva420p"];
  execFileSync(FFMPEG, ["-v", "error", "-y", "-i", join(GEN, "dried-rose.png"), "-vf", crop, ...webp, join(MEDIA, "hero", "cap.webp")]);
}

const body = Object.entries(geometry)
  .map(([id, g]) => {
    const { nozzleOpen, ...rest } = g;
    return `  "${id}": ${JSON.stringify(rest)},`;
  })
  .join("\n");

writeFileSync(
  OUT_TS,
  `// Generated from the studio photos' alpha channels by scripts/prepare-bottles.mjs — do not edit by hand.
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
${body}
};
`,
);
console.log(JSON.stringify(geometry, null, 1));
