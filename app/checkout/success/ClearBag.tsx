"use client";

import { useEffect } from "react";
import { cart } from "@/lib/cart";

/** Empties the saved bag once the order is confirmed paid. */
export default function ClearBag() {
  useEffect(() => {
    cart.clear();
  }, []);
  return null;
}
