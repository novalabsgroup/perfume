export type Product = {
  id: string;
  number: string;
  name: string;
  family: string;
  description: string;
  notes: { top: string; heart: string; base: string };
  longevityHours: number;
  longevityLabel: string;
  price: number;
  remaining: number;
  /** Page background gradient while this scent is on stage. */
  bg: [string, string];
  /** Glow under the pedestal and UI accents. */
  accent: string;
};

export const BATCH_SIZE = 200;

export const products: Product[] = [
  {
    id: "dried-rose",
    number: "214",
    name: "Dried Rose",
    family: "Floral, Spiced",
    description: "Not a sweet rose. Dry, spiced and faintly smoky.",
    notes: { top: "Pink pepper, saffron", heart: "Damask rose, orris", base: "Patchouli, amber" },
    longevityHours: 6,
    longevityLabel: "6 hours",
    price: 165,
    remaining: 112,
    bg: ["#a3172a", "#2b050c"],
    accent: "#ff3b4f",
  },
  {
    id: "citrus-grove",
    number: "102",
    name: "Citrus Grove",
    family: "Fresh, Citrus",
    description: "Fresh, green, a little bitter. Made for daytime: it stays close to the skin instead of filling the room.",
    notes: { top: "Bergamot, lemon peel", heart: "Neroli, orange blossom", base: "Vetiver, white musk" },
    longevityHours: 4,
    longevityLabel: "4 hours",
    price: 145,
    remaining: 38,
    bg: ["#a2b928", "#22340b"],
    accent: "#e9d23a",
  },
  {
    id: "salt-and-fig",
    number: "027",
    name: "Salt & Fig",
    family: "Green, Salty",
    description: "Cool, green and faintly salty, like skin fresh out of the sea. Made for summer.",
    notes: { top: "Fig leaf, sea salt", heart: "Fig milk, jasmine", base: "White musk, driftwood" },
    longevityHours: 5,
    longevityLabel: "5 hours",
    price: 155,
    remaining: 9,
    bg: ["#22b38f", "#06302b"],
    accent: "#3cf0b8",
  },
  {
    id: "cedar-road",
    number: "311",
    name: "Cedar Road",
    family: "Dry, Woody",
    description: "Dry wood and cold air. A walk through a pine forest the morning after rain.",
    notes: { top: "Cardamom, juniper", heart: "Atlas cedar, vetiver", base: "Leather, smoked birch" },
    longevityHours: 7,
    longevityLabel: "7 hours",
    price: 170,
    remaining: 71,
    bg: ["#7c9db1", "#141f27"],
    accent: "#a9d6f2",
  },
  {
    id: "night-amber",
    number: "408",
    name: "Night Amber",
    family: "Amber, Resinous",
    description: "Warm resin and dark honey. Made for long evenings, and still there the morning after.",
    notes: { top: "Black pepper, plum", heart: "Labdanum, benzoin", base: "Amber, oud, vanilla" },
    longevityHours: 8,
    longevityLabel: "8+ hours",
    price: 185,
    remaining: 64,
    bg: ["#a8431a", "#1a0905"],
    accent: "#ff7a2e",
  },
];

/** Studio photograph of the bottle on its pedestal, transparent background. */
export const bottleImage = (id: string) => `/media/bottles/${id}.webp`;

export const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
