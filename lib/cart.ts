"use client";

import { useSyncExternalStore } from "react";
import { MAX_PER_SCENT, type CartLine } from "./checkout";
import { products } from "./products";

export type { CartLine };

type CartState = { lines: CartLine[]; open: boolean };

const STORAGE_KEY = "horae-bag";

/** Most a visitor can put in the bag for one scent: stock left, capped per order. */
export const maxQty = (id: string) => Math.min(products.find((p) => p.id === id)?.remaining ?? 0, MAX_PER_SCENT);

// The bag survives a reload or a trip to the payment page and back. Storage can be
// unavailable (private mode, blocked site data), so every access is guarded.
function load(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((l): l is CartLine => typeof l?.id === "string" && Number.isInteger(l?.qty))
      .map((l) => ({ id: l.id, qty: Math.min(l.qty, maxQty(l.id)) }))
      .filter((l) => l.qty > 0);
  } catch {
    return [];
  }
}

function save(lines: CartLine[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Not persisted; the bag still works for this visit.
  }
}

let state: CartState = { lines: load(), open: false };
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

const set = (next: Partial<CartState>) => {
  state = { ...state, ...next };
  if (next.lines) save(state.lines);
  emit();
};

export const cart = {
  add(id: string) {
    const existing = state.lines.find((l) => l.id === id);
    const lines = existing
      ? state.lines.map((l) => (l.id === id ? { ...l, qty: Math.min(l.qty + 1, maxQty(id)) } : l))
      : [...state.lines, { id, qty: 1 }];
    set({ lines, open: true });
  },
  change(id: string, delta: number) {
    const lines = state.lines
      .map((l) => (l.id === id ? { ...l, qty: Math.min(l.qty + delta, maxQty(id)) } : l))
      .filter((l) => l.qty > 0);
    set({ lines });
  },
  clear() {
    set({ lines: [] });
  },
  setOpen(open: boolean) {
    set({ open });
  },
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const serverState: CartState = { lines: [], open: false };

export function useCart() {
  return useSyncExternalStore(subscribe, () => state, () => serverState);
}
