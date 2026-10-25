"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setTheme, themes, type Theme } from "@/lib/theme";

type Note = {
  key: string;
  window: string;
  title: string;
  body: string;
  tags: string[];
  time: string;
  minutes: number;
  theme: Theme;
  archBg: string;
  image: { src: string; alt: string };
};

const NOTES: Note[] = [
  {
    key: "top",
    window: "The first 15 minutes",
    title: "Top note",
    body: "The first thing you smell when you spray. Bright, but it doesn't last: bergamot, lemon peel and pink pepper fade within fifteen minutes.",
    tags: ["Bergamot", "Lemon peel", "Pink pepper"],
    time: "00:15",
    minutes: 15,
    theme: themes.top,
    archBg: "#0d1c07",
    image: { src: "/media/notes/citrus.webp", alt: "Lime slices and a curl of peel suspended in mid-air" },
  },
  {
    key: "heart",
    window: "Minute 15 to hour 4",
    title: "Heart note",
    body: "Now the real character comes through. This is what you, and everyone near you, will smell for most of the day: rose, orris and saffron.",
    tags: ["Rose", "Orris", "Saffron"],
    time: "04:00",
    minutes: 240,
    theme: themes.heart,
    archBg: "#16030a",
    image: { src: "/media/notes/rose.webp", alt: "A deep crimson damask rose with loose petals" },
  },
  {
    key: "base",
    window: "Hour 4 to hour 8",
    title: "Base note",
    body: "What's left on your skin at the end of the day. Cedar, amber and musk evaporate slowly. It's what someone notices in the evening, and what you find on your coat the next morning.",
    tags: ["Cedar", "Amber", "Musk"],
    time: "08:00",
    minutes: 480,
    theme: themes.base,
    archBg: "#000",
    image: { src: "/media/notes/embers.webp", alt: "Burning cedar wood with glowing embers and smoke" },
  },
];

export default function Notes() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.to(el.children, {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          stagger: 0.1,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 78%", toggleActions: "play none none reverse" },
        });
      });

      ScrollTrigger.create({
        trigger: ".notes-intro",
        start: "top 55%",
        end: "bottom 45%",
        onToggle: (self) => self.isActive && setTheme(themes.spray),
      });

      gsap.utils.toArray<HTMLElement>(".note").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 45%",
          onToggle: (self) => self.isActive && setTheme(NOTES[i].theme),
        });
        gsap.fromTo(
          el.querySelector(".note__time"),
          { yPercent: 30, opacity: 0 },
          {
            yPercent: -10,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 20%", scrub: true },
          },
        );
        gsap.fromTo(
          el.querySelector(".arch__media"),
          { yPercent: -8 },
          { yPercent: 8, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.fromTo(
          el.querySelector(".arch"),
          { clipPath: "inset(100% 0% 0% 0% round 999px 999px 26px 26px)", y: 60 },
          {
            clipPath: "inset(0% 0% 0% 0% round 999px 999px 26px 26px)",
            y: 0,
            duration: 1.6,
            ease: "power3.inOut",
            scrollTrigger: { trigger: el, start: "top 70%", toggleActions: "play none none reverse" },
          },
        );
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="notes" ref={root}>
      <div className="notes-intro" data-clock="0">
        <div data-reveal>
          <span className="eyebrow">Notes · How a scent unfolds</span>
          <h2 className="display">A perfume isn&rsquo;t one smell. It changes three times.</h2>
        </div>
      </div>

      {NOTES.map(({ key, window, title, body, tags, time, minutes, archBg, image }) => (
        <article key={key} className={`note note--${key}`} data-clock={minutes}>
          <div className="note__copy" data-reveal>
            <span className="eyebrow">{window}</span>
            <h3 className="display note__title">{title}</h3>
            <p className="lede">{body}</p>
            <ul className="note__tags">
              {tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div className="arch" style={{ background: archBg }}>
            <div className="arch__media">
              <Image src={image.src} alt={image.alt} fill sizes="(max-width: 900px) 78vw, 30vw" className="arch__img" />
            </div>
          </div>
          <span className="note__time tabular" aria-hidden="true">
            {time}
          </span>
        </article>
      ))}
    </section>
  );
}
