"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cart } from "@/lib/cart";
import { BATCH_SIZE, bottleImage, formatPrice, products, type Product } from "@/lib/products";
import { setTheme, themes } from "@/lib/theme";

function Card({ product, index }: { product: Product; index: number }) {
  const low = product.remaining <= 20;

  return (
    <article
      className="card"
      style={{ "--a": product.bg[0], "--b": product.bg[1], "--c": product.accent } as React.CSSProperties}
    >
      <div className="card__stage">
        <Image
          src={bottleImage(product.id)}
          alt={`${product.name} eau de parfum, 50 ml bottle`}
          fill
          sizes="(max-width: 900px) 72vw, 20vw"
          className="card__bottle"
        />
      </div>
      <div className="card__meta">
        <span className="card__family">
          <b>{String(index + 1).padStart(2, "0")}</b>
          {product.family}
        </span>
        <div className="card__row">
          <h3 className="card__name">{product.name}</h3>
          <span className="card__price tabular">{formatPrice(product.price)}</span>
        </div>
        <div className={`stock ${low ? "stock--low" : ""}`}>
          <span>{low ? `Last ${product.remaining} bottles` : `${product.remaining} of ${BATCH_SIZE} left`}</span>
          <div className="meter">
            <div className="meter__fill" style={{ transform: `scaleX(${product.remaining / BATCH_SIZE})` }} />
          </div>
        </div>
        <button className="card__add" onClick={() => cart.add(product.id)}>
          Add to bag +
        </button>
      </div>
    </article>
  );
}

export default function Products() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 55%",
        end: "bottom 45%",
        onToggle: (self) => self.isActive && setTheme(themes.products),
      });
      gsap.from(".products__head > *", {
        opacity: 0,
        y: 40,
        filter: "blur(10px)",
        stagger: 0.1,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: { trigger: ".products__head", start: "top 80%", toggleActions: "play none none reverse" },
      });
      gsap.from(".card", {
        opacity: 0,
        y: 120,
        stagger: 0.09,
        duration: 1.3,
        ease: "power4.out",
        scrollTrigger: { trigger: ".products__grid", start: "top 85%", toggleActions: "play none none reverse" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="products" ref={root} className="products">
      <div className="products__head">
        <div>
          <span className="eyebrow">Shop</span>
          <h2 className="display products__title">Five scents, all 50 ml.</h2>
        </div>
        <p className="products__note">
          We make 200 bottles of each scent. When a batch sells out, it&rsquo;s gone until the next one, about every
          two months. Orders ship within two business days.
        </p>
      </div>
      <div className="products__grid">
        {products.map((p, i) => (
          <Card key={p.id} product={p} index={i} />
        ))}
      </div>
    </section>
  );
}
