"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";

/**
 * A single fixed WebGL canvas for the whole page. <View>s (currently the
 * hero) render into it through a scissor rect that follows their DOM box.
 */
export default function GLCanvas() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <Canvas
      className="gl-canvas"
      eventSource={document.body}
      eventPrefix="client"
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        // Fade in once the first frames (and their shader compiles) are done.
        const el = gl.domElement.parentElement?.parentElement;
        requestAnimationFrame(() => requestAnimationFrame(() => el?.classList.add("is-ready")));
      }}
    >
      <View.Port />
    </Canvas>
  );
}
