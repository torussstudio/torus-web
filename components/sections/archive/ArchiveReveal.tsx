"use client";

import { useRef, type ReactNode } from "react";
import { useScrollTrigger } from "@/hooks/useScrollTrigger";
import { SplitText } from "@/lib/gsap";
import { dropHiddenBreaks } from "@/lib/utils";
import { collectBorderLines, type BorderLines } from "./drawLines";

/**
 * Page wrapper for the archive pages (TSA, Exult, MedTech).
 * - sets the design unit (see styles.ts), colours and font
 * - LINES   every border draws itself in as it scrolls into view
 *           (horizontal: left -> right, vertical: top -> bottom,
 *            half-capsules: wiped in left -> right)
 * - TEXT    EVERY piece of text on the page is revealed - no need to add
 *           data-reveal by hand. Plain text blocks are split into lines and each
 *           line rises out of its own mask. Flex rows / list rows / vertical
 *           labels get a group rise or a fade instead.
 * - IMAGES  each photo opens from its centre line (center split) + zoom-out,
 *           style picked with IMAGE_STYLE below
 *
 * Add  data-no-reveal  /  data-no-draw  to opt an element out.
 *
 * The home page also wraps itself in this component, but it has its own
 * scroll effects (data-fx), so there it keeps the original simple fade-up
 * and gets no line-draw / auto-tagging.
 */

const LINE_EASE = "power3.inOut";
const LINE_TIME = 1.5;
const TEXT_DELAY = 0.25; // lines start drawing first, text follows

/**
 * Image reveal style (archive pages):
 *   "shutter" - the photo opens from its centre line, top and bottom edges
 *               travel outward, photo settles from 120% -> 100%   (center split)
 *   "slide"   - wipes in left -> right (same direction as the lines drawing)
 *               while the photo itself slides in slower underneath
 *   "frame"   - a small window in the middle grows out to the full photo,
 *               photo zooms out from 135%
 */
const IMAGE_STYLE: "shutter" | "slide" | "frame" = "shutter";

/* --------- auto-tag: find every text block --------- */
const INLINE = new Set(["SPAN", "EM", "STRONG", "I", "B", "SMALL"]);
const TEXT_PARENT = new Set([
  "P", "H1", "H2", "H3", "H4", "H5", "H6", "LABEL", "FIGCAPTION", "BLOCKQUOTE",
  "SPAN", "EM", "STRONG", "I", "B", "SMALL",
]);
const NEVER = "button, svg, header, nav, script, style, noscript, [aria-hidden='true'], [data-no-reveal], [data-reveal]";

/**
 * Marks the outermost element of every text run with data-reveal (once).
 * Runs before .reveal-armed is added, so the CSS hides them from the first frame.
 */
function tagText(root: HTMLElement, skip: string): HTMLElement[] {
  const tagged: HTMLElement[] = [];
  const seen = new Set<HTMLElement>();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (!node.nodeValue?.trim()) continue;

    let el = node.parentElement;
    if (!el || el === root || el.closest(skip)) continue;

    // climb out of inline wrappers (<span> inside <p>, accent spans ...)
    while (INLINE.has(el.tagName) && el.parentElement && el.parentElement !== root && TEXT_PARENT.has(el.parentElement.tagName)) {
      el = el.parentElement;
    }
    if (seen.has(el) || el.closest("[data-reveal]") || !el.getClientRects().length) continue;

    seen.add(el);
    el.setAttribute("data-reveal", "");
    el.setAttribute("data-auto-reveal", "");
    tagged.push(el);
  }
  return tagged;
}

/** only plain horizontal text blocks get the line-by-line mask */
const canSplit = (el: HTMLElement) => {
  if (!el.matches("p, h1, h2, h3, h4, span, a, div")) return false;
  const cs = getComputedStyle(el);
  if (cs.writingMode !== "horizontal-tb") return false;
  if (!["block", "inline", "inline-block", "flow-root"].includes(cs.display)) return false;
  // nothing inside may be a flex / grid box or a non-text element
  return Array.from(el.querySelectorAll<HTMLElement>("*")).every((c) => {
    if (!c.matches("span, br, em, strong, i, b, small")) return false;
    return !/flex|grid/.test(getComputedStyle(c).display);
  });
};

