import Media from "@/components/sections/archive/Media";
import Lines from "@/components/sections/archive/Lines";
import { cn } from "@/lib/utils";
import { studioPractice as c } from "@/lib/studio";
import { Circles, Label } from "./parts";
import { s } from "./styles";

/** [ PRACTICE ] — Three Expressions. One Studio. (Creative / Editions / Cohort) */
export default function StudioPractice() {
  return (
    <section className={s.inner}>
      {/* heading left, note right — vertically centred on each other */}
      <div className={cn(s.pad, "pt-48 pb-40 md:pt-56 md:pb-48 xl:pt-70 xl:pb-70")}>
        <Label>{c.label}</Label>
        <div className="mt-24 flex flex-col gap-y-24 md:flex-row md:items-center md:justify-between xl:mt-24">
          <h2 data-reveal className={s.display}>
            <Lines lines={c.heading} />
          </h2>
          <p data-reveal className={cn(s.small, "md:max-w-320 md:text-right xl:max-w-420")}>
            <Lines lines={c.note} />
          </p>
        </div>
      </div>

      <ul className="border-t">
        {c.items.map((item, i) => {
          const flip = i % 2 === 1;
          return (
            <li
              key={item.title}
              className={cn("relative grid grid-cols-1 border-b xl:grid-cols-2", flip && s.band)}
            >
              {/* photo */}
              <div
                className={cn(
                  "px-24 pt-32 md:px-40 md:pt-48 xl:py-80",
                  flip ? "xl:order-last xl:border-l xl:pr-152 xl:pl-107" : "xl:pr-108 xl:pl-152",
                  // Cohort: photo sits further left, clear of the three circles
                  item.title === "Cohort" && "xl:-translate-x-40",
                )}
              >
                <div data-sfx="float">
                  <Media
                    media={item.image}
                    sizes="(max-width: 1279px) 100vw, 40vw"
                    className="aspect-[700/620] h-auto xl:aspect-auto xl:h-620 xl:w-700"
                  />
                </div>
              </div>

              {/* copy — vertically centred in the row, level with the photo */}
              <div
                className={cn(
                  "px-24 pt-32 pb-48 md:px-40 md:pt-40 md:pb-64 xl:flex xl:flex-col xl:justify-center xl:py-80",
                  // Creative and Cohort text start at the same distance from the centre rule
                  flip ? "xl:pr-120 xl:pl-152" : "xl:border-l xl:pr-152 xl:pl-152",
                )}
              >
                <h3 data-reveal className={s.display}>
                  {item.title}
                </h3>
                <p data-reveal className={cn(s.small, "mt-20 max-w-[44ch] xl:mt-56 xl:max-w-604")}>
                  {item.body}
                </p>
              </div>

              {/* 1 / 2 / 3 circles on the centre rule */}
              <Circles
                count={i + 1}
                className="pointer-events-none absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 xl:flex"
                circleClassName={cn("size-92", flip ? s.band : "bg-[var(--page-paper)]")}
                overlapClassName="-ml-46"
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
