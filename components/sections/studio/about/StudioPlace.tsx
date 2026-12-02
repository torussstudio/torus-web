import Media from "@/components/sections/archive/Media";
import { cn } from "@/lib/utils";
import { studioPlace as c } from "@/lib/studio";
import { Label } from "./parts";
import { s } from "./styles";

/** [ PLACE ] — From Palakkad, Outwards (orbit), then "We like that contrast" (C2). */
export default function StudioPlace() {
  const k = c.contrast;

  return (
    <>
      <section className={s.inner}>
        {/* option P3 — heading + text left, Palakkad at the centre of rings right */}
        <div className="grid grid-cols-1 items-center gap-y-48 border-b px-24 py-56 md:px-40 md:py-80 xl:grid-cols-[calc(var(--spacing)*693)_minmax(0,1fr)] xl:gap-x-53 xl:pt-110 xl:pr-152 xl:pb-110 xl:pl-152">
          <div>
            <Label>{c.label}</Label>
            <h2 data-reveal className={cn(s.display, "mt-24 xl:mt-40")}>
              {c.heading}
            </h2>
            <p data-reveal className={cn(s.small, "mt-24 max-w-[46ch] xl:mt-48 xl:max-w-587")}>
              {c.reach}
            </p>
          </div>

          <Orbit />
        </div>

        {/* option C2 — vertical side label (same as the footer), photo + statement,
            then the two Palakkad lines in bordered cells */}
        <div className="grid grid-cols-1 border-b md:grid-cols-[64px_1fr] xl:grid-cols-[152fr_1768fr]">
          <div className="hidden items-center justify-center border-r md:flex">
            <span className="rotate-180 font-clashlight text-[15px] tracking-[0.1em] whitespace-nowrap text-[#898a8a] uppercase [writing-mode:vertical-rl] xl:text-[length:max(15px,calc(var(--spacing)*24))]">
              {k.label}
            </span>
          </div>

          <div>
            <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] xl:grid-cols-[calc(var(--spacing)*667)_minmax(0,1fr)]">
              <Media
                media={c.image}
                sizes="(max-width: 767px) 100vw, 40vw"
                className="aspect-[4/3] h-auto md:aspect-auto md:h-full"
              />
              <div className="flex flex-col justify-center px-24 py-48 md:px-40 md:py-64 xl:py-150 xl:pr-152 xl:pl-128">
                <p className="mb-20 text-[13px] leading-[1.3333] tracking-[0.05em] text-[#999688] uppercase md:hidden">
                  [ {k.label} ]
                </p>
                <h3 data-no-reveal data-sfx="words" className={s.display}>
                  {k.statement.map((line) => (
                    <span key={line} className="block text-balance">
                      {line}{" "}
                    </span>
                  ))}
                  <span className={cn("block", s.accent)}>{k.accent}</span>
                </h3>
                <p data-reveal className={cn(s.small, "mt-24 max-w-[46ch] xl:mt-48 xl:max-w-747")}>
                  {k.body}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 border-t md:grid-cols-2">
              <p data-reveal className={cn(s.h4, "font-clash px-24 py-32 md:px-40 md:py-48 xl:py-59 xl:pr-75 xl:pl-75")}>
                {c.lead}
              </p>
              <div className="flex items-start border-t px-24 py-32 md:border-t-0 md:border-l md:px-40 md:py-48 xl:py-59 xl:pt-66 xl:pr-152 xl:pl-75">
                <p data-reveal className={s.small}>
                  {c.body.join(" ")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/**
 * Palakkad at the centre of four rings, the regions placed on them.
 * Positions are % of the square, so it scales with the screen.
 */
const RINGS = [93.75, 71.875, 50, 28.125];
const SPOTS: Record<string, { x: number; y: number; side: "right" | "left" | "below" }> = {
  India: { x: 62.1, y: 42.9, side: "right" },
  "Middle East": { x: 26.5, y: 41.3, side: "left" },
  Europe: { x: 56.2, y: 14.5, side: "right" },
  "North America": { x: 16.8, y: 16.8, side: "right" },
  Australia: { x: 85.9, y: 80.1, side: "below" },
};

// moves a label off its dot: right of it, left of it, or centred below it
const SHIFT = {
  right: "translate(0.75em, -50%)",
  left: "translate(calc(-100% - 0.75em), -50%)",
  below: "translate(-50%, 0.9em)",
};

const label =
  "absolute font-clash text-[13px] leading-none whitespace-nowrap md:text-[15px] xl:text-[length:max(13px,calc(var(--spacing)*23))]";

function Orbit() {
  return (
    <div
      data-no-reveal
      data-no-draw
      data-sfx="orbit"
      role="img"
      aria-label={`${c.origin} at the centre, with ${c.regions.join(", ")} on the rings around it`}
      className="relative mx-auto aspect-square w-full max-w-[560px] xl:mr-0 xl:max-w-[calc(var(--spacing)*853)]"
    >
      {RINGS.map((d) => (
        <span
          key={d}
          aria-hidden="true"
          data-sfx="ring"
          className="absolute top-1/2 left-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#c9c5b8]"
          style={{ width: `${d}%`, height: `${d}%` }}
        />
      ))}

      {/* Palakkad */}
      <span aria-hidden="true" className="absolute top-1/2 left-1/2 block size-10 -translate-x-1/2 -translate-y-1/2 bg-[#3da32e] xl:size-19" />
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 mt-12 -translate-x-1/2 text-[11px] tracking-[0.1em] text-[#2f8a23] uppercase xl:mt-20 xl:text-[length:max(12px,calc(var(--spacing)*17))]"
      >
        {c.origin}
      </span>

      {c.regions.map((r) => {
        const p = SPOTS[r];
        if (!p) return null;
        return (
          <span key={r} aria-hidden="true" data-sfx="spot">
            <span
              className="absolute block size-6 -translate-x-1/2 -translate-y-1/2 bg-[#38362e] xl:size-9"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            />
            <span className={label} style={{ left: `${p.x}%`, top: `${p.y}%`, transform: SHIFT[p.side] }}>
              {r}
            </span>
          </span>
        );
      })}
    </div>
  );
}
