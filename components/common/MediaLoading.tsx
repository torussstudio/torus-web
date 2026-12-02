"use client";

import { useEffect } from "react";

/**
 * Shows a loading state on any photo or video that is slow to arrive:
 * it puts data-loading="image" | "video" on the element's box (styles in
 * globals.css) and removes it once the file is ready. Works for every page,
 * so sections need no changes. Add data-no-loader to a box to opt out.
 */
const DELAY = 150; // fast / cached files never flash a loader
const MIN = 120; // px; icons and small logos are skipped

export default function MediaLoading() {
  useEffect(() => {
    const seen = new WeakSet<Element>();
    const timers = new Set<number>();
    const stops: (() => void)[] = [];

    const watch = (el: HTMLImageElement | HTMLVideoElement) => {
      if (seen.has(el)) return;
      seen.add(el);
      const box = el.parentElement;
      if (!box || box.closest("[data-no-loader], header")) return;
      const video = el instanceof HTMLVideoElement;
      const ready = () => (video ? el.readyState >= 3 : el.complete);
      let timer = 0;

      const hide = () => {
        window.clearTimeout(timer);
        timers.delete(timer);
        box.removeAttribute("data-loading");
      };
      const show = () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          if (!el.isConnected || (!video && ready())) return;
          if (box.offsetWidth < MIN || box.offsetHeight < MIN) return;
          if (getComputedStyle(box).position === "static") box.style.position = "relative";
          box.setAttribute("data-loading", video ? "video" : "image");
        }, DELAY);
        timers.add(timer);
      };

      const on = video ? ["loadstart", "waiting", "stalled"] : ["loadstart"];
      // "suspend": the browser has stopped fetching on purpose (video not set to play)
      const off = video ? ["loadeddata", "canplay", "playing", "suspend", "pause", "error", "emptied"] : ["load", "error"];
      on.forEach((e) => el.addEventListener(e, show));
      off.forEach((e) => el.addEventListener(e, hide));
      stops.push(() => {
        on.forEach((e) => el.removeEventListener(e, show));
        off.forEach((e) => el.removeEventListener(e, hide));
        hide();
      });

      // already on its way when we got here
      if (video ? el.networkState === HTMLMediaElement.NETWORK_LOADING && !ready() : !ready()) show();
    };

    const scan = (node: ParentNode) => node.querySelectorAll<HTMLImageElement | HTMLVideoElement>("img, video").forEach(watch);
    scan(document.body);

    // pages opened later (client navigation) and media added on the fly
    const observer = new MutationObserver((changes) =>
      changes.forEach((c) =>
        c.addedNodes.forEach((n) => {
          if (n instanceof HTMLImageElement || n instanceof HTMLVideoElement) watch(n);
          else if (n instanceof HTMLElement) scan(n);
        }),
      ),
    );
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      stops.forEach((stop) => stop());
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return null;
}
