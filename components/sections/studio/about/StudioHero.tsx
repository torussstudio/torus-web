import HeroVideo from "./HeroVideo";
import Lines from "@/components/sections/archive/Lines";
import { cn } from "@/lib/utils";
import { studioHero as c } from "@/lib/studio";
import { s } from "./styles";

/**
 * Hero (option C, "centred, quiet") — "About Toruss · Est. 2017" label, then the centred heading,
 * filling the first screen; then the studio photo and three founding notes.
 */
// space below the hero video
const VIDEO_GAP = "clamp(32px, 4vw, 72px)";
// space above and below the heading
const TEXT_GAP = "clamp(48px, 6.7vw, 128px)";

export default function StudioHero() {
  return (
    <section className={s.inner}>
      <div
        data-sfx="hero-title"
        className={cn(s.pad, "flex flex-col items-center text-center")}
        style={{ paddingTop: TEXT_GAP, paddingBottom: TEXT_GAP }}
      >
        <p data-reveal className={s.label}>
          {c.label} · {c.est}
        </p>
        <h1 data-reveal className={cn(s.hero, "mt-20 max-w-[22ch] xl:mt-32 xl:max-w-none")}>
          <Lines lines={c.title} />
        </h1>
      </div>

      <div className="px-16 md:px-24 xl:px-80" style={{ paddingBottom: VIDEO_GAP }}>
        <div data-sfx="grow">
          <HeroVideo media={c.image} />
        </div>
      </div>

      <ol className="grid grid-cols-1 border-y md:grid-cols-3 xl:grid-cols-[693fr_535fr_692fr]">
        {c.points.map((p, i) => (
          <li
            key={i}
            data-reveal
            className={cn(
              "px-24 py-32 md:py-40 xl:min-h-368 xl:py-60",
              i > 0 && "border-t md:border-t-0 md:border-l",
              i === 0 && "md:pl-40 xl:pr-60 xl:pl-152",
              i === 1 && "xl:pr-80 xl:pl-53",
              i === 2 && "md:pr-40 xl:pr-120 xl:pl-57",
            )}
          >
            <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
            {p.heading ? (
              <p className={cn(s.h4, "mt-16 font-clash xl:mt-24")}>
                <Lines lines={p.heading} />
              </p>
            ) : (
              <p className={cn(s.small, "mt-16 xl:mt-24 xl:max-w-410")}>{p.text}</p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
