"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { HiArrowTurnDownRight } from "react-icons/hi2";

/**
 * "View project" button that trails the cursor while it is over the parent
 * element (which needs `relative`). It always stays inside that element.
 * Centred on keyboard focus; never shown on touch screens.
 */
export default function CursorViewButton() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const area = el?.parentElement;
    if (!el || !area) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const follow = { duration: reduce ? 0 : 0.45, ease: "power3" };
    const xTo = gsap.quickTo(el, "x", follow);
    const yTo = gsap.quickTo(el, "y", follow);
    let pointer: { x: number; y: number } | null = null;

    const show = (on: boolean) => {
      el.dataset.show = String(on);
    };
    // keeps the whole button inside the image, even with the cursor at an edge
    const clamp = (value: number, size: number, max: number) => {
      const edge = size / 2 + 8;
      return Math.min(Math.max(value, edge), max - edge);
    };
    // jump = start at the target instead of gliding in from the last spot
    const move = (jump = false) => {
      if (!pointer) return;
      const box = area.getBoundingClientRect();
      const button = el.firstElementChild as HTMLElement;
      const x = clamp(pointer.x - box.left, button.offsetWidth, box.width);
      const y = clamp(pointer.y - box.top, button.offsetHeight, box.height);
      xTo(x, jump ? x : undefined);
      yTo(y, jump ? y : undefined);
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer = { x: e.clientX, y: e.clientY };
      move(true);
      show(true);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const first = !pointer;
      pointer = { x: e.clientX, y: e.clientY };
      move(first);
      show(true);
    };
    const onLeave = () => {
      pointer = null;
      show(false);
    };
    const onFocus = () => {
      if (pointer || !area.matches(":focus-visible")) return;
      const x = area.clientWidth / 2;
      const y = area.clientHeight / 2;
      xTo(x, x);
      yTo(y, y);
      show(true);
    };
    const onBlur = () => {
      if (!pointer) show(false);
    };
    // The page can scroll the image away from a still cursor without the browser
    // reporting a leave straight away, so check what is under the cursor.
    const onScroll = () => {
      if (!pointer) return;
      const over = area.contains(document.elementFromPoint(pointer.x, pointer.y));
      show(over);
      if (over) move();
    };

    area.addEventListener("pointerenter", onEnter);
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    area.addEventListener("focus", onFocus);
    area.addEventListener("blur", onBlur);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      area.removeEventListener("pointerenter", onEnter);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      area.removeEventListener("focus", onFocus);
      area.removeEventListener("blur", onBlur);
      window.removeEventListener("scroll", onScroll);
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <span ref={ref} aria-hidden="true" className="group/cursor pointer-events-none absolute top-0 left-0 z-10">
      {/* inner span centres on the cursor and handles show / hide */}
      <span className="absolute top-0 left-0 inline-flex -translate-x-1/2 -translate-y-1/2 scale-75 items-center gap-7 bg-[#f9f5ec] px-14 py-8 text-[12px] leading-[1.3] tracking-[0.05em] whitespace-nowrap text-[#3da32e] uppercase opacity-0 shadow-[0_10px_28px_rgba(0,0,0,0.18)] transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[show=true]/cursor:scale-100 group-data-[show=true]/cursor:opacity-100 motion-reduce:transition-none xl:gap-8 xl:px-18 xl:py-10 xl:text-[length:max(12px,calc(var(--spacing)*17))]">
        <HiArrowTurnDownRight className="-mt-4 size-12 xl:size-[max(12px,calc(var(--spacing)*16))]" />
        View project
      </span>
    </span>
  );
}
