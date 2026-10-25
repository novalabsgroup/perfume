"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cart } from "@/lib/cart";
import { bottleImage, formatPrice, products } from "@/lib/products";
import { readPreviewOrder, type PreviewOrder } from "../preview-order";

/** Confirmation screen for orders placed in preview mode (no payment taken). */
export default function PreviewConfirmation() {
  const [order, setOrder] = useState<PreviewOrder | null | undefined>(undefined);

  useEffect(() => {
    setOrder(readPreviewOrder());
    cart.clear();
  }, []);

  if (order === undefined) return null;

  if (!order) {
    return (
      <>
        <span className="eyebrow">Order confirmed</span>
        <h1 className="display thanks__title">Thank you. Your bottles are being packed.</h1>
      </>
    );
  }

  const firstName = order.name.split(" ")[0];
  return (
    <>
      <span className="eyebrow tabular">Order {order.number}</span>
      <h1 className="display thanks__title">
        Thank you{firstName ? `, ${firstName}` : ""}. Your bottles are being packed.
      </h1>
      <p className="lede">
        A confirmation is on its way to <strong>{order.email}</strong>. Orders ship within two business days.
      </p>

      <div className="thanks__order">
        <ul>
          {order.lines.map(({ id, qty }) => {
            const product = products.find((p) => p.id === id);
            if (!product) return null;
            return (
              <li className="co-line" key={id}>
                <div className="co-line__img" style={{ "--a": product.bg[0], "--b": product.bg[1] } as React.CSSProperties}>
                  <Image src={bottleImage(id)} alt="" width={64} height={96} />
                  <span className="co-line__qty tabular">{qty}</span>
                </div>
                <div>
                  <div className="co-line__name">{product.name}</div>
                  <div className="co-line__sub">No. {product.number} · 50 ml</div>
                </div>
                <span className="tabular">{formatPrice(product.price * qty)}</span>
              </li>
            );
          })}
        </ul>
        <dl className="co-totals">
          <div>
            <dt>Shipping to</dt>
            <dd>{order.address}</dd>
          </div>
          <div>
            <dt>Shipping</dt>
            <dd className="tabular">{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</dd>
          </div>
          <div className="co-totals__grand">
            <dt>Total</dt>
            <dd className="tabular">{formatPrice(order.subtotal + order.shipping)}</dd>
          </div>
        </dl>
      </div>
      <p className="co-preview-note">Preview mode: no payment was taken.</p>
    </>
  );
}
