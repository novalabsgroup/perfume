"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { View } from "@react-three/drei";
import { gsap } from "gsap";
import HeroScene from "@/components/three/HeroScene";
import { scrollTo } from "@/components/SmoothScroll";
import { LINEUP, T, carouselAt } from "@/lib/hero-timeline";
import { products } from "@/lib/products";
import { heroState } from "@/lib/scroll-state";
import { applyThemeNow, setTheme, themes } from "@/lib/theme";

const lineup = LINEUP.map((id) => products.find((p) => p.id === id)!);

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const captionMeta = useRef<HTMLSpanElement>(null);
  const captionName = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    applyThemeNow(themes.hero);
    const ctx = gsap.context(() => {
      gsap.from(".hero__copy > *", {
        y: 34,
        opacity: 0,
        filter: "blur(10px)",
        stagger: 0.12,
        duration: 1.5,
        ease: "power3.out",
        delay: 0.25,
      });

      let dark = false;
      let shown = -1;
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=640%",
            pin: true,
            scrub: true,
            onUpdate: (self) => {
              const p = self.progress;
              heroState.progress = p;

              // Caption names the bottle at the front. Written straight to the DOM:
              // a React state update here would re-render the 3D scene mid-turn and stall it.
              const ring = carouselAt(p);
              if (ring.front >= 0 && ring.front !== shown) {
                shown = ring.front;
                const prod = lineup[ring.front];
                if (captionMeta.current) captionMeta.current.textContent = `No. ${prod.number} · ${prod.family}`;
                if (captionName.current) captionName.current.textContent = prod.name;
              }
              if (caption.current) {
                caption.current.style.opacity = String(ring.caption);
                caption.current.style.transform = `translate(-50%, ${(1 - ring.caption) * 14}px)`;
              }

              const shouldBeDark = p > T.focus[0];
              if (shouldBeDark !== dark) {
                dark = shouldBeDark;
                setTheme(dark ? themes.spray : themes.hero);
              }
            },
          },
        })
        .to(".hero__copy", { opacity: 0, y: -70, filter: "blur(8px)", duration: T.intro[1] * 0.8 }, 0)
        .to(".scroll-cue", { opacity: 0, duration: 0.03 }, 0)
        .fromTo(".spray-caption", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.04 }, T.spray[0] + 0.02)
        .to(".spray-caption", { opacity: 0, y: -10, duration: 0.04 }, T.spray[1] - 0.06)
        .set({}, {}, 1);
    }, root);
    return () => ctx.revert();
  }, []);

  // Created once so nothing in this component can ever re-render the scene.
  const scene = useMemo(
    () => (
      <View className="hero__view">
        <HeroScene />
      </View>
    ),
    [],
  );

  return (
    <section id="home" ref={root} className="hero">
      {scene}

      <div className="hero__copy">
        <span className="eyebrow">HORAE · Atelier de Parfum</span>
        <h1 className="display hero__title">We make only 200 bottles of every scent.</h1>
        <p className="lede">
          Every fragrance is blended in our atelier and filled by hand. Keep scrolling and we&rsquo;ll show you how a
          scent changes on your skin over eight hours.
        </p>
        <div>
          <a
            href="#collection"
            className="btn"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("#collection");
            }}
          >
            Explore the collection <span className="btn__arrow">→</span>
          </a>
        </div>
      </div>

      <div className="lineup-caption" ref={caption} aria-live="polite">
        <span className="eyebrow tabular" ref={captionMeta}>
          No. {lineup[0].number} · {lineup[0].family}
        </span>
        <span className="lineup-caption__name" ref={captionName}>
          {lineup[0].name}
        </span>
      </div>

      <div className="scroll-cue eyebrow" aria-hidden="true">
        Scroll
        <span className="scroll-cue__line" />
      </div>

      <div className="spray-caption" aria-hidden="true">
        <span className="spray-caption__time tabular">00:00</span>
        <span className="spray-caption__text">The moment you spray it</span>
      </div>
    </section>
  );
}
