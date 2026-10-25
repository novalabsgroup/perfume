"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Logo from "@/components/Logo";
import { setTheme, themes } from "@/lib/theme";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 55%",
        // Past the page end, so the trigger is still active at maximum scroll.
        end: "bottom top",
        onToggle: (self) => self.isActive && setTheme(themes.contact),
      });
      gsap.from(".contact__grid > * > *", {
        opacity: 0,
        y: 36,
        filter: "blur(8px)",
        stagger: 0.08,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 70%", toggleActions: "play none none reverse" },
      });
      gsap.from(".footer__word", {
        yPercent: 40,
        opacity: 0,
        duration: 1.6,
        ease: "power3.out",
        scrollTrigger: { trigger: ".footer__word", start: "top 95%", toggleActions: "play none none reverse" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="contact" ref={root} className="contact">
      <div className="contact__grid">
        <div>
          <span className="eyebrow">Contact</span>
          <h2 className="display contact__title">Hear first when a new batch is poured.</h2>
          {done ? (
            <p className="signup__done">Thank you. We&rsquo;ll write once, when the next batch is ready.</p>
          ) : (
            <form
              className="signup"
              onSubmit={(e) => {
                e.preventDefault();
                if (email.includes("@")) setDone(true);
              }}
            >
              <input
                type="email"
                required
                placeholder="Your email address"
                aria-label="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button className="btn btn--solid" type="submit">
                Notify me
              </button>
            </form>
          )}
        </div>
        <div className="contact__cols">
          <div>
            <h3 className="eyebrow">Atelier</h3>
            <p>Visits by appointment</p>
            <p>Tuesday to Saturday, 11:00–18:00</p>
            <a href="mailto:atelier@horae.studio">atelier@horae.studio</a>
          </div>
          <div>
            <h3 className="eyebrow">Elsewhere</h3>
            <a href="#">Instagram</a>
            <a href="#">Journal</a>
            <a href="#">Shipping &amp; returns</a>
            <a href="#">Ingredients</a>
          </div>
        </div>
      </div>

      <p className="footer__word" aria-hidden="true">
        HORAE
      </p>

      <footer className="footer">
        <Logo withWordmark />
        <span>
          © {new Date().getFullYear()} HORAE Atelier de Parfum. Made in small batches.
          <span className="footer__sponsor">
            Sponsored by{" "}
            <a href="https://novalabsgroup.art/" target="_blank" rel="noopener">
              Nova Labs Group
            </a>
          </span>
        </span>
        <span>All scents 50 ml · Eau de Parfum</span>
      </footer>
    </section>
  );
}
