"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { useCart } from "@/lib/cart";
import { FREE_SHIPPING_OVER, SHIP_TO, priceLines, shippingFor, subtotalOf } from "@/lib/checkout";
import { bottleImage, formatPrice } from "@/lib/products";
import { savePreviewOrder } from "./preview-order";

export default function CheckoutPreview() {
  const router = useRouter();
  const { lines } = useCart();
  // The bag lives in localStorage, so wait for the client before deciding it's empty.
  const [ready, setReady] = useState(false);
  const [placing, setPlacing] = useState(false);
  useEffect(() => setReady(true), []);

  const items = priceLines(lines);
  const subtotal = subtotalOf(items);
  const shipping = shippingFor(subtotal);

  function placeOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();
    const country = SHIP_TO.find(([code]) => code === get("country"))?.[1] ?? "";
    setPlacing(true);
    savePreviewOrder({
      number: `HR-${Math.floor(10000 + Math.random() * 90000)}`,
      email: get("email"),
      name: `${get("firstName")} ${get("lastName")}`.trim(),
      address: [get("address"), get("apartment"), `${get("postal")} ${get("city")}`.trim(), country].filter(Boolean).join(", "),
      lines: items.map(({ product, qty }) => ({ id: product.id, qty })),
      subtotal,
      shipping,
    });
    router.push("/checkout/success?preview=1");
  }

  return (
    <main className="checkout">
      <div className="page-bg" aria-hidden="true" />
      <header className="checkout__head">
        <Link href="/" aria-label="HORAE home">
          <Logo withWordmark />
        </Link>
        <Link href="/#products" className="checkout__back">
          ← Continue shopping
        </Link>
      </header>

      {!ready ? null : items.length === 0 ? (
        <div className="checkout__empty">
          <h1 className="display">Your bag is empty.</h1>
          <Link href="/#products" className="btn">
            Back to the shop <span className="btn__arrow">→</span>
          </Link>
        </div>
      ) : (
        <div className="checkout__grid">
          <form className="checkout__form" onSubmit={placeOrder}>
            <h1 className="display checkout__title">Checkout</h1>

            <fieldset className="co-section">
              <legend className="eyebrow">Contact</legend>
              <label className="field">
                <span>Email</span>
                <input name="email" type="email" autoComplete="email" required />
              </label>
              <label className="field">
                <span>
                  Phone <em>optional</em>
                </span>
                <input name="phone" type="tel" autoComplete="tel" />
              </label>
            </fieldset>

            <fieldset className="co-section">
              <legend className="eyebrow">Shipping address</legend>
              <div className="field-row">
                <label className="field">
                  <span>First name</span>
                  <input name="firstName" autoComplete="given-name" required />
                </label>
                <label className="field">
                  <span>Last name</span>
                  <input name="lastName" autoComplete="family-name" required />
                </label>
              </div>
              <label className="field">
                <span>Address</span>
                <input name="address" autoComplete="address-line1" required />
              </label>
              <label className="field">
                <span>
                  Apartment, suite <em>optional</em>
                </span>
                <input name="apartment" autoComplete="address-line2" />
              </label>
              <div className="field-row field-row--3">
                <label className="field">
                  <span>City</span>
                  <input name="city" autoComplete="address-level2" required />
                </label>
                <label className="field">
                  <span>Postal code</span>
                  <input name="postal" autoComplete="postal-code" required />
                </label>
                <label className="field">
                  <span>Country</span>
                  <select name="country" autoComplete="country" defaultValue="AE" required>
                    {SHIP_TO.map(([code, name]) => (
                      <option key={code} value={code}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </fieldset>

            <fieldset className="co-section">
              <legend className="eyebrow">Delivery</legend>
              <div className="co-option is-selected">
                <span className="co-option__dot" aria-hidden="true" />
                <div>
                  <strong>Standard</strong>
                  <span>3–7 business days, tracked</span>
                </div>
                <span className="tabular">{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
              </div>
            </fieldset>

            <fieldset className="co-section">
              <legend className="eyebrow">Payment</legend>
              <div className="co-pay">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <rect x="4" y="10" width="16" height="10" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>
                <div>
                  <strong>Secure card payment by Stripe</strong>
                  <span>
                    Visa, Mastercard, Amex, Apple Pay and Google Pay. Card details are entered on Stripe&rsquo;s page and
                    never touch our servers.
                  </span>
                </div>
              </div>
              <p className="co-preview-note">Preview mode: placing this order takes no payment.</p>
            </fieldset>

            <button className="btn btn--solid co-submit" type="submit" disabled={placing}>
              {placing ? "Placing order…" : `Place order · ${formatPrice(subtotal + shipping)}`}
            </button>
          </form>

          <aside className="co-summary" aria-label="Order summary">
            <h2 className="eyebrow">Order summary</h2>
            <ul>
              {items.map(({ product, qty }) => (
                <li className="co-line" key={product.id}>
                  <div
                    className="co-line__img"
                    style={{ "--a": product.bg[0], "--b": product.bg[1] } as React.CSSProperties}
                  >
                    <Image src={bottleImage(product.id)} alt="" width={64} height={96} />
                    <span className="co-line__qty tabular">{qty}</span>
                  </div>
                  <div>
                    <div className="co-line__name">{product.name}</div>
                    <div className="co-line__sub">
                      No. {product.number} · Eau de Parfum · 50 ml
                    </div>
                  </div>
                  <span className="tabular">{formatPrice(product.price * qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="co-totals">
              <div>
                <dt>Subtotal</dt>
                <dd className="tabular">{formatPrice(subtotal)}</dd>
              </div>
              <div>
                <dt>Shipping</dt>
                <dd className="tabular">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
              </div>
              <div className="co-totals__grand">
                <dt>Total</dt>
                <dd className="tabular">{formatPrice(subtotal + shipping)}</dd>
              </div>
            </dl>
            {shipping > 0 && (
              <p className="co-hint">Add {formatPrice(FREE_SHIPPING_OVER - subtotal)} more for free shipping.</p>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
