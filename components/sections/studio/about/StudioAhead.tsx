"use client";

import { useRef } from "react";
import Media from "@/components/sections/archive/Media";
import { cn } from "@/lib/utils";
import { studioAhead as c } from "@/lib/studio";
import { Label } from "./parts";
import { s } from "./styles";
import { useActiveStep } from "./useActiveStep";

const photo = "aspect-[560/430] h-auto xl:aspect-auto xl:h-430 xl:w-560";

/** [ AHEAD ] — What We're Building Towards, on a centre timeline. */
export default function StudioAhead() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const active = useActiveStep(timelineRef);

  return (
    <section className={cn(s.inner, "border-b")}>
      <div className={cn(s.pad, "pt-48 text-center md:pt-64 xl:pt-88")}>
        <Label>{c.label}</Label>
        <h2 data-reveal className={cn(s.display, "mt-16 whitespace-nowrap max-xl:text-[length:clamp(20px,6.2vw,44px)] xl:mt-24")}>
          {c.heading.join(" ")}
        </h2>
      </div>

      <div ref={timelineRef} className="relative mt-40 pb-48 md:mt-56 md:pb-64 xl:mt-72 xl:pb-80">
        {/* centre rule */}
        <span aria-hidden="true" data-sfx="grow-y" className="absolute top-0 bottom-0 left-1/2 hidden w-px bg-[#38362e] xl:block" />

        {c.items.map((item, i) => {
          const first = i === 0;
          return (
            <div
              key={i}
              data-step
              className={cn("relative grid grid-cols-1 gap-32 xl:grid-cols-2 xl:gap-0", !first && "mt-48 md:mt-64 xl:mt-80")}
            >
              {/* marker + number on the rule */}
              <div aria-hidden="true" className="absolute top-0 left-1/2 hidden xl:block">
                <span
                  className={cn(
                    s.marker,
                    "absolute top-0 left-0 -translate-x-1/2",
                    active === i ? "bg-[#3da32e]" : "bg-[#38362e]",
                  )}
                />
                <span className={cn(s.numMuted, "absolute top-[calc(var(--spacing)*5.5)] left-15 -translate-y-1/2 leading-none")}>
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>

              {/* copy */}
              <div className={cn("px-24 md:px-40", first ? "xl:pr-80 xl:pl-152" : "xl:order-last xl:pr-120 xl:pl-107")}>
                <span className={cn(s.numMuted, "mb-12 block xl:hidden")}>{String(i + 1).padStart(2, "0")}</span>
                <h3 data-reveal className={cn(s.h2, "font-clash text-[length:clamp(20px,3.8vw,28px)] md:text-[length:clamp(21px,2.6vw,28px)] xl:text-[length:max(20px,calc(var(--spacing)*40))] leading-[1.25]")}>
                  {item.accent ? (
                    // the heading with an accent word reads as exactly two lines
                    <>
                      {item.heading[0]} <br />
                      {item.heading[1]}
                    </>
                  ) : (
                    item.heading.join(" ")
                  )}
                  {item.accent && (
                    <>
                      {" "}
                      <span className={s.accent}>{item.accent}</span>
                    </>
                  )}
                </h3>
                <p data-reveal className={cn(s.small, "mt-16 max-w-[60ch] xl:mt-24 xl:max-w-700")}>
                  {item.body}
                </p>
              </div>

              {/* photo */}
              <div className={cn("px-24 md:px-40", first ? "xl:pr-152 xl:pl-107" : "xl:flex xl:justify-end xl:pr-80")}>
                <div data-sfx="float" className="w-full xl:w-auto">
                  <Media media={item.image} sizes="(max-width: 1279px) 100vw, 30vw" className={photo} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
