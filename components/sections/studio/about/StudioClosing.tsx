import { cn } from "@/lib/utils";
import { studioClosing as c } from "@/lib/studio";
import { ExploreLink } from "./parts";
import { s } from "./styles";

/**
 * Closing — option CL7 "centred, smaller": heading, one line of copy
 * ("We're still early in that journey. For now, we keep working…") and the
 * Explore link, centred, with moderate spacing above and below.
 */
export default function StudioClosing() {
  return (
    <section className={s.inner}>
      <div data-sfx="closing" className="flex flex-col items-center px-24 py-56 text-center md:px-40 md:py-72 xl:px-152 xl:py-100">
        <h2 data-reveal className={s.display}>
          {c.heading.join(" ")}
        </h2>
        <p data-reveal className={cn(s.small, "mt-16 max-w-[52ch] xl:mt-24 xl:max-w-none")}>
          {c.intro} {c.body.join(" ")}
        </p>
        <div data-reveal className="mt-16 xl:mt-28">
          <ExploreLink {...c.cta} />
        </div>
      </div>
    </section>
  );
}
