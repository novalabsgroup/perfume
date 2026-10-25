"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Web fonts change text heights, which moves every trigger below them. */
export default function RefreshOnFonts() {
  useEffect(() => {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, []);
  return null;
}
