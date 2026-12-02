import Link from "next/link";
import { HiArrowTurnDownRight } from "react-icons/hi2";
import Media from "@/components/sections/archive/Media";
import { cn } from "@/lib/utils";
import { studioPeople as c } from "@/lib/studio";
import { s } from "./styles";

/**
 * [ PEOPLE ] — option PE1 "team photo first":
 * a full-width team photo with the heading on it, then three bordered cells
 * (theatrical line · intro + culture · closing + links).
 */
export default function StudioPeople() {
  return (
    <section className={s.inner}>
      {/* team photo + heading */}
      <div className="relative">
        <div className="overflow-hidden">
          <div data-sfx="parallax">
            <Media
              media={{ ...c.images[0], tone: "dark" }}
              sizes="100vw"
              className="aspect-[3/4] h-auto md:aspect-[16/9] xl:aspect-auto xl:h-800"
            />
          </div>
        </div>
        {/* soft shade so the cream heading stays readable on any photo */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#1d1c18]/30" />
        <div className={cn(s.pad, "absolute inset-x-0 bottom-0 pb-32 text-[#f9f5ec] md:pb-48 xl:pb-75")}>
          <p data-reveal className="text-[13px] leading-[1.3333] tracking-[0.05em] text-[#f9f5ec]/80 uppercase xl:text-[length:max(12px,calc(var(--spacing)*24))]">
            [ {c.label} ]
          </p>
          <h2 data-reveal className={cn(s.hero, "mt-16 xl:mt-27")}>
            {c.heading.join(" ")}
          </h2>
        </div>
      </div>

      {/* theatrical · intro · links */}
      <div className="grid grid-cols-1 border-b md:grid-cols-3">
        <div className="flex flex-col justify-start px-24 py-40 md:px-40 md:py-56 xl:py-110 xl:pr-64 xl:pl-152">
          <h3 data-reveal className={cn(s.mid, "font-clash")}>
            {c.aside.heading} <span className={s.accent}>{c.aside.accent}</span>
          </h3>
          <p data-reveal className={cn(s.small, "mt-16 xl:mt-21")}>
            {c.aside.body}
          </p>
        </div>

        <div className="flex flex-col justify-start border-t px-24 py-40 md:border-t-0 md:border-l md:px-40 md:py-56 xl:px-64 xl:py-110">
          <p data-reveal className={s.small}>
            {c.intro}
          </p>
          <p data-reveal className={cn(s.small, "mt-16 xl:mt-21")}>
            {c.culture}
          </p>
        </div>

        <div className="flex flex-col justify-between gap-32 border-t px-24 py-40 md:border-t-0 md:border-l md:px-40 md:py-56 xl:gap-48 xl:py-110 xl:pr-152 xl:pl-64">
          <p data-reveal className={s.small}>
            {c.closing}
          </p>
          <ul data-reveal className="border-b">
            {c.links.map((l) => (
              <li key={l.label} className="border-t">
                <Link
                  href={l.href}
                  className="group flex min-h-56 items-center gap-14 text-[13px] tracking-[0.05em] text-[#3da32e] uppercase transition-colors duration-200 hover:text-[#2f8a23] xl:min-h-85 xl:gap-21 xl:text-[length:max(13px,calc(var(--spacing)*23))]"
                >
                  {/* same "↳" icon as every other button on the page (ExploreLink) */}
                  <HiArrowTurnDownRight
                    aria-hidden="true"
                    className="-mt-4 size-16 shrink-0 transition-transform duration-300 group-hover:translate-x-4 motion-reduce:transition-none xl:-mt-6 xl:size-[max(15px,calc(var(--spacing)*24))]"
                  />
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
