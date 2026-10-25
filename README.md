# HORAE — Atelier de Parfum

A scroll-driven perfume site. Scrolling is time on skin: the clock in the nav runs from `00:00` to `08:00` while the page walks through the spray, the top, heart and base notes, the collection and the shop.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Stack

- **Next.js 15** (App Router) + **TypeScript**
- **Photography** generated with Higgsfield (GPT Image 2.5, 4K, transparent background) in `public/media/`: five bottles made from one master shot so they share the same angle and light, an uncapped shot of each, and three ingredient photos for the notes
- **React Three Fiber / three.js**: each bottle is its uncapped photo with the cap cut out of the capped photo laid back on top, on camera-facing planes, so caps can lift and close and the spray particles leave the real nozzle
  - Hero: a carousel of four on an elliptical ring, all on one floor (front bottle, one either side, the fourth hidden behind). Scrolling turns each one to the front, where it opens and closes its cap. The ring then comes full circle to Dried Rose, which takes the stage, uncaps and sprays (timing in `lib/hero-timeline.ts`)
  - Draw order of the photo layers is set explicitly (`PhotoBottle.setOrder`): automatic depth sorting of the overlapping transparent planes flips when the camera tilts
  - Keep scroll handlers off React state for anything inside a `<View>`: a re-render of the 3D subtree mid-scroll costs ~60 ms (the hero caption is written to the DOM directly, and both scenes are memoised). Bottle textures are uploaded at load (`gl.initTexture`) so a hidden bottle doesn't stall the frame it first appears
  - Collection: each scent arrives, opens, sprays mist in its own colour, closes and hands over to the next (`lib/collection-timeline.ts`)
- **GSAP ScrollTrigger** for pinning and scrubbing, **Lenis** for smooth scroll
- Fonts: Fraunces (display) + Inter (UI) through `next/font`

## Structure

```
app/                  layout, page, global styles, favicon
components/
  sections/           Hero, Notes, Collection, Products, Atelier, Contact
  three/              GLCanvas (shared WebGL canvas), HeroScene, CollectionScene,
                      PhotoBottle, Spray, bottle-geometry (measured from the photos)
scripts/
  prepare-bottles.mjs measures the photos and writes caps, uncapped WebPs and bottle-geometry.ts
  Nav, BagDrawer, Ambient (bokeh), CursorSmoke, SmoothScroll
lib/
  products.ts         the five scents: copy, notes, colours, price, stock
  theme.ts            section colour themes (tweened, mirrored to CSS vars)
  scroll-state.ts     scroll progress shared between GSAP and three.js
  cart.ts             tiny client-side bag store
reference/            frames from the original video
```

To edit a scent's copy, colours, price or remaining stock, change `lib/products.ts`. The bottle photos live in `public/media/bottles/<id>.webp`; the name on each label is part of the photo, so renaming a scent means generating a new image.

If you regenerate any bottle photo (capped `<id>.png` and uncapped `<id>-open.png`), rerun `scripts/prepare-bottles.mjs` on the source PNGs. It re-measures the pedestal line, cap crop, nozzle position and uncapped alignment, and rewrites the assets and `components/three/bottle-geometry.ts`. It needs an ffmpeg binary with libwebp.

## Payments (Stripe Checkout)

The bag's **Checkout** button posts the bag to `app/api/checkout/route.ts`, which re-prices every line from `lib/products.ts` (client prices are never trusted, quantities are capped by stock and `MAX_PER_SCENT`), creates a Stripe Checkout session and redirects to Stripe's hosted page. Stripe collects email, phone, shipping address and payment. Shipping is free over $250, otherwise a flat rate (`lib/checkout.ts`). After paying, customers land on `/checkout/success`, which reads the session back from Stripe before showing "Order confirmed" and empties the bag. Cancelling returns to the site with the bag intact (it's kept in `localStorage`).

To switch it on:

1. Create a Stripe account and copy the **secret key** (Dashboard → Developers → API keys).
2. Copy `.env.local.example` to `.env.local` and set `STRIPE_SECRET_KEY` (start with the `sk_test_…` key; pay with card `4242 4242 4242 4242`, any future date, any CVC).
3. Restart the server. When deployed, also set `SITE_URL` to the public address.

**Preview mode (no key):** the site runs the whole flow for demos. Checkout opens `/checkout` (contact, shipping address, delivery, payment note, order summary), and "Place order" leads to a confirmation with an order number. No payment is taken and no card details are asked for; both pages say so in small print. As soon as `STRIPE_SECRET_KEY` is set, the same button goes straight to Stripe and `/checkout` redirects back to the shop.

Still to do before selling for real: a Stripe webhook (`checkout.session.completed`) to record orders and decrement stock, because `remaining` in `lib/products.ts` is static.

## Not wired yet

- The newsletter form is front-end only (no email backend).
- Contact details and social links are placeholders.
