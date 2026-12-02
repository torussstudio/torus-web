"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Index of the [data-step] child (inside `ref`) that is crossing the middle
 * of the screen. Used to turn a timeline marker green as you scroll past it.
 * Keeps the last value when nothing is crossing; -1 until the first one does.
 */
export function useActiveStep(ref: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const steps = Array.from(root.querySelectorAll<HTMLElement>("[data-step]"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(steps.indexOf(entry.target as HTMLElement));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );

    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, [ref]);

  return active;
}
