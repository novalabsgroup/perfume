import type { Metadata } from "next";
import { redirect } from "next/navigation";
import CheckoutPreview from "./CheckoutPreview";

// Read STRIPE_SECRET_KEY per request, so adding the key later takes effect without a rebuild.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout — HORAE",
  robots: { index: false },
};

/**
 * Preview checkout, used while no Stripe key is configured. Once
 * STRIPE_SECRET_KEY is set, the bag goes straight to Stripe and this page
 * just sends people back to the shop.
 */
export default function CheckoutPage() {
  if (process.env.STRIPE_SECRET_KEY) redirect("/#products");
  return <CheckoutPreview />;
}
