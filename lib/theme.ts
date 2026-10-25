import { gsap } from "gsap";

export type Theme = { a: string; b: string; accent: string; particles: string };

/**
 * One mutable theme object is the source of truth for the page colour.
 * GSAP tweens it, CSS variables mirror it, and the canvases read it every frame.
 */
export const theme: Theme = {
  a: "#7a3410",
  b: "#120806",
  accent: "#f0a24a",
  particles: "#f3c27a",
};

export const themes = {
  hero: { a: "#8a3b12", b: "#140806", accent: "#f0a24a", particles: "#f3c27a" },
  spray: { a: "#2a140b", b: "#0b0605", accent: "#f0c27a", particles: "#e9c98f" },
  top: { a: "#2f5a16", b: "#0c1a07", accent: "#c9e86a", particles: "#d7f27e" },
  heart: { a: "#8c1230", b: "#24040d", accent: "#ff6b8a", particles: "#ff9db0" },
  base: { a: "#120d0b", b: "#040303", accent: "#ff8a3d", particles: "#ffb070" },
  products: { a: "#141a24", b: "#07090d", accent: "#ff4b5c", particles: "#9fb2cc" },
  atelier: { a: "#efe6d8", b: "#e2d6c3", accent: "#8a3b12", particles: "#b58b5a" },
  contact: { a: "#14100d", b: "#070504", accent: "#e6c27a", particles: "#e6c27a" },
} satisfies Record<string, Theme>;

const apply = () => {
  const root = document.documentElement.style;
  root.setProperty("--bg-a", theme.a);
  root.setProperty("--bg-b", theme.b);
  root.setProperty("--accent", theme.accent);
};

export function setTheme(next: Theme, duration = 1.1) {
  gsap.to(theme, { ...next, duration, ease: "power2.inOut", overwrite: true, onUpdate: apply });
}

export function applyThemeNow(next: Theme) {
  Object.assign(theme, next);
  apply();
}
