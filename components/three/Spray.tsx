"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type Props = {
  /** Returns spray progress 0 → 1 (scroll-driven, so the burst can be scrubbed both ways). */
  progress: () => number;
  origin: THREE.Vector3;
  /** Mist colour; read every frame so it can follow the scent on stage. */
  color?: THREE.Color;
  count?: number;
};

const GOLD = new THREE.Color("#e8b85c");

const vertex = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uOrigin;
  attribute vec3 aDir;
  attribute float aSpeed;
  attribute float aDelay;
  attribute float aSize;
  attribute float aSeed;
  varying float vAlpha;
  varying float vHeat;

  void main() {
    // Each droplet leaves the nozzle at its own moment, then decelerates and drifts.
    float life = clamp((uProgress - aDelay) / 0.55, 0.0, 1.0);
    float travel = 1.0 - exp(-life * 3.2);
    vec3 p = uOrigin + aDir * aSpeed * travel * 6.5;
    float t = uTime * 0.6 + aSeed * 40.0;
    p += vec3(sin(t + aSeed * 7.0), cos(t * 1.3 + aSeed * 3.0) + life * 1.4, sin(t * 0.7)) * life * 0.45;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float grow = mix(0.35, 1.6, travel);
    gl_PointSize = aSize * grow * uPixelRatio * (8.0 / -mv.z);

    float fadeIn = smoothstep(0.0, 0.04, life);
    float fadeOut = 1.0 - smoothstep(0.55, 1.0, life);
    vAlpha = fadeIn * fadeOut * step(0.0001, life);
    vHeat = 1.0 - travel;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vHeat;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float soft = smoothstep(0.5, 0.0, d);
    vec3 col = mix(uColor, vec3(1.0, 0.97, 0.88), pow(vHeat, 2.0));
    gl_FragColor = vec4(col, soft * vAlpha * uOpacity);
  }
`;

export default function Spray({ progress, origin, color = GOLD, count = 9000 }: Props) {
  const material = useRef<THREE.ShaderMaterial>(null!);
  const dpr = useThree((s) => s.viewport.dpr);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const dir = new Float32Array(count * 3);
    const speed = new Float32Array(count);
    const delay = new Float32Array(count);
    const size = new Float32Array(count);
    const seed = new Float32Array(count);
    const axis = new THREE.Vector3(1, 0.55, 0.1).normalize();
    const v = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      // Random direction inside a cone around the axis; tighter near the core.
      const spread = Math.pow(Math.random(), 1.6) * 0.62;
      const theta = Math.random() * Math.PI * 2;
      v.set(1, Math.sin(theta) * spread, Math.cos(theta) * spread).normalize();
      v.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), axis));
      dir.set([v.x, v.y, v.z], i * 3);
      speed[i] = 0.35 + Math.pow(Math.random(), 0.7) * 0.85;
      delay[i] = Math.random() * 0.45;
      size[i] = 3 + Math.pow(Math.random(), 4) * 26;
      seed[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("aDir", new THREE.BufferAttribute(dir, 3));
    g.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
    g.setAttribute("aDelay", new THREE.BufferAttribute(delay, 1));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uOrigin: { value: origin.clone() },
      uColor: { value: new THREE.Color("#e8b85c") },
      uOpacity: { value: 0.7 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useFrame((_, delta) => {
    const u = material.current.uniforms;
    u.uProgress.value = progress();
    u.uTime.value += delta;
    u.uPixelRatio.value = dpr;
    u.uOrigin.value.copy(origin);
    u.uColor.value.copy(color);
  });

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={10}>
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
