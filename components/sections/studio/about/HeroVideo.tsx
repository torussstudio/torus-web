import Media from "@/components/sections/archive/Media";
import type { ArchiveMedia } from "@/lib/constants";

/** Studio hero video (silent). */
export default function HeroVideo({ media }: { media: ArchiveMedia }) {
  return (
    <div className="relative">
      <Media
        media={media}
        priority
        sizes="(max-width: 1279px) 100vw, 92vw"
        className="aspect-[4/3] h-auto md:aspect-[16/8] xl:aspect-auto xl:h-760"
      />
    </div>
  );
}
