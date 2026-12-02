import { HiArrowLongRight } from "react-icons/hi2";
import MarksSection from "@/components/sections/archive/MarksSection";
import { cn } from "@/lib/utils";
import { studioStory as c } from "@/lib/studio";
import { Circles, Label } from "./parts";
import { s } from "./styles";

/**
 * [ HOW WE GOT HERE ] — option 8 "full-width rows":
 * heading + body on top, then one full-width "from → to" row per step;
 * followed by the tinted "shift" band.
 */
export default function StudioStory() {
  return (
    <>
      <section className={s.inner}>
        <div className={cn(s.pad, "pt-40 md:pt-56 xl:pt-96")}>
          <Label>{c.label}</Label>
          <div className="mt-24 grid grid-cols-1 gap-y-24 xl:mt-48 xl:grid-cols-[minmax(0,1fr)_calc(var(--spacing)*587)] xl:items-end xl:gap-x-128">
            <h2 data-no-reveal data-sfx="words" className={cn(s.h2Sans, "[text-wrap:balance]")}>
              {c.heading.join(" ")} <span className={s.accent}>{c.accent.join(" ")}</span>
            </h2>
            <p data-reveal className={cn(s.small, "max-w-[46ch] xl:mb-8 xl:max-w-none")}>
              {c.body}
            </p>
          </div>
        </div>

        {/* two-picture row, same layout as the TSA marks section */}
        <div className="mt-32 border-t md:mt-48 xl:mt-80 [&>div>div:first-child_img]:object-[50%_75%]">
          <MarksSection data={c.marks} />
        </div>

        <ol className="border-b [&>li:first-child]:border-t-0">
          {c.steps.map((step) => (
            <li
              key={step.from}
              data-no-reveal
              data-sfx="row"
              className={cn(
                s.h3Sans,
                "group grid grid-cols-1 gap-y-6 border-t px-24 py-24 md:min-h-118 md:grid-cols-[1fr_96px_2fr] md:items-center md:px-40 md:py-0 xl:min-h-157 xl:grid-cols-[1fr_calc(var(--spacing)*160)_2fr] xl:px-152",
              )}
            >
              <span data-sfx="row-from">{step.from}</span>
              {/* phone: "led to →" + "to" on one line; tablet/desktop: their own columns */}
              <span data-sfx="row-to" className="flex items-center gap-12 md:contents">
                <span className="flex shrink-0 items-center gap-8 text-[#999688] transition-colors duration-200 group-hover:text-[#3da32e] xl:gap-12">
                  <span className="text-[0.6em] tracking-[0.05em]">led to</span>
                  <HiArrowLongRight aria-hidden="true" className="size-[1.1em] shrink-0" />
                </span>
                <span data-sfx="row-end" className="transition-colors duration-200 group-hover:text-[#3da32e]">{step.to}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* shift band — art & culture shaping the practice */}
      <section className={cn(s.band, "border-b")}>
        <div className={s.inner}>
          <div className={cn(s.pad, "pt-48 md:pt-64 xl:pt-110")}>
            <div className="flex h-px items-center">
              <span aria-hidden="true" className="block size-7 shrink-0 bg-[#38362e] xl:size-11" />
              <span aria-hidden="true" data-sfx="grow-x" className="block h-px flex-1 bg-[#38362e]" />
              <Circles
                count={3}
                className="shrink-0"
                circleClassName="size-40 xl:size-96"
                overlapClassName="-ml-26 xl:-ml-60"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2">
            <p
              data-reveal
              className={cn(s.small, "px-24 pt-48 pb-40 md:px-40 xl:pt-82 xl:pr-60 xl:pb-100 xl:pl-152")}
            >
              <span className="block xl:max-w-720">{c.shift.left}</span>
            </p>
            <div className="border-t border-[#38362e]/25 xl:border-t-0 xl:border-l">
              <p
                data-reveal
                className={cn(s.small, "px-24 pt-32 pb-48 md:px-40 xl:pt-82 xl:pr-152 xl:pb-100 xl:pl-87")}
              >
                <span className="block xl:max-w-720">
                  {c.shift.right} <span className={s.accent}>{c.shift.rightAccent}</span>
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
