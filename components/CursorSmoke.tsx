"use client";

import { useEffect, useRef } from "react";
import { pointer } from "@/lib/scroll-state";

type Puff = { x: number; y: number; r: number; a: number; vx: number; vy: number };

/** A faint trail of vapour behind the cursor. Also publishes a normalised pointer for the 3D scenes. */
export default function CursorSmoke() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduce) return () => window.removeEventListener("pointermove", onMove);

    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const puffs: Puff[] = [];
    let last = { x: -1, y: -1 };
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      el.width = window.innerWidth * dpr;
      el.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onTrail = (e: PointerEvent) => {
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      const dist = Math.hypot(dx, dy);
      if (last.x >= 0 && dist < 6) return;
      const steps = Math.min(4, Math.ceil(dist / 24));
      for (let i = 1; i <= steps; i++) {
        puffs.push({
          x: last.x < 0 ? e.clientX : last.x + (dx * i) / steps,
          y: last.y < 0 ? e.clientY : last.y + (dy * i) / steps,
          r: 6 + Math.random() * 8,
          a: 0.09 + Math.random() * 0.05,
          vx: dx * 0.01 + (Math.random() - 0.5) * 0.3,
          vy: -0.25 - Math.random() * 0.35,
        });
      }
      if (puffs.length > 140) puffs.splice(0, puffs.length - 140);
      last = { x: e.clientX, y: e.clientY };
    };

    const draw = () => {
      ctx.clearRect(0, 0, el.width, el.height);
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.x += p.vx;
        p.y += p.vy;
        p.r += 0.75;
        p.a *= 0.968;
        if (p.a < 0.004) {
          puffs.splice(i, 1);
          continue;
        }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(255,250,244,${p.a})`);
        g.addColorStop(1, "rgba(255,250,244,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onTrail, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointermove", onTrail);
    };
  }, []);

  return <canvas ref={canvas} className="smoke" aria-hidden="true" />;
}
