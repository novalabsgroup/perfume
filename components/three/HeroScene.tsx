"use client";

import { Suspense, useMemo, useRef } from "react";
import { PerspectiveCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { products } from "@/lib/products";
import { heroState, pointer } from "@/lib/scroll-state";
import { CHOSEN, LINEUP, T, carouselAt } from "@/lib/hero-timeline";
import { easeInOutCubic, lerp, range, smoothstep } from "@/lib/math";
import PhotoBottle, { BackGlow, type PhotoBottleHandle } from "./PhotoBottle";
import Spray from "./Spray";

const FOV = 30;
const START_CAM = new THREE.Vector3(0, 1.35, 9);
const START_LOOK = new THREE.Vector3(0, 1.35, 0);
// The bottle is a photo on a plane, so the push-in stays square-on to it.
// Portrait screens have little width, so they frame the nozzle lower and nearer the centre.
const ZOOM = {
  wide: { cam: new THREE.Vector3(0.15, 2.95, 4.6), look: new THREE.Vector3(0.95, 2.95, 0) },
  tall: { cam: new THREE.Vector3(0.05, 3.1, 5.8), look: new THREE.Vector3(0.32, 3.35, 0) },
};

/** Bottle measurements in bottle-local world units (the pedestal's bottom sits at y = -0.3). */
const PEDESTAL_W = 1.68;
const BOTTLE_H = 3.07;
const VISUAL_CENTRE = 1.22;
const BASE = 0.3;
/** Scale of the chosen bottle when the camera pushes in (the zoom framing assumes it). */
const STAGE_SCALE = 1.15;
/** Same breakpoint as the CSS, where the copy stops sitting beside the bottles. */
const NARROW_PX = 900;

const accentOf = (id: string) => new THREE.Color(products.find((p) => p.id === id)!.accent);

/** Right edge of the hero copy as a fraction of the width, mirroring `.hero__copy` in CSS. */
function copyRightEdge(width: number) {
  const gutter = Math.min(72, Math.max(20, width * 0.044));
  return (gutter + Math.min(600, width * 0.44)) / width;
}

/**
 * The bottles stand on an elliptical carousel, all on one floor: one at the
 * front, one either side, the fourth hidden at the back. Scrolling turns the
 * ring one slot per bottle; the bottle that arrives at the front lifts its cap.
 */
function Choreography() {
  const bottles = useRef<(PhotoBottleHandle | null)[]>([]);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const nozzle = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const accents = useMemo(() => LINEUP.map(accentOf), []);
  const backColor = useMemo(() => new THREE.Color("#f0a24a"), []);
  const warm = useMemo(() => new THREE.Color("#f0a24a"), []);
  const depths = useMemo(() => LINEUP.map(() => 0), []);
  const ranks = useMemo(() => LINEUP.map((_, i) => i), []);
  const sprayProgress = () => range(heroState.progress, T.spray[0], T.spray[1]);

  useFrame((state) => {
    const p = heroState.progress;
    const t = state.clock.elapsedTime;
    const aspect = size.width / size.height;
    const narrow = size.width < NARROW_PX || aspect < 1;
    const halfH = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * START_CAM.z;
    const halfW = halfH * aspect;

    const intro = easeInOutCubic(range(p, T.intro[0], T.intro[1]));
    const focus = easeInOutCubic(range(p, T.focus[0], T.focus[1]));
    const zoom = easeInOutCubic(range(p, T.zoom[0], T.zoom[1]));
    const uncap = easeInOutCubic(range(p, T.uncap[0], T.uncap[1]));
    const exit = easeInOutCubic(range(p, T.exit[0], T.exit[1]));
    const ring = carouselAt(p);

    // Ring size and where it sits. Before the copy fades: beside it (wide) or above it (narrow).
    const rx = narrow ? 1.45 : 2.15;
    const rz = narrow ? 1.2 : 1.6;
    const ringW = rx * 2 + PEDESTAL_W * 0.9;
    const fitH = (frac: number) => (halfH * 2 * frac) / BOTTLE_H;

    let cxA: number, cyA: number, scaleA: number;
    if (narrow) {
      cxA = 0;
      cyA = 1.35 + halfH * 0.5;
      scaleA = Math.min((halfW * 2 * 0.92) / ringW, fitH(0.3));
    } else {
      const from = copyRightEdge(size.width) + 0.03;
      const to = 0.97;
      cxA = ((from + to) / 2) * 2 * halfW - halfW;
      cyA = 1.3;
      scaleA = Math.min(((to - from) * 2 * halfW) / ringW, fitH(0.56));
    }
    // Centred: headroom above the front bottle for its cap, room below for the caption.
    const cxB = 0;
    const cyB = narrow ? 1.35 + halfH * 0.06 : 1.2;
    const scaleB = narrow ? Math.min((halfW * 2 * 0.95) / ringW, fitH(0.55)) : Math.min((halfW * 2 * 0.78) / ringW, fitH(0.6));

    const L = lerp(scaleA, scaleB, intro);
    const cx = lerp(cxA, cxB, intro) + pointer.x * 0.06 * (1 - zoom);
    const cy = lerp(cyA, cyB, intro);
    const floor = cy - (VISUAL_CENTRE + BASE) * L;

    const slots = ring.slots;
    backColor.copy(warm);
    if (ring.front >= 0) backColor.lerp(accents[ring.front], ring.caption * 0.85);

    const n = LINEUP.length;
    for (let i = 0; i < n; i++) {
      const angle = ((i - slots) / n) * Math.PI * 2;
      depths[i] = (Math.cos(angle) + 1) / 2; // 1 at the front, 0 at the back
    }
    // Draw back to front.
    ranks.sort((a, b) => depths[a] - depths[b]);

    for (let i = 0; i < n; i++) {
      const b = bottles.current[i];
      if (!b) continue;
      const angle = ((i - slots) / n) * Math.PI * 2;
      const depth = depths[i];
      const float = Math.sin(t * 0.8 + i * 1.3) * 0.02;

      let s = L * (0.9 + 0.1 * depth * depth);
      let x = cx + Math.sin(angle) * rx * L;
      let z = (Math.cos(angle) - 1) * rz * L;
      let y = floor + (BASE + float) * s;
      // The bottle passing behind fades out, so nothing peeks around the front one,
      // and darkens as it goes so it recedes into shadow rather than turning see-through.
      let opacity = smoothstep(0.28, 0.5, depth);
      let tint = (0.45 + 0.55 * Math.pow(depth, 1.5)) * (0.3 + 0.7 * opacity);

      // Focus: the chosen bottle steps out to centre stage, the rest recede and fade.
      if (i === CHOSEN) {
        x = lerp(x, 0, focus);
        y = lerp(y, 0, focus) - exit * 2.2;
        z = lerp(z, 0, focus);
        s = lerp(s, STAGE_SCALE, focus);
        tint = lerp(tint, 1, focus);
        opacity = lerp(opacity, 1, focus);
      } else {
        z -= focus * 2;
        opacity *= 1 - range(focus, 0, 0.6);
      }

      b.root.position.set(x, y, z);
      b.root.scale.setScalar(s);
      b.setTint(tint);
      b.setOpacity(opacity);
      b.setOrder(ranks.indexOf(i));
      b.setGlow((0.8 * Math.pow(depth, 8) + (i === CHOSEN ? focus * 0.4 : 0)) * opacity);

      if (i === CHOSEN && p >= T.focus[0]) {
        b.setCap(uncap * 3.6, 1 - range(uncap, 0.55, 1));
      } else {
        b.setCap(ring.front === i ? ring.cap * 0.7 : 0);
      }
    }

    const framing = aspect < 0.9 ? ZOOM.tall : ZOOM.wide;
    camera.position.lerpVectors(START_CAM, framing.cam, zoom);
    camera.position.x += pointer.x * 0.1;
    camera.position.y += pointer.y * -0.06 + exit * 0.6;
    look.lerpVectors(START_LOOK, framing.look, zoom);
    camera.lookAt(look);

    const chosen = bottles.current[CHOSEN];
    if (chosen) {
      chosen.root.updateWorldMatrix(true, false);
      nozzle.copy(chosen.nozzle).applyMatrix4(chosen.root.matrixWorld);
    }
  });

  return (
    <>
      <BackGlow color={backColor} opacity={0.5} />
      {LINEUP.map((id, i) => (
        <PhotoBottle
          key={id}
          id={id}
          hero={i === CHOSEN}
          accent={products.find((p) => p.id === id)!.accent}
          ref={(h) => {
            bottles.current[i] = h;
          }}
        />
      ))}
      <Spray progress={sprayProgress} origin={nozzle} />
    </>
  );
}

export default function HeroScene() {
  return (
    <>
      <PerspectiveCamera makeDefault fov={FOV} position={START_CAM.toArray()} near={0.1} far={60} />
      <Suspense fallback={null}>
        <Choreography />
      </Suspense>
    </>
  );
}