export default function ArchiveReveal({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useScrollTrigger(
    (gsap, ScrollTrigger) => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;

      const root = rootRef.current;
      if (!root) return;

      // archive project pages, contact and studio get every effect. Home gets the
      // line draw and text reveal too, but leaves the blocks HomeScrollFx animates
      // (data-fx) and its images alone.
      const archive = /^\/(archive|contact|studio)(\/|$)/.test(window.location.pathname);
      const home = window.location.pathname === "/";
      const rich = archive || home;

      let isHomeReturn = Boolean(root.querySelector("[data-home-hero-intro]"));
      try {
        isHomeReturn =
          isHomeReturn && window.sessionStorage.getItem("torus-home-hero-intro-seen") === "true";
      } catch {
        isHomeReturn = false;
      }
      if (isHomeReturn) root.classList.add("home-hero-return");

      const isHomeHeroReveal = (el: HTMLElement) =>
        Boolean(el.closest("[data-fx='hero-text'], [data-fx='hero-media']"));

      /* every text block gets data-reveal (archive pages only), THEN arm the CSS */
      const autoTagged = rich ? tagText(root, home ? `${NEVER}, [data-fx]` : NEVER) : [];
      root.classList.add("reveal-armed");

      let dead = false;
      const triggers: ScrollTrigger[] = [];
      const track = (t: ScrollTrigger | ScrollTrigger[]) => {
        (Array.isArray(t) ? t : [t]).forEach((x) => triggers.push(x));
      };

      /* ----- 1. LINES ----- */
      let borders: BorderLines | null = null;
      let lineTriggers: ScrollTrigger[] = [];

      const buildLines = (animate: boolean) => {
        lineTriggers.forEach((t) => t.kill());
        lineTriggers = [];
        borders?.restore();
        borders = collectBorderLines(root, animate);
        if (!animate) return; // breakpoint change: lines just show, no replay

        const { h, v, wipes } = borders;
        const draw = (els: Element[], to: gsap.TweenVars, from: gsap.TweenVars) =>
          gsap.fromTo(els, from, {
            ...to,
            duration: LINE_TIME,
            ease: LINE_EASE,
            stagger: 0.12,
            overwrite: true,
            onComplete: () => {
              gsap.set(els, { clearProps: "transform,willChange" });
            },
          });

        const start = "top 94%";
        // lines already on screen draw straight away: waiting for a ScrollTrigger
        // callback could now and then leave one of them hidden. The rest wait for scroll.
        const mk = (els: HTMLElement[], onEnter: (e: HTMLElement[]) => void) => {
          const limit = window.innerHeight * 0.94;
          const now = els.filter((el) => el.getBoundingClientRect().top < limit);
          const later = els.filter((el) => !now.includes(el));
          if (now.length) onEnter(now);
          return later.length
            ? ScrollTrigger.batch(later, { start, once: true, onEnter: (e) => onEnter(e as HTMLElement[]) })
            : [];
        };

        lineTriggers.push(
          ...mk(h, (els) => {
            gsap.set(els, { willChange: "transform" });
            draw(els, { scaleX: 1 }, { scaleX: 0 });
          }),
          ...mk(v, (els) => {
            gsap.set(els, { willChange: "transform" });
            draw(els, { scaleY: 1 }, { scaleY: 0 });
          }),
          ...(wipes.length
            ? ScrollTrigger.batch(wipes, {
                start: "top 88%",
                once: true,
                onEnter: (els) =>
                  gsap.fromTo(
                    els,
                    { clipPath: "inset(0% 100% 0% 0%)" },
                    {
                      clipPath: "inset(0% 0% 0% 0%)",
                      duration: LINE_TIME + 0.2,
                      ease: LINE_EASE,
                      stagger: 0.1,
                      overwrite: true,
                      onComplete: () => {
                        gsap.set(els, { clipPath: "none" });
                      },
                    },
                  ),
              })
            : []),
        );
      };

      /* small decorative rules that are real elements:
         data-draw-x -> draws left -> right,  data-draw-y -> draws top -> bottom */
      const rulesX = rich ? gsap.utils.toArray<HTMLElement>("[data-draw-x]", root) : [];
      const rulesY = rich ? gsap.utils.toArray<HTMLElement>("[data-draw-y]", root) : [];
      // (gsap warns "target not found" when handed an empty list)
      if (rulesX.length) gsap.set(rulesX, { scaleX: 0, transformOrigin: "0% 50%" });
      if (rulesY.length) gsap.set(rulesY, { scaleY: 0, transformOrigin: "50% 0%" });

      /* ----- 2. TEXT + IMAGES ----- */
      const text = gsap.utils
        .toArray<HTMLElement>("[data-reveal]:not([data-reveal='media'])", root)
        .filter((el) => !isHomeReturn || !isHomeHeroReveal(el));
      const media = gsap.utils
        .toArray<HTMLElement>("[data-reveal='media']", root)
        .filter((el) => !isHomeReturn || !isHomeHeroReveal(el));

      const revealText = (el: HTMLElement, order: number) => {
        // home: text inside a block HomeScrollFx moves keeps the simple rise
        const full = archive || (home && !el.closest("[data-fx]"));
        const delay = (full ? TEXT_DELAY : 0) + order * 0.1;

        // archive pages: plain text -> line-by-line mask
        if (full && canSplit(el)) {
          const restore = dropHiddenBreaks([el]);
          const split = SplitText.create(el, { type: "lines", mask: "lines" });
          // lines are parked below their masks, THEN the block is un-hidden
          gsap.set(split.lines, { yPercent: 115 });
          gsap.set(el, { autoAlpha: 1, y: 0 });
          gsap.to(split.lines, {
            yPercent: 0,
            duration: 1.15,
            ease: "power4.out",
            stagger: 0.07,
            delay,
            overwrite: true,
            onComplete: () => {
              split.revert();
              restore();
            },
          });
          return;
        }

        // vertical side labels: a plain fade (a rise would fight the rotation)
        if (full && getComputedStyle(el).writingMode !== "horizontal-tb") {
          gsap.set(el, { y: 0 });
          gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1, ease: "power2.out", delay, overwrite: true });
          return;
        }

        // flex row / list row / grid cell: rise as a group
        const kids = full
          ? Array.from(el.children).filter(
              (c) => !c.hasAttribute("data-draw-line") && !c.hasAttribute("data-draw-x") && !c.hasAttribute("data-draw-y"),
            )
          : [];
        gsap.set(el, { autoAlpha: 1, y: 0 });
        gsap.fromTo(
          kids.length ? kids : el,
          { autoAlpha: 0, y: full ? 24 : 28 },
          { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, delay, overwrite: true },
        );
      };

      /* images - archive: curtain wipe + zoom-out.  home: the original unmask */
      /* home photos open from their centre line too. The zoom-out is skipped where
         HomeScrollFx already scales the photo (data-fx), so the two never fight. */
      const revealHomeMedia = (els: Element[]) => {
        const zoom = els.filter((el) => !el.closest("[data-fx]")).flatMap((el) => Array.from(el.children));
        gsap.set(els, { autoAlpha: 1 });
        const tl = gsap.timeline();
        tl.fromTo(
          els,
          { clipPath: "inset(50% 0% 50% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.6,
            ease: "power4.inOut",
            stagger: 0.18,
            overwrite: true,
            onComplete: () => {
              gsap.set(els, { clipPath: "none" });
            },
          },
          0,
        );
        if (zoom.length) {
          tl.from(
            zoom,
            { scale: 1.25, duration: 2.2, ease: "power3.out", stagger: 0.18, clearProps: "transform,scale,translate,rotate" },
            0,
          );
        }
        return tl;
      };

      const revealMedia = (els: Element[]) => {
        const inner = els.flatMap((el) => Array.from(el.children));
        // own GPU layer only while animating (permanent layers left tile seams)
        gsap.set(inner, { willChange: "transform" });

        if (!archive) {
          return gsap.fromTo(
            els,
            { autoAlpha: 0, clipPath: "inset(0% 0% 12% 0%)" },
            {
              autoAlpha: 1,
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.2,
              ease: "power3.out",
              stagger: 0.1,
              overwrite: true,
              onComplete: () => {
                gsap.set(els, { clipPath: "none" }); // "none": the CSS start state would hide it again
                gsap.set(inner, { clearProps: "willChange" });
              },
            },
          );
        }

        gsap.set(els, { autoAlpha: 1 });
        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(els, { clipPath: "none" });
            gsap.set(inner, { clearProps: "willChange,transform,scale,x,xPercent" });
          },
        });

        if (IMAGE_STYLE === "slide") {
          // wipe left -> right, photo drifts in from the left, a bit slower than the wipe
          tl.fromTo(
            els,
            { clipPath: "inset(0% 100% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "power4.inOut", stagger: 0.12, overwrite: true },
            0,
          );
          tl.from(inner, { xPercent: -14, scale: 1.14, transformOrigin: "50% 50%", duration: 2, ease: "power3.out", stagger: 0.12 }, 0);
        } else if (IMAGE_STYLE === "frame") {
          // small window in the middle grows to the full photo
          tl.fromTo(
            els,
            { clipPath: "inset(30% 30% 30% 30%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut", stagger: 0.12, overwrite: true },
            0,
          );
          tl.from(inner, { scale: 1.35, transformOrigin: "50% 50%", duration: 2.1, ease: "power3.out", stagger: 0.12 }, 0);
        } else {
          // shutter: opens from the centre line, edges travel outward
          tl.fromTo(
            els,
            { clipPath: "inset(50% 0% 50% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "power4.inOut", stagger: 0.12, overwrite: true },
            0,
          );
          tl.from(inner, { scale: 1.2, transformOrigin: "50% 50%", duration: 2, ease: "power3.out", stagger: 0.12 }, 0);
        }
        return tl;
      };

      /* ----- 3. start everything ----- */
      // Lines: hide the real borders right away so nothing flashes.
      if (rich) buildLines(true);

      const startTriggers = () => {
        if (dead) return;

        track(
          ScrollTrigger.batch(text, {
            start: "top 88%",
            once: true,
            onEnter: (els) => (els as HTMLElement[]).forEach((el, i) => revealText(el, i)),
          }),
        );

        if (rulesX.length)
          track(
            ScrollTrigger.batch(rulesX, {
              start: "top 94%",
              once: true,
              onEnter: (els) =>
                gsap.to(els, { scaleX: 1, duration: 1.1, ease: LINE_EASE, stagger: 0.1, overwrite: true }),
            }),
          );
        if (rulesY.length)
          track(
            ScrollTrigger.batch(rulesY, {
              start: "top 94%",
              once: true,
              onEnter: (els) =>
                gsap.to(els, { scaleY: 1, duration: LINE_TIME, ease: LINE_EASE, stagger: 0.1, overwrite: true }),
            }),
          );

        // the home hero keeps its original reveal (it belongs to the intro animation)
        const split = home ? media.filter((el) => !el.closest("[data-fx='hero-media']")) : [];
        const rest = media.filter((el) => !split.includes(el));
        if (split.length)
          track(ScrollTrigger.batch(split, { start: "top 80%", once: true, onEnter: revealHomeMedia }));
        if (rest.length)
          track(ScrollTrigger.batch(rest, { start: "top 88%", once: true, onEnter: revealMedia }));

        ScrollTrigger.refresh();
      };

      // wait for the fonts so SplitText measures the real line breaks
      document.fonts.ready.then(startTriggers);

      // tablet <-> desktop: different borders exist at different breakpoints,
      // so rebuild the line overlays (without replaying the draw)
      const queries = [window.matchMedia("(min-width: 768px)"), window.matchMedia("(min-width: 1280px)")];
      const onBreakpoint = () => rich && buildLines(false);
      queries.forEach((q) => q.addEventListener("change", onBreakpoint));

      return () => {
        dead = true;
        queries.forEach((q) => q.removeEventListener("change", onBreakpoint));
        lineTriggers.forEach((t) => t.kill());
        triggers.forEach((t) => t.kill());
        borders?.restore();
        const rules = [...rulesX, ...rulesY];
        if (rules.length) gsap.set(rules, { clearProps: "transform" });
        autoTagged.forEach((el) => {
          el.removeAttribute("data-reveal");
          el.removeAttribute("data-auto-reveal");
        });
        root.classList.remove("reveal-armed");
        root.classList.remove("home-hero-return");
      };
    },
    rootRef,
  );

  return (
    <div
      ref={rootRef}
      className="overflow-x-clip bg-[var(--page-paper)] font-clash text-[#38362e] [--spacing:1px] xl:[--spacing:min(1.3333px,calc(100vw/1920))]"
    >
      {children}
    </div>
  );
}
