"use client";

import { Suspense, useMemo, useRef } from "react";
import { PerspectiveCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { capOf, collectionAt, enterOf, leaveOf, sprayOf } from "@/lib/collection-timeline";
import { products } from "@/lib/products";
import { collectionState, pointer } from "@/lib/scroll-state";
import PhotoBottle, { BackGlow, type PhotoBottleHandle } from "./PhotoBottle";
import Spray from "./Spray";

const WHITE = new THREE.Color("#ffffff");

const FOV = 32;
const CAM_Z = 6.6;
const LOOK_Y = 1.2;
/** Bottle height including pedestal, and its visual centre, in bottle-local units. */
const BOTTLE_H = 3.05;
const VISUAL_CENTRE = 1.22;

type StageRef = React.RefObject<HTMLDivElement | null>;

/**
 * The view covers the whole section so the mist can drift freely; the bottle
 * is fitted into the box of an empty DOM element, so CSS decides the layout.
 */
function Stage({ stage }: { stage: StageRef }) {
  const bottles = useRef<(PhotoBottleHandle | null)[]>([]);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const fit = useRef({ x: 0, y: 0, s: 1 });
  const nozzle = useMemo(() => new THREE.Vector3(), []);
  const accents = useMemo(() => products.map((p) => new THREE.Color(p.accent)), []);
  const glow = useMemo(() => new THREE.Color(products[0].accent), []);
  const mist = useMemo(() => new THREE.Color(), []);
  const spray = useRef(0);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const { index, u } = collectionAt(collectionState.position);

    // Map the stage element's box (relative to this view) into world units at the bottle's depth.
    const el = stage.current;
    const view = el?.parentElement?.getBoundingClientRect();
    if (el && view && view.height > 0) {
      const box = el.getBoundingClientRect();
      const halfH = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAM_Z;
      const halfW = halfH * (view.width / view.height);
      const nx = ((box.left + box.width / 2 - view.left) / view.width) * 2 - 1;
      const ny = 1 - ((box.top + box.height / 2 - view.top) / view.height) * 2;
      const s = Math.min((box.height / view.height) * 2 * halfH, (box.width / view.width) * 2 * halfW * 1.25) / BOTTLE_H;
      fit.current = { x: nx * halfW, y: LOOK_Y + ny * halfH - VISUAL_CENTRE * s, s };
    }
    const { x: fx, y: fy, s: fs } = fit.current;

    products.forEach((_, i) => {
      const b = bottles.current[i];
      if (!b) return;
      if (i !== index) {
        b.setOpacity(0);
        return;
      }
      // Arrives from the right and below, leaves to the left and up.
      const enter = enterOf(i, u);
      const leave = leaveOf(i, u);
      b.setOpacity(enter * (1 - leave));
      b.root.position.set(
        fx + ((1 - enter) * 0.9 - leave * 0.9 + pointer.x * 0.05) * fs,
        fy + ((1 - enter) * -0.35 + leave * 0.25 + Math.sin(t * 0.8) * 0.02) * fs,
        0,
      );
      b.root.scale.setScalar(fs * (0.96 + enter * 0.04 - leave * 0.03));
      b.setCap(capOf(u) * 0.72);
      b.setGlow(0.75 * enter * (1 - leave));
      b.root.updateWorldMatrix(true, false);
      nozzle.copy(b.nozzle).applyMatrix4(b.root.matrixWorld);
    });

    glow.lerp(accents[index], 0.08);
    // Mist in the scent's own colour, lifted towards white so it still reads as light.
    mist.copy(accents[index]).lerp(WHITE, 0.25);
    spray.current = sprayOf(u);

    camera.position.set(pointer.x * 0.08, LOOK_Y - pointer.y * 0.05, CAM_Z);
    camera.lookAt(pointer.x * 0.08, LOOK_Y, 0);
  });

  return (
    <>
      <BackGlow color={glow} opacity={0.45} />
      {products.map((p, i) => (
        <PhotoBottle
          key={p.id}
          id={p.id}
          accent={p.accent}
          ref={(h) => {
            bottles.current[i] = h;
          }}
        />
      ))}
      <Spray progress={() => spray.current} origin={nozzle} color={mist} count={7000} />
    </>
  );
}

export default function CollectionScene({ stage }: { stage: StageRef }) {
  return (
    <>
      <PerspectiveCamera makeDefault fov={FOV} position={[0, LOOK_Y, CAM_Z]} near={0.1} far={50} />
      <Suspense fallback={null}>
        <Stage stage={stage} />
      </Suspense>
    </>
  );
}
