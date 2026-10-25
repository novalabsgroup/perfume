"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { View } from "@react-three/drei";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CollectionScene from "@/components/three/CollectionScene";
import { scrollTo } from "@/components/SmoothScroll";
import { cart } from "@/lib/cart";
import { COLLECTION_UNITS, collectionAt, restingPosition } from "@/lib/collection-timeline";
import { formatPrice, products } from "@/lib/products";
import { collectionState } from "@/lib/scroll-state";
import { setTheme } from "@/lib/theme";

const LAST = products.length - 1;

const themeFor = (i: number) => {
  const p = products[i];
  return { a: p.bg[0], b: p.bg[1], accent: p.accent, particles: p.accent };
};

export default function Collection() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const active = useRef(false);
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      trigger.current = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        // One unit of scroll per scent: arrive, open, spray, close, leave.
        end: `+=${COLLECTION_UNITS * 110}%`,
        pin: true,
        scrub: true,
        onUpdate: (self) => {
          collectionState.position = self.progress * COLLECTION_UNITS;
          setIndex(collectionAt(collectionState.position).index);
        },
        onToggle: (self) => {
          active.current = self.isActive;
          if (self.isActive) setTheme(themeFor(collectionAt(collectionState.position).index));
        },
      });

      gsap.from(".panel__head, .panel__body > *, .panel__controls", {
        opacity: 0,
        y: 30,
        filter: "blur(8px)",
        stagger: 0.08,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 60%", toggleActions: "play none none reverse" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  // Theme follows the scent on stage while the section is in view.
  useEffect(() => {
    if (active.current) setTheme(themeFor(index), 0.9);
  }, [index]);

  // Cross-fade the text panel: fade out, swap content, fade back in.
  useEffect(() => {
    if (index === shown) {
      setLeaving(false);
      return;
    }
    setLeaving(true);
    const id = window.setTimeout(() => {
      setShown(index);
      setLeaving(false);
    }, 260);
    return () => window.clearTimeout(id);
  }, [index, shown]);

  const goTo = (i: number) => {
    const st = trigger.current;
    if (!st) return;
    const clamped = Math.max(0, Math.min(LAST, i));
    scrollTo(st.start + ((st.end - st.start) * restingPosition(clamped)) / COLLECTION_UNITS + 2);
  };

  // Created once: the panel re-renders when the scent changes, the 3D scene must not (it would stall mid-motion).
  const scene = useMemo(
    () => (
      <View className="collection__view">
        <CollectionScene stage={stage} />
      </View>
    ),
    [],
  );

  const p = products[shown];

  return (
    <section id="collection" ref={root} className="collection" aria-roledescription="carousel">
      {/* Empty box the 3D bottle is fitted into; the view itself spans the section so the mist can drift. */}
      <div className="collection__stage" ref={stage} role="img" aria-label={`${p.name} eau de parfum, 50 ml bottle`} />
      {scene}

      <div className="collection__panel" style={{ "--accent": p.accent } as React.CSSProperties}>
        <div className="panel__head">
          <span className="eyebrow">Collection</span>
          <span className="eyebrow tabular" aria-live="polite">
            {String(index + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")}
          </span>
        </div>

        <div className={`panel__body ${leaving ? "is-leaving" : ""}`}>
          <h2 className="display panel__name">{p.name}</h2>
          <p className="panel__desc">{p.description}</p>
          <dl className="panel__rows">
            <div className="panel__row">
              <dt>Top</dt>
              <dd>{p.notes.top}</dd>
            </div>
            <div className="panel__row">
              <dt>Heart</dt>
              <dd>{p.notes.heart}</dd>
            </div>
            <div className="panel__row">
              <dt>Base</dt>
              <dd>{p.notes.base}</dd>
            </div>
          </dl>
          <div className="panel__longevity">
            <span className="eyebrow">On skin</span>
            <div className="meter">
              <div className="meter__fill" style={{ transform: `scaleX(${p.longevityHours / 8})` }} />
            </div>
            <span>{p.longevityLabel}</span>
          </div>
        </div>

        <div className="panel__controls">
          <button className="arrow-btn" onClick={() => goTo(index - 1)} aria-label="Previous scent" disabled={index === 0}>
            ←
          </button>
          <div className="dots" role="tablist">
            {products.map((prod, i) => (
              <button
                key={prod.id}
                className="dot"
                role="tab"
                style={{ "--c": prod.accent } as React.CSSProperties}
                aria-current={i === index}
                aria-label={prod.name}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <button className="arrow-btn" onClick={() => goTo(index + 1)} aria-label="Next scent" disabled={index === LAST}>
            →
          </button>
          <button className="btn collection__add" onClick={() => cart.add(p.id)}>
            Add · {formatPrice(p.price)}
          </button>
        </div>
      </div>

      <span className="collection__index eyebrow tabular" aria-hidden="true">
        No. {p.number} · Eau de Parfum · 50 ml
      </span>
    </section>
  );
}
