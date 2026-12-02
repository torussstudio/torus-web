"use client";

import { useScrollTrigger } from "@/hooks/useScrollTrigger";
import { SplitText } from "@/lib/gsap";

/**
 * Scroll animations for the studio page, one idea per section. Everything is
 * tied to the scroll position (scrub) with a long catch-up, which gives the
 * slow, weighty feel. Elements opt in with data-sfx="...".
 * Text reveals, line drawing and image openings come from ArchiveReveal.
 */
const SCRUB = 1.2; // seconds the animation takes to catch up with the scroll

export default function StudioFx() {
  useScrollTrigger((gsap) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const wide = window.matchMedia("(min-width: 1280px)").matches;
    const k = wide ? 1 : 0.5; // smaller travel on phones and tablets
    const all = (sel: string, root: ParentNode = document) =>
      Array.from(root.querySelectorAll<HTMLElement>(sel));
    const scrub = (trigger: Element, start = "top bottom", end = "top 35%") => ({
      trigger,
      start,
      end,
      scrub: SCRUB,
    });

    /* hero: the heading sinks back as you leave, the video swells to full width */
    all('[data-sfx="hero-title"]').forEach((el) =>
      gsap.to(el.children, {
        y: 120 * k,
        opacity: 0.15,
        ease: "none",
        stagger: 0.05,
        scrollTrigger: scrub(el, "top top+=80", "bottom top+=80"),
      }),
    );
    all('[data-sfx="grow"]').forEach((el) =>
      gsap.fromTo(el, { scale: 0.84 }, { scale: 1, ease: "none", scrollTrigger: scrub(el, "top bottom", "top 15%") }),
    );

    /* big statements light up word by word */
    all('[data-sfx="words"]').forEach((el) => {
      const split = SplitText.create(el, { type: "words" });
      gsap.fromTo(
        split.words,
        { opacity: 0.12, y: 18 * k },
        { opacity: 1, y: 0, ease: "none", stagger: 0.1, scrollTrigger: scrub(el, "top 90%", "bottom 50%") },
      );
    });

    /* "led to" rows: the two halves arrive from opposite sides */
    all('[data-sfx="row"]').forEach((row) => {
      const from = all('[data-sfx="row-from"]', row);
      const to = wide ? all('[data-sfx="row-to"] > span', row) : all('[data-sfx="row-to"]', row);
      const st = () => scrub(row, "top bottom", "top 65%");
      gsap.fromTo(from, { x: -180 * k, opacity: 0 }, { x: 0, opacity: 1, ease: "power2.out", scrollTrigger: st() });
      // opacity / x only: the hover colour on these spans stays CSS
      gsap.fromTo(to, { x: 180 * k, opacity: 0 }, { x: 0, opacity: 1, ease: "power2.out", scrollTrigger: st() });
    });

    all('[data-sfx="grow-x"]').forEach((el) =>
      gsap.fromTo(el, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, ease: "none", scrollTrigger: scrub(el, "top 95%", "top 50%") }),
    );

    /* overlapping circles roll together */
    all('[data-sfx="circles"]').forEach((el) => {
      const dots = Array.from(el.children);
      gsap.fromTo(
        dots,
        { x: (i: number) => (i - (dots.length - 1) / 2) * 120 * k, scale: 0.3, opacity: 0 },
        { x: 0, scale: 1, opacity: 1, ease: "power2.out", scrollTrigger: scrub(el.parentElement ?? el, "top 90%", "top 30%") },
      );
    });

    /* photo carousel: cards rise in a wave */
    all('[data-fx="spaces"]').forEach((section) =>
      all("figure", section).forEach((fig, i) =>
        gsap.fromTo(
          fig,
          { y: (140 + (i % 4) * 70) * k, rotation: (i % 2 ? 3 : -3) * k },
          { y: 0, rotation: 0, ease: "power1.out", scrollTrigger: scrub(section, "top bottom", "top 20%") },
        ),
      ),
    );

    /* photos drift slower than the page */
    all('[data-sfx="float"]').forEach((el) =>
      gsap.fromTo(
        el,
        { y: 110 * k },
        { y: -50 * k, ease: "none", scrollTrigger: scrub(el.parentElement ?? el, "top bottom", "bottom top") },
      ),
    );

    /* team photo: parallax inside its frame */
    all('[data-sfx="parallax"]').forEach((el) =>
      gsap.fromTo(
        el,
        { yPercent: -9, scale: 1.2 },
        { yPercent: 9, scale: 1.2, ease: "none", scrollTrigger: scrub(el.parentElement ?? el, "top bottom", "bottom top") },
      ),
    );

    /* orbit: rings open outwards from Palakkad, then the places appear.
       The rings are centred with the CSS translate property, so only the
       separate CSS scale property is written here. */
    const rings: HTMLElement[] = [];
    all('[data-sfx="orbit"]').forEach((orbit) => {
      const own = all('[data-sfx="ring"]', orbit).reverse();
      rings.push(...own);
      const state = own.map(() => ({ v: 0 }));
      const paint = () =>
        own.forEach((ring, i) => {
          ring.style.scale = String(0.2 + 0.8 * state[i].v);
          ring.style.opacity = String(state[i].v);
        });
      paint();
      const tl = gsap.timeline({ scrollTrigger: scrub(orbit, "top 90%", "center 50%") });
      tl.to(state, { v: 1, ease: "power2.out", stagger: 0.15, onUpdate: paint });
      tl.fromTo(all('[data-sfx="spot"] > span', orbit), { opacity: 0 }, { opacity: 1, stagger: 0.08, duration: 0.3 }, "-=0.3");
    });

    /* timeline rule draws down as you read */
    all('[data-sfx="grow-y"]').forEach((el) =>
      gsap.fromTo(
        el,
        { scaleY: 0, transformOrigin: "50% 0%" },
        { scaleY: 1, ease: "none", scrollTrigger: scrub(el, "top 75%", "bottom 75%") },
      ),
    );

    /* closing block comes forward */
    all('[data-sfx="closing"]').forEach((el) =>
      gsap.fromTo(
        el,
        { scale: 0.82, y: 90 * k },
        { scale: 1, y: 0, ease: "power1.out", scrollTrigger: scrub(el, "top bottom", "bottom 85%") },
      ),
    );

    return () => {
      rings.forEach((ring) => {
        ring.style.removeProperty("scale");
        ring.style.removeProperty("opacity");
      });
    };
  });

  return null;
}
