"use client";

import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { HiArrowLeft, HiArrowRight } from "react-icons/hi2";
import { cn } from "@/lib/utils";
import type { ArchiveMedia } from "@/lib/constants";
import Media from "./Media";
import { t } from "./styles";

const COPIES = 3;
const AUTOPLAY_EVERY = 2500; // ms between automatic slides (was 6000)
const SLIDE_TIME = 500; // ms one slide takes to glide to the centre (was 1500)
const SETTLE_TIME = 250; // ms for the snap after a drag / swipe (was 600)
const PAUSE_AFTER_USE = 4000; // ms autoplay stays off after an arrow click or drag (was 7000)

// rendered slide width = slide height (420 / 460 / up to 691px) x photo ratio.
// A fixed value here made wide photos load a small file and look pixelated.
const slideSizes = (ratio: number) =>
  `(max-width: 767px) ${Math.ceil(420 * ratio)}px, (max-width: 1279px) ${Math.ceil(460 * ratio)}px, ${Math.ceil(691 * ratio)}px`;

// quad ease: starts and ends more gently than cubic, so the motion feels quicker
const easeInOut = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

export default function LoopingImageCarousel({
  items,
  autoplay = true,
  colorFocus = true,
}: {
  items: (ArchiveMedia & { width: number; height: number })[];
  /** slides advance by themselves (pauses while dragging, off-screen, tab hidden, after arrow use) */
  autoplay?: boolean;
  /** photos are black & white; only the one in the centre is in colour */
  colorFocus?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<number | undefined>(undefined);
  const animRaf = useRef(0);
  const paintRaf = useRef(0);
  const animating = useRef(false);
  const targetIndex = useRef(0);
  const touching = useRef(false);
  const dragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartScroll = useRef(0);
  const inView = useRef(false);
  const pausedUntil = useRef(0);
  const activeOriginal = useRef(-1); // which photo (0..n-1) is currently in colour
  const n = items.length;
  const loop = Array.from({ length: COPIES }, () => items).flat();

  const slidesOf = () => Array.from(trackRef.current?.children ?? []) as HTMLElement[];

  /** distance of one full set of photos (copy 1 -> copy 2) */
  const period = useCallback(() => {
    const slides = slidesOf();
    if (!n || slides.length <= n) return 0;
    return slides[n].offsetLeft - slides[0].offsetLeft;
  }, [n]);

  /** scrollLeft that puts this slide exactly in the middle of the track */
  const centerFor = (slide: HTMLElement) => {
    const el = trackRef.current!;
    const box = el.getBoundingClientRect();
    const r = slide.getBoundingClientRect();
    return el.scrollLeft + (r.left - box.left) + r.width / 2 - el.clientWidth / 2;
  };

  /** index (in the 3-copy list) of the slide closest to the middle of the track */
  const nearestIndex = (slides: HTMLElement[]) => {
    const box = trackRef.current!.getBoundingClientRect();
    const mid = box.left + box.width / 2;
    let best = 0;
    let bestDistance = Infinity;
    slides.forEach((slide, i) => {
      const r = slide.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < bestDistance) {
        bestDistance = d;
        best = i;
      }
    });
    return best;
  };

  /** colour for the photo in the middle, black & white for the rest.
   *  Keyed by the ORIGINAL photo, so when the loop jumps to another copy
   *  the new centre slide is already in colour (no flicker). */
  const paint = useCallback(() => {
    if (!colorFocus || !n) return;
    const slides = slidesOf();
    if (!slides.length) return;
    const original = nearestIndex(slides) % n;
    if (original === activeOriginal.current) return;
    activeOriginal.current = original;
    slides.forEach((slide, i) => {
      slide.dataset.active = String(i % n === original);
    });
  }, [colorFocus, n]);

  const queuePaint = useCallback(() => {
    if (paintRaf.current) return;
    paintRaf.current = requestAnimationFrame(() => {
      paintRaf.current = 0;
      paint();
    });
  }, [paint]);

  /** keep the viewport in the middle copy (copies are identical, so the jump is invisible) */
  const recenter = useCallback(() => {
    const el = trackRef.current;
    const p = period();
    if (!el || !p) return;
    const index = nearestIndex(slidesOf());
    if (index < n) el.scrollLeft += p;
    else if (index >= 2 * n) el.scrollLeft -= p;
  }, [period, n]);

  const cancelAnim = useCallback(() => {
    cancelAnimationFrame(animRaf.current);
    animating.current = false;
  }, []);

  /** our own eased glide (native smooth scroll has no fixed duration and feels different per browser) */
  const animateTo = useCallback(
    (target: number, duration = SLIDE_TIME) => {
      const el = trackRef.current;
      if (!el) return;
      cancelAnim();
      const from = el.scrollLeft;
      const distance = target - from;
      if (Math.abs(distance) < 1) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const time = reduce ? 1 : duration;
      const t0 = performance.now();
      animating.current = true;
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / time);
        el.scrollLeft = from + distance * easeInOut(p);
        if (p < 1) {
          animRaf.current = requestAnimationFrame(step);
        } else {
          animating.current = false;
          recenter();
          paint();
        }
      };
      animRaf.current = requestAnimationFrame(step);
    },
    [cancelAnim, recenter, paint],
  );

  /** after the user drags / swipes: glide to the nearest slide, centred */
  const settle = useCallback(() => {
    if (touching.current || animating.current) return;
    recenter();
    const slides = slidesOf();
    if (!slides.length) return;
    const index = nearestIndex(slides);
    targetIndex.current = index; // keep arrow clicks in step with the snap
    animateTo(centerFor(slides[index]), SETTLE_TIME);
  }, [recenter, animateTo]);

  const onScroll = useCallback(() => {
    queuePaint();
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(settle, 140);
  }, [queuePaint, settle]);

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    touching.current = false;
    const el = trackRef.current;
    if (el) {
      delete el.dataset.dragging;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    }
    pausedUntil.current = Date.now() + PAUSE_AFTER_USE;
    onScroll(); // glide to the nearest slide
  };

  const go = (direction: 1 | -1, manual = true) => {
    const el = trackRef.current;
    if (!el) return;
    if (manual) pausedUntil.current = Date.now() + PAUSE_AFTER_USE;
    if (!animating.current) recenter();
    const slides = slidesOf();
    const base = animating.current ? targetIndex.current : nearestIndex(slides);
    const next = Math.max(0, Math.min(slides.length - 1, base + direction));
    targetIndex.current = next;
    animateTo(centerFor(slides[next]));
  };
  // always the latest `go`, so the autoplay timer never calls a stale one
  const goRef = useRef(go);
  goRef.current = go;

  /* start with the first photo in the middle; re-centre on resize */
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !n) return;
    const place = () => {
      cancelAnim();
      const slides = slidesOf();
      const keep = activeOriginal.current >= 0 ? activeOriginal.current : 0;
      if (slides[n + keep]) el.scrollLeft = centerFor(slides[n + keep]);
      paint();
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(el);
    return () => observer.disconnect();
  }, [n, paint, cancelAnim]);

  /* autoplay */
  useEffect(() => {
    if (!autoplay || !n) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = rootRef.current;
    const observer = root
      ? new IntersectionObserver(([entry]) => (inView.current = entry.isIntersecting), { threshold: 0.35 })
      : null;
    if (root) observer?.observe(root);

    const id = window.setInterval(() => {
      if (
        document.hidden ||
        !inView.current ||
        touching.current ||
        animating.current ||
        Date.now() < pausedUntil.current
      )
        return;
      goRef.current(1, false);
    }, AUTOPLAY_EVERY);

    return () => {
      window.clearInterval(id);
      observer?.disconnect();
    };
  }, [autoplay, n]);

  useEffect(
    () => () => {
      window.clearTimeout(settleTimer.current);
      cancelAnimationFrame(animRaf.current);
      cancelAnimationFrame(paintRaf.current);
    },
    [],
  );

  const arrow =
    "inline-flex size-44 cursor-pointer items-center justify-center border border-[#38362e]/25 text-[#38362e] transition-colors duration-200 hover:border-[#38362e] disabled:cursor-default disabled:opacity-30 disabled:hover:border-[#38362e]/25 xl:size-[max(44px,calc(var(--spacing)*64))]";

  if (!n) return null;

  return (
    <div
      ref={rootRef}
      className={cn(t.inner, "py-12 md:py-16 xl:py-24")}
    >
      <div
        ref={trackRef}
        onScroll={onScroll}
        onTouchStart={() => {
          touching.current = true;
          cancelAnim();
        }}
        onTouchEnd={() => {
          touching.current = false;
          onScroll();
        }}
        onPointerDown={(e) => {
          // mouse only: touch already scrolls natively
          if (e.pointerType !== "mouse" || e.button !== 0) return;
          const el = trackRef.current;
          if (!el) return;
          cancelAnim();
          dragging.current = true;
          touching.current = true; // reuse: blocks settle + autoplay while the mouse is held
          dragStartX.current = e.clientX;
          dragStartScroll.current = el.scrollLeft;
          el.setPointerCapture(e.pointerId);
          el.dataset.dragging = "true";
        }}
        onPointerMove={(e) => {
          if (!dragging.current) return;
          const el = trackRef.current;
          if (!el) return;
          el.scrollLeft = dragStartScroll.current - (e.clientX - dragStartX.current);
          recenter();
          // recenter may jump by one period, so re-anchor the drag to the new position
          dragStartScroll.current = el.scrollLeft + (e.clientX - dragStartX.current);
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
        onWheel={(e) => {
          // sideways trackpad swipe takes over from the glide
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) cancelAnim();
        }}
        role="group"
        aria-roledescription="carousel"
        aria-label="TSA freshness and product images"
        className="flex cursor-grab select-none gap-12 overflow-x-auto px-16 data-[dragging=true]:cursor-grabbing [scrollbar-width:none] md:gap-16 md:px-24 xl:gap-24 xl:px-51 [&::-webkit-scrollbar]:hidden"
      >
        {/* desktop: slides shrink on short screens so the carousel and arrows fit in one view
            (213 = logo bar 81 + carousel padding, gap and arrows 132, in design px) */}
        {loop.map((image, index) => (
          <div
            key={`${index}-${image.src}`}
            aria-hidden={index < n || index >= 2 * n ? true : undefined}
            aria-roledescription="slide"
            aria-label={`${(index % n) + 1} of ${n}`}
            // black & white until this slide is the centre one (data-active is set in paint())
            className={cn(
              "h-[420px] shrink-0 md:h-[460px] xl:h-[clamp(360px,calc(100svh_-_var(--spacing)*213),691px)]",
              colorFocus && "grayscale transition-[filter] duration-300 ease-out data-[active=true]:grayscale-0",
            )}
            style={{ aspectRatio: `${image.width} / ${image.height}` }}
          >
            <Media
              media={image}
              fit="cover"
              position="top"
              className="bg-[var(--page-paper)]"
              sizes={slideSizes(image.width / image.height)}
            />
          </div>
        ))}
      </div>

      <div className="mt-12 flex items-center justify-center gap-8 px-16 md:mt-16 md:px-24 xl:mt-20 xl:gap-12 xl:px-51">
        <button type="button" aria-label="Previous image" onClick={() => go(-1)} className={arrow}>
          <HiArrowLeft className="size-16 xl:size-[calc(var(--spacing)*22)]" />
        </button>
        <button type="button" aria-label="Next image" onClick={() => go(1)} className={arrow}>
          <HiArrowRight className="size-16 xl:size-[calc(var(--spacing)*22)]" />
        </button>
      </div>
    </div>
  );
}
