"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { useTexture } from "@react-three/drei";
import { useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { BOTTLE_GEOMETRY, type BottleGeometry } from "./bottle-geometry";
import { glowTexture } from "./textures";

/*
 * A studio photograph of a bottle on camera-facing planes: the uncapped shot,
 * plus the cap cut out of the capped shot and laid back on top. With the cap
 * in place it reads as the capped photo; lifting the cap reveals the pump.
 * Positions come from bottle-geometry.ts, measured on the photos' alpha.
 */
const ASPECT = 2336 / 3504;
/** Plane height in world units: the bottle stands ~3 units tall. */
const PH = 3.55;
const PW = PH * ASPECT;
/** Where every pedestal's bottom edge sits in the world. */
const WORLD_BOTTOM = -0.3;

const point = (g: BottleGeometry, fx: number, fy: number) =>
  new THREE.Vector3((fx - 0.5) * PW, WORLD_BOTTOM + (g.bottom - 0.5) * PH + (0.5 - fy) * PH, 0);

export type PhotoBottleHandle = {
  root: THREE.Group;
  /** Spray orifice in the bottle's local space. */
  nozzle: THREE.Vector3;
  /** Raises the cap by `y` world units; `opacity` fades it (1 = solid). */
  setCap: (y: number, opacity?: number) => void;
  /** 1 = as photographed, lower values darken the bottle (for the ones out of focus). */
  setTint: (t: number) => void;
  setOpacity: (o: number) => void;
  setGlow: (o: number) => void;
  /**
   * Draw order among several bottles (higher = drawn later, i.e. in front).
   * Set explicitly because depth sorting of these overlapping transparent
   * planes flips as soon as the camera tilts, which put the pump over the cap.
   */
  setOrder: (rank: number) => void;
};

type Props = {
  id: string;
  accent: string;
  /** Full-resolution textures, for a bottle the camera pushes in on. */
  hero?: boolean;
} & Omit<ThreeElements["group"], "ref" | "id">;

const plane = new THREE.PlaneGeometry(1, 1);

function useBottleTextures(id: string, hero: boolean) {
  const size = useThree((s) => s.size);
  const gl = useThree((s) => s.gl);
  // Phones get the half-resolution hero set: a 4K texture costs ~45 MB of GPU memory.
  const sm = Math.min(size.width, size.height) < 700 ? "-sm" : "";
  const urls = hero
    ? { open: `/media/hero/bottle-open${sm}.webp`, cap: `/media/hero/cap${sm}.webp` }
    : { open: `/media/bottles/open-${id}.webp`, cap: `/media/bottles/cap-${id}.webp` };
  const textures = useTexture(urls);
  useMemo(() => {
    Object.values(textures).forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = gl.capabilities.getMaxAnisotropy();
      t.needsUpdate = true;
      // Upload now. Otherwise a bottle that starts hidden uploads its photo (and
      // builds mipmaps) on the frame it first appears, which stalls the motion.
      gl.initTexture(t);
    });
  }, [textures, gl]);
  return textures;
}

const PhotoBottle = forwardRef<PhotoBottleHandle, Props>(function PhotoBottle(
  { id, accent, hero = false, ...group },
  ref,
) {
  const root = useRef<THREE.Group>(null!);
  const open = useRef<THREE.Mesh>(null!);
  const cap = useRef<THREE.Mesh>(null!);
  const tex = useBottleTextures(id, hero);
  const g = BOTTLE_GEOMETRY[id];

  const layout = useMemo(() => {
    const capCentre = point(g, g.cap.x + g.cap.w / 2, g.cap.y + g.cap.h / 2);
    capCentre.z = 0.002;
    return {
      open: point(g, g.open.cx, g.open.cy),
      openScale: [PW * g.open.scale, PH * g.open.scale, 1] as const,
      cap: capCentre,
      capScale: [g.cap.w * PW, g.cap.h * PH, 1] as const,
      nozzle: point(g, g.nozzle[0], g.nozzle[1]),
    };
  }, [g]);

  const mats = useMemo(() => {
    const photo = (map: THREE.Texture) =>
      new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
    return {
      open: photo(tex.open),
      cap: photo(tex.cap),
      glow: new THREE.MeshBasicMaterial({
        map: glowTexture(),
        color: accent,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    };
  }, [tex, accent]);

  const state = useRef({ opacity: 1, capOpacity: 1 });

  useImperativeHandle(ref, () => ({
    root: root.current,
    nozzle: layout.nozzle,
    setCap(y, opacity = 1) {
      cap.current.position.y = layout.cap.y + y;
      cap.current.position.x = layout.cap.x + y * 0.04;
      cap.current.rotation.z = -y * 0.06;
      state.current.capOpacity = opacity;
      mats.cap.opacity = state.current.opacity * opacity;
    },
    setTint(t) {
      mats.open.color.setScalar(t);
      mats.cap.color.setScalar(t);
    },
    setOpacity(o) {
      state.current.opacity = o;
      mats.open.opacity = o;
      mats.cap.opacity = o * state.current.capOpacity;
      root.current.visible = o > 0.002;
    },
    setGlow(o) {
      mats.glow.opacity = o;
    },
    setOrder(rank) {
      open.current.renderOrder = 1 + rank * 2;
      cap.current.renderOrder = 2 + rank * 2;
    },
  }));

  return (
    <group ref={root} {...group}>
      <mesh
        geometry={plane}
        material={mats.glow}
        position={[0, WORLD_BOTTOM + 0.02, 0.35]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[4.6, 1.9, 1]}
        renderOrder={0}
      />
      <mesh ref={open} geometry={plane} material={mats.open} position={layout.open} scale={layout.openScale} renderOrder={1} />
      <mesh ref={cap} geometry={plane} material={mats.cap} position={layout.cap} scale={layout.capScale} renderOrder={2} />
    </group>
  );
});

export default PhotoBottle;

/** A soft coloured light behind a scene. `color` is read every frame, so callers can animate it. */
export function BackGlow({ color, opacity = 0.5 }: { color: THREE.Color; opacity?: number }) {
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: glowTexture(),
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [opacity],
  );
  useFrame(() => {
    mat.color.copy(color);
  });
  return <mesh geometry={plane} material={mat} position={[0, 1.5, -1.8]} scale={[8, 8, 1]} renderOrder={-1} />;
}
