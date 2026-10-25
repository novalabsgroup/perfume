import { NextResponse } from "next/server";
import Stripe from "stripe";
import { SHIP_TO, priceLines, shippingFor, subtotalOf } from "@/lib/checkout";
import { bottleImage } from "@/lib/products";

export const runtime = "nodejs";

const ALLOWED_COUNTRIES = SHIP_TO.map(
  ([code]) => code,
) as Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[];

/**
 * Creates a Stripe Checkout session from the bag and returns its URL.
 * Stripe's hosted page collects the email, shipping address and payment.
 *
 * Without STRIPE_SECRET_KEY the site runs in preview mode: the bag goes to
 * /checkout, a walkthrough of the order screens that takes no payment.
 */
export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;

  let body: { lines?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const lines = priceLines(body.lines);
  if (lines.length === 0) {
    return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  }

  if (!key) return NextResponse.json({ url: "/checkout", preview: true });

  const subtotal = subtotalOf(lines);
  const shipping = shippingFor(subtotal);
  const origin = process.env.SITE_URL ?? new URL(req.url).origin;
  // Stripe fetches product images itself, so only send them when the site is publicly reachable.
  const publicImages = origin.startsWith("https://");

  try {
    const stripe = new Stripe(key);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lines.map(({ product, qty }) => ({
        quantity: qty,
        price_data: {
          currency: "usd",
          unit_amount: product.price * 100,
          product_data: {
            name: `${product.name} — Eau de Parfum, 50 ml`,
            description: `No. ${product.number} · ${product.family}`,
            images: publicImages ? [`${origin}${bottleImage(product.id)}`] : undefined,
            metadata: { id: product.id },
          },
        },
      })),
      shipping_address_collection: { allowed_countries: ALLOWED_COUNTRIES },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: shipping === 0 ? "Free shipping" : "Standard shipping",
            fixed_amount: { amount: shipping * 100, currency: "usd" },
            delivery_estimate: {
              minimum: { unit: "business_day", value: 3 },
              maximum: { unit: "business_day", value: 7 },
            },
          },
        },
      ],
      phone_number_collection: { enabled: true },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?checkout=cancelled`,
      metadata: { lines: lines.map((l) => `${l.product.id}:${l.qty}`).join(",") },
    });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    // Details stay in the server log; customers get a plain message, never key or config errors.
    console.error("[checkout]", err instanceof Stripe.errors.StripeError ? `${err.type}: ${err.message}` : err);
    return NextResponse.json({ error: "We couldn't start checkout. Please try again in a moment." }, { status: 502 });
  }
}
