import { products, type Product } from "./products";

/** Countries we ship to (ISO codes). Stripe rejects sanctioned regions, so the list is explicit. */
export const SHIP_TO = [
  ["US", "United States"], ["CA", "Canada"], ["GB", "United Kingdom"], ["IE", "Ireland"], ["FR", "France"],
  ["DE", "Germany"], ["NL", "Netherlands"], ["BE", "Belgium"], ["LU", "Luxembourg"], ["ES", "Spain"],
  ["PT", "Portugal"], ["IT", "Italy"], ["AT", "Austria"], ["CH", "Switzerland"], ["SE", "Sweden"],
  ["DK", "Denmark"], ["NO", "Norway"], ["FI", "Finland"], ["PL", "Poland"], ["CZ", "Czechia"],
  ["GR", "Greece"], ["AU", "Australia"], ["NZ", "New Zealand"], ["JP", "Japan"], ["SG", "Singapore"],
  ["AE", "United Arab Emirates"], ["SA", "Saudi Arabia"], ["QA", "Qatar"], ["KW", "Kuwait"], ["BH", "Bahrain"],
  ["OM", "Oman"], ["JO", "Jordan"], ["LB", "Lebanon"], ["TR", "Türkiye"], ["EG", "Egypt"], ["MA", "Morocco"],
] as const;

export type ShipCountry = (typeof SHIP_TO)[number][0];

export const FREE_SHIPPING_OVER = 250;
export const SHIPPING_FLAT = 12;
/** Per-scent cap for one order, so a single basket can't empty a 200-bottle batch. */
export const MAX_PER_SCENT = 6;

export type CartLine = { id: string; qty: number };
export type PricedLine = { product: Product; qty: number };

/**
 * Turns client-sent lines into trusted ones: unknown ids are dropped,
 * quantities are whole numbers clamped to stock and the per-order cap,
 * and prices always come from the catalogue, never from the client.
 */
export function priceLines(lines: unknown): PricedLine[] {
  if (!Array.isArray(lines)) return [];
  const merged = new Map<string, number>();
  for (const line of lines) {
    if (!line || typeof line !== "object") continue;
    const { id, qty } = line as { id?: unknown; qty?: unknown };
    const n = Math.floor(Number(qty));
    if (typeof id !== "string" || !Number.isFinite(n) || n < 1) continue;
    merged.set(id, (merged.get(id) ?? 0) + n);
  }
  const priced: PricedLine[] = [];
  for (const [id, qty] of merged) {
    const product = products.find((p) => p.id === id);
    if (!product) continue;
    priced.push({ product, qty: Math.min(qty, product.remaining, MAX_PER_SCENT) });
  }
  return priced.filter((l) => l.qty > 0);
}

export const subtotalOf = (lines: PricedLine[]) => lines.reduce((sum, l) => sum + l.qty * l.product.price, 0);

export const shippingFor = (subtotal: number) => (subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FLAT);
