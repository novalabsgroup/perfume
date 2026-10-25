"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cart, maxQty, useCart } from "@/lib/cart";
import { FREE_SHIPPING_OVER, shippingFor } from "@/lib/checkout";
import { bottleImage, formatPrice, products } from "@/lib/products";

type Status = { state: "idle" } | { state: "loading" } | { state: "error"; message: string };

export default function BagDrawer() {
  const { lines, open } = useCart();
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [notice, setNotice] = useState<string | null>(null);
  const items = lines
    .map((l) => ({ ...l, product: products.find((p) => p.id === l.id) }))
    .filter((i): i is typeof i & { product: NonNullable<typeof i.product> } => Boolean(i.product));
  const subtotal = items.reduce((sum, i) => sum + i.qty * i.product.price, 0);
  const shipping = shippingFor(subtotal);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cart.setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Back from the payment page without paying: reopen the bag where they left it.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("checkout") === "cancelled") {
      setNotice("Payment cancelled. Your bag is still here.");
      cart.setOpen(true);
      url.searchParams.delete("checkout");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }, []);

  useEffect(() => {
    if (!open) setStatus({ state: "idle" });
  }, [open]);

  async function checkout() {
    setStatus({ state: "loading" });
    setNotice(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: lines.map(({ id, qty }) => ({ id, qty })) }),
      });
      const data: { url?: string; error?: string } = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        setStatus({ state: "error", message: data.error ?? "Something went wrong starting checkout. Please try again." });
        return;
      }
      // Stripe's hosted page, or /checkout in preview mode.
      window.location.assign(data.url);
    } catch {
      setStatus({ state: "error", message: "Couldn't reach the server. Check your connection and try again." });
    }
  }

  const loading = status.state === "loading";

  return (
    <>
      <div className={`drawer-scrim ${open ? "is-open" : ""}`} onClick={() => cart.setOpen(false)} />
      <aside className={`drawer ${open ? "is-open" : ""}`} aria-hidden={!open} aria-label="Your bag">
        <div className="drawer__head">
          <h2>Your bag</h2>
          <button className="arrow-btn" onClick={() => cart.setOpen(false)} aria-label="Close bag">
            ✕
          </button>
        </div>
        <div className="drawer__body">
          {notice && <p className="drawer__notice">{notice}</p>}
          {items.length === 0 && <p className="drawer__empty">Your bag is empty. Each batch is only 200 bottles.</p>}
          {items.map(({ id, qty, product }) => (
            <div className="line" key={id}>
              <div
                className="line__swatch"
                style={{ "--a": product.bg[0], "--b": product.bg[1] } as React.CSSProperties}
              >
                <Image src={bottleImage(product.id)} alt="" width={54} height={81} />
              </div>
              <div>
                <div className="line__name">{product.name}</div>
                <div className="line__sub">
                  No. {product.number} · 50 ml · {formatPrice(product.price)}
                </div>
              </div>
              <div className="qty">
                <button onClick={() => cart.change(id, -1)} aria-label={`Remove one ${product.name}`}>
                  −
                </button>
                <span className="tabular">{qty}</span>
                <button
                  onClick={() => cart.change(id, 1)}
                  aria-label={`Add one ${product.name}`}
                  disabled={qty >= maxQty(id)}
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="drawer__foot">
          <div className="drawer__total drawer__total--sub">
            <span>Subtotal</span>
            <span className="tabular">{formatPrice(subtotal)}</span>
          </div>
          <div className="drawer__total drawer__total--sub">
            <span>Shipping</span>
            <span className="tabular">{items.length === 0 ? "—" : shipping === 0 ? "Free" : formatPrice(shipping)}</span>
          </div>
          <div className="drawer__total">
            <span>Total</span>
            <span className="tabular">{formatPrice(subtotal + shipping)}</span>
          </div>
          <button className="btn btn--solid" disabled={!items.length || loading} onClick={checkout} aria-busy={loading}>
            {loading ? "Opening secure checkout…" : "Checkout"} {!loading && <span className="btn__arrow">→</span>}
          </button>
          {status.state === "error" && (
            <p className="drawer__error" role="alert">
              {status.message}
            </p>
          )}
          <p className="drawer__fine">
            Secure payment by Stripe. Orders ship within two business days. Free shipping over{" "}
            {formatPrice(FREE_SHIPPING_OVER)}.
          </p>
        </div>
      </aside>
    </>
  );
}
