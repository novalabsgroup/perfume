import type { Metadata } from "next";
import Link from "next/link";
import Stripe from "stripe";
import Logo from "@/components/Logo";
import ClearBag from "./ClearBag";
import PreviewConfirmation from "./PreviewConfirmation";

export const metadata: Metadata = {
  title: "Thank you — HORAE",
  robots: { index: false },
};

type Order = { email: string | null; total: number; currency: string; paid: boolean };

/** Reads the session back from Stripe, so the page only says "paid" when Stripe does. */
async function loadOrder(sessionId: string | undefined): Promise<Order | null> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !sessionId || !sessionId.startsWith("cs_")) return null;
  try {
    const session = await new Stripe(key).checkout.sessions.retrieve(sessionId);
    return {
      email: session.customer_details?.email ?? null,
      total: (session.amount_total ?? 0) / 100,
      currency: (session.currency ?? "usd").toUpperCase(),
      paid: session.payment_status === "paid",
    };
  } catch {
    return null;
  }
}

export default async function CheckoutSuccess({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; preview?: string }>;
}) {
  const { session_id, preview } = await searchParams;
  // Preview confirmations only exist while payments are switched off.
  const isPreview = Boolean(preview) && !process.env.STRIPE_SECRET_KEY;
  const order = isPreview ? null : await loadOrder(session_id);

  return (
    <main className="thanks">
      <div className="page-bg" aria-hidden="true" />
      <div className="thanks__card">
        <Link href="/" aria-label="HORAE home">
          <Logo withWordmark />
        </Link>
        {isPreview ? (
          <PreviewConfirmation />
        ) : order?.paid ? (
          <>
            <ClearBag />
            <span className="eyebrow">Order confirmed</span>
            <h1 className="display thanks__title">Thank you. Your bottles are being packed.</h1>
            <p className="lede">
              We&rsquo;ve received your payment of{" "}
              {new Intl.NumberFormat("en-US", { style: "currency", currency: order.currency }).format(order.total)}
              {order.email ? (
                <>
                  {" "}and sent a receipt to <strong>{order.email}</strong>
                </>
              ) : null}
              . Orders ship within two business days.
            </p>
          </>
        ) : (
          <>
            <span className="eyebrow">Checkout</span>
            <h1 className="display thanks__title">We couldn&rsquo;t confirm this order.</h1>
            <p className="lede">
              If you completed a payment, your receipt from Stripe is your confirmation. Otherwise your bag is still
              saved and you can try again.
            </p>
          </>
        )}
        <Link href="/#products" className="btn">
          Back to the shop <span className="btn__arrow">→</span>
        </Link>
      </div>
    </main>
  );
}
