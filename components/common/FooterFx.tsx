"use client";

import { useRef } from "react";
import { useScrollTrigger } from "@/hooks/useScrollTrigger";
import { SplitText } from "@/lib/gsap";
import { dropHiddenBreaks } from "@/lib/utils";
import { collectBorderLines } from "@/components/sections/archive/drawLines";

/**
 * Footer animations: borders draw in, text rises line by line, the photo opens,
 * links step in and the big wordmark climbs up with the scroll.
 * Elements opt in with data-ffx="...".
 */
export default function FooterFx() {
  const ref = useRef<HTMLSpanElement>(null);

  useScrollTrigger((gsap) => {
    const footer = ref.current?.closest("footer");
    if (!footer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const all = (sel: string) => Array.from(footer.querySelectorAll<HTMLElement>(sel));
    const once = (trigger: Element) => ({ trigger, start: "top 92%", once: true });
    const cleanups: (() => void)[] = [];

    /* borders */
    const borders = collectBorderLines(footer, true);
    cleanups.push(borders.restore);
    [...borders.h, ...borders.v].forEach((line) =>
      gsap.to(line, { scaleX: 1, scaleY: 1, duration: 1.5, ease: "power3.inOut", scrollTrigger: once(line.parentElement!) }),
    );

    /* photo opens from its centre line */
    all('[data-ffx="box"] [data-reveal="media"], [data-ffx="box"] img').slice(0, 1).forEach((el) =>
      gsap.fromTo(
        el,
        { clipPath: "inset(50% 0% 50% 0%)", scale: 1.2 },
        { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.6, ease: "power4.inOut", scrollTrigger: once(el) },
      ),
    );

    /* heading + copy, line by line */
    const texts = all('[data-ffx="text"]');
    cleanups.push(dropHiddenBreaks(texts));
    texts.forEach((el, i) => {
      const split = SplitText.create(el, { type: "lines", mask: "lines" });
      cleanups.push(() => split.revert());
      gsap.from(split.lines, {
        yPercent: 115,
        duration: 1.2,
        ease: "power4.out",
        stagger: 0.08,
        delay: 0.2 + i * 0.1,
        scrollTrigger: once(el),
      });
    });

    /* socials, contact details, copyright */
    all('[data-ffx="rise"]').forEach((el) =>
      gsap.from(el.children, {
        y: 40,
        autoAlpha: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.09,
        scrollTrigger: { trigger: el, start: "top 96%", once: true },
      }),
    );

    /* wordmark climbs out of its box as you reach the end of the page */
    all('[data-ffx="mark"]').forEach((el) =>
      gsap.fromTo(
        el.firstElementChild,
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: 1 } },
      ),
    );

    // runs when gsap reverts; reversed so the splits are undone before the markup
    return () => cleanups.reverse().forEach((fn) => fn());
  });

  return <span ref={ref} hidden />;
}
