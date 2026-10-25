"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import Logo from "./Logo";
import { scrollTo } from "./SmoothScroll";
import { cart, useCart } from "@/lib/cart";
import { lerp } from "@/lib/math";

export const SECTIONS = [
  { id: "home", label: "Home" },
  { id: "notes", label: "Notes" },
  { id: "collection", label: "Collection" },
  { id: "products", label: "Shop" },
  { id: "atelier", label: "Atelier" },
  { id: "contact", label: "Contact" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const LIGHT_SECTIONS: SectionId[] = ["atelier"];
const RING = 2 * Math.PI * 7;

/** "On skin" clock: interpolates between [data-clock] anchors as they cross the viewport centre. */
function SkinClock() {
  const time = useRef<HTMLSpanElement>(null);
  const ring = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let lastText = "";
    const update = () => {
      const anchors = Array.from(document.querySelectorAll<HTMLElement>("[data-clock]"));
      if (!anchors.length) return;
      const mid = window.innerHeight / 2;
      const pts = anchors.map((el) => {
        const r = el.getBoundingClientRect();
        return { c: r.top + r.height / 2 - mid, v: Number(el.dataset.clock) };
      });
      let minutes = pts[0].v;
      if (pts[pts.length - 1].c <= 0) minutes = pts[pts.length - 1].v;
      else {
        for (let i = 0; i < pts.length - 1; i++) {
          if (pts[i].c <= 0 && pts[i + 1].c > 0) {
            minutes = lerp(pts[i].v, pts[i + 1].v, -pts[i].c / (pts[i + 1].c - pts[i].c));
            break;
          }
        }
      }
      const m = Math.round(minutes);
      const text = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
      if (text !== lastText && time.current) {
        time.current.textContent = text;
        lastText = text;
      }
      ring.current?.setAttribute("stroke-dashoffset", String(RING * (1 - minutes / 480)));
    };
    gsap.ticker.add(update);
    return () => gsap.ticker.remove(update);
  }, []);

  return (
    <div className="clock" title="Time on skin">
      <span className="clock__label">ON SKIN</span>
      <span ref={time} className="clock__time tabular">
        00:00
      </span>
      <svg className="clock__ring" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.2" />
        <circle
          ref={ring}
          cx="9"
          cy="9"
          r="7"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.6"
          strokeDasharray={RING}
          strokeDashoffset={RING}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export default function Nav() {
  const [active, setActive] = useState<SectionId>("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const pill = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const { lines } = useCart();
  const count = lines.reduce((n, l) => n + l.qty, 0);

  // The active section is the last one whose top has passed the middle of the screen.
  // Pinned sections are measured by their pin-spacer, which spans the whole pinned scroll.
  useEffect(() => {
    let current: SectionId = "home";
    const update = () => {
      const mid = window.innerHeight / 2;
      let next: SectionId = "home";
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const box = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
        if (box.getBoundingClientRect().top <= mid) next = id;
      }
      if (next !== current) {
        current = next;
        setActive(next);
      }
    };
    gsap.ticker.add(update);
    return () => gsap.ticker.remove(update);
  }, []);

  useLayoutEffect(() => {
    const move = () => {
      const link = pill.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
      if (!link || !indicator.current) return;
      indicator.current.style.width = `${link.offsetWidth}px`;
      indicator.current.style.transform = `translateX(${link.offsetLeft}px)`;
    };
    move();
    window.addEventListener("resize", move);
    return () => window.removeEventListener("resize", move);
  }, [active]);

  const go = (id: SectionId) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollTo(`#${id}`);
  };

  return (
    <>
      <header className={`nav ${LIGHT_SECTIONS.includes(active) ? "nav--light" : ""}`}>
        <a href="#home" onClick={go("home")} aria-label="HORAE, back to top">
          <Logo withWordmark />
        </a>

        <nav className="nav__pill" ref={pill} aria-label="Sections">
          <span className="nav__indicator" ref={indicator} aria-hidden="true" />
          {SECTIONS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              data-id={id}
              className="nav__link"
              aria-current={active === id}
              onClick={go(id)}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="nav__right">
          <SkinClock />
          <button className="bag-btn" onClick={() => cart.setOpen(true)} aria-label={`Bag, ${count} items`}>
            <span className="bag-btn__label">Bag</span>
            <span className="bag-btn__count tabular">{count}</span>
          </button>
          <button className="menu-btn" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen}>
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <div className={`mobile-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        {SECTIONS.map(({ id, label }) => (
          <a key={id} href={`#${id}`} onClick={go(id)} tabIndex={menuOpen ? 0 : -1}>
            {label}
          </a>
        ))}
      </div>
    </>
  );
}
