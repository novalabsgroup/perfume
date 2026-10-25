"use client";

/** What the preview checkout hands to the confirmation page (kept in sessionStorage, not the URL). */
export type PreviewOrder = {
  number: string;
  email: string;
  name: string;
  address: string;
  lines: { id: string; qty: number }[];
  subtotal: number;
  shipping: number;
};

const KEY = "horae-preview-order";

export function savePreviewOrder(order: PreviewOrder) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(order));
  } catch {
    // The confirmation page falls back to a generic message.
  }
}

export function readPreviewOrder(): PreviewOrder | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as PreviewOrder) : null;
  } catch {
    return null;
  }
}
