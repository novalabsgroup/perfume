"use client";

import { useEffect, useRef } from "react";
import { theme } from "@/lib/theme";

type Mote = { x: number; y: number; r: number; vy: number; vx: number; a: number; phase: number };

/** Slow rising dust and out-of-focus bokeh, tinted by the current section's colour. */
export default function Ambient() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let motes: Mote[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, (w * h) / 14000));
      motes = Array.from({ length: count }, () => spawn(true));
    };

    const spawn = (anywhere = false): Mote => {
      const big = Math.random() < 0.18;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : h + 40,
        r: big ? 14 + Math.random() * 38 : 0.6 + Math.random() * 2.2,
        vy: -(big ? 0.05 + Math.random() * 0.12 : 0.12 + Math.random() * 0.45),
        vx: (Math.random() - 0.5) * 0.12,
        a: big ? 0.03 + Math.random() * 0.06 : 0.15 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const color = theme.particles;
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (!reduce) {
          m.y += m.vy;
          m.x += m.vx + Math.sin(time * 0.0004 + m.phase) * 0.15;
        }
        if (m.y < -60) motes[i] = spawn();
        const twinkle = 0.65 + 0.35 * Math.sin(time * 0.0015 + m.phase);
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r);
        g.addColorStop(0, color);
        g.addColorStop(1, "transparent");
        ctx.globalAlpha = m.a * twinkle;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvas} className="ambient" aria-hidden="true" />;
}
