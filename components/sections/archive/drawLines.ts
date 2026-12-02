/**
 * Border -> "draw" lines for the archive pages.
 *
 * Every divider on the archive page is a plain CSS border (border-b, xl:border-r ...),
 * and a border can't be animated. So on mount this scans the page once and, for
 * each border it finds:
 *   1. makes the real border transparent,
 *   2. puts a 1px <span> in exactly the same place, same colour,
 *   3. hands those spans back so GSAP can scale them 0 -> 1 (draw) on scroll.
 *
 * No markup changes needed in any section file. Borders on rounded boxes
 * (the half-capsules) can't be scaled, so those boxes are returned in `wipes`
 * and revealed with a left -> right clip-path wipe instead.
 *
 * Opt out for any element with  data-no-draw.
 */

const SIDES = ["Top", "Right", "Bottom", "Left"] as const;
type Side = (typeof SIDES)[number];

const SKIP = new Set(["IMG", "VIDEO", "SVG", "PATH", "CIRCLE", "SOURCE", "PICTURE", "BR", "SCRIPT", "STYLE", "INPUT", "TEXTAREA", "SELECT"]);
const CORNERS = ["top-left", "top-right", "bottom-right", "bottom-left"];
// "transparent", rgba(..., 0), color(... / 0)
const INVISIBLE = /^transparent$|(?:,|\/)\s*0\s*\)$/;

export type BorderLines = {
  /** horizontal lines - scaleX 0 -> 1, origin left */
  h: HTMLElement[];
  /** vertical lines - scaleY 0 -> 1, origin top */
  v: HTMLElement[];
  /** rounded bordered boxes - wipe with clip-path */
  wipes: HTMLElement[];
  /** put every border back exactly as it was */
  restore: () => void;
};

type Info = {
  el: HTMLElement;
  position: string;
  rounded: boolean;
  widths: Record<Side, number>;
  sides: { side: Side; width: number; color: string }[];
};

export function collectBorderLines(root: HTMLElement, startHidden: boolean): BorderLines {
  /* -- pass 1: read only (one style recalc, no layout thrash) -- */
  const infos: Info[] = [];
  root.querySelectorAll<HTMLElement>("*").forEach((el) => {
    if (SKIP.has(el.tagName.toUpperCase()) || el.closest("[data-no-draw]")) return;
    // display:none (e.g. a md-only column on phone) -> nothing to draw right now
    if (!el.getClientRects().length) return;
    const cs = getComputedStyle(el);
    const widths = { Top: 0, Right: 0, Bottom: 0, Left: 0 } as Record<Side, number>;
    const sides: Info["sides"] = [];

    for (const side of SIDES) {
      const key = side.toLowerCase();
      const width = parseFloat(cs.getPropertyValue(`border-${key}-width`)) || 0;
      const style = cs.getPropertyValue(`border-${key}-style`);
      const color = cs.getPropertyValue(`border-${key}-color`).trim();
      widths[side] = style === "none" ? 0 : width;
      if (widths[side] > 0 && !INVISIBLE.test(color)) sides.push({ side, width: widths[side], color });
    }
    if (!sides.length) return;

    const rounded = CORNERS.some((c) => parseFloat(cs.getPropertyValue(`border-${c}-radius`)) > 0);
    infos.push({ el, position: cs.position, rounded, widths, sides });
  });

  /* -- pass 2: write -- */
  const h: HTMLElement[] = [];
  const v: HTMLElement[] = [];
  const wipes: HTMLElement[] = [];
  const undo: (() => void)[] = [];

  for (const { el, position, rounded, widths, sides } of infos) {
    if (rounded) {
      wipes.push(el);
      if (startHidden) el.style.clipPath = "inset(0% 100% 0% 0%)";
      undo.push(() => el.style.removeProperty("clip-path"));
      continue;
    }

    if (position === "static") {
      el.style.position = "relative";
      undo.push(() => el.style.removeProperty("position"));
    }

    for (const { side, width, color } of sides) {
      const vertical = side === "Left" || side === "Right";
      const line = document.createElement("span");
      line.setAttribute("aria-hidden", "true");
      line.dataset.drawLine = vertical ? "v" : "h";

      const s = line.style;
      s.position = "absolute";
      s.pointerEvents = "none";
      s.background = color;
      s.zIndex = "1";

      if (vertical) {
        s.top = `${-widths.Top}px`;
        s.bottom = `${-widths.Bottom}px`;
        s.width = `${width}px`;
        s[side === "Left" ? "left" : "right"] = `${-width}px`;
        s.transformOrigin = "50% 0%";
        v.push(line);
      } else {
        s.left = `${-widths.Left}px`;
        s.right = `${-widths.Right}px`;
        s.height = `${width}px`;
        s[side === "Top" ? "top" : "bottom"] = `${-width}px`;
        s.transformOrigin = "0% 50%";
        h.push(line);
      }
      if (startHidden) s.transform = vertical ? "scaleY(0)" : "scaleX(0)";

      el.appendChild(line);
      el.style.setProperty(`border-${side.toLowerCase()}-color`, "transparent");

      undo.push(() => {
        line.remove();
        el.style.removeProperty(`border-${side.toLowerCase()}-color`);
      });
    }
  }

  return { h, v, wipes, restore: () => undo.forEach((fn) => fn()) };
}
