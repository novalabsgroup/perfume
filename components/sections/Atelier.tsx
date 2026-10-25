"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setTheme, themes } from "@/lib/theme";

const STEPS = [
  {
    title: "Blend",
    body: "Every formula is weighed out by hand, in batches of four litres. That's enough for exactly 200 bottles.",
  },
  {
    title: "Rest",
    body: "The blend matures for six weeks in cool, dark steel, so the notes settle and soften into each other.",
  },
  {
    title: "Fill",
    body: "Each bottle is filled, crimped and checked by one of the three people who work in the atelier.",
  },
  {
    title: "Number",
    body: "Bottles are numbered 1 to 200 on the base. When the last one ships, that batch is finished.",
  },
];

const STATS = [
  { value: 200, suffix: "", label: "Bottles per batch" },
  { value: 6, suffix: " wks", label: "Maturation before filling" },
  { value: 50, suffix: " ml", label: "One size, every scent" },
  { value: 8, suffix: " h", label: "On skin, for our longest scent" },
];

export default function Atelier() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 55%",
        end: "bottom 45%",
        onToggle: (self) => self.isActive && setTheme(themes.atelier),
      });
      gsap.from(".atelier__head > *, .step", {
        opacity: 0,
        y: 40,
        stagger: 0.08,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 70%", toggleActions: "play none none reverse" },
      });
      gsap.utils.toArray<HTMLElement>(".stat__value").forEach((el) => {
        const target = Number(el.dataset.value);
        const suffix = el.dataset.suffix ?? "";
        const counter = { v: 0 };
        gsap.to(counter, {
          v: target,
          duration: 1.8,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none reset" },
          onUpdate: () => {
            el.textContent = `${Math.round(counter.v)}${suffix}`;
          },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="atelier" ref={root} className="atelier">
      <div className="atelier__head">
        <div>
          <span className="eyebrow">The atelier</span>
          <h2 className="display atelier__title">
            Made by hand, <em>two hundred</em> at a time.
          </h2>
        </div>
        <p className="atelier__lede">
          HORAE is three people and one room. We don&rsquo;t outsource blending or filling, and we don&rsquo;t restock
          on demand. Small batches let us use materials that would be too costly at scale, and they keep every bottle
          close to how we meant it to smell.
        </p>
      </div>

      <ol className="steps">
        {STEPS.map((s, i) => (
          <li className="step" key={s.title}>
            <span className="step__num">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="step__title">{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>

      <div className="stats">
        {STATS.map((s) => (
          <div key={s.label}>
            <div className="stat__value tabular" data-value={s.value} data-suffix={s.suffix}>
              {s.value}
              {s.suffix}
            </div>
            <div className="stat__label">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
