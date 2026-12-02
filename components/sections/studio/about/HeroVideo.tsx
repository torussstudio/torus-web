"use client";

import { useRef, useState } from "react";
import { HiSpeakerWave, HiSpeakerXMark } from "react-icons/hi2";
import Media from "@/components/sections/archive/Media";
import type { ArchiveMedia } from "@/lib/constants";

/** Studio hero video with a mute / unmute button. Starts muted (browsers require it for autoplay). */
export default function HeroVideo({ media }: { media: ArchiveMedia }) {
  const ref = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(true);

  const toggle = () => {
    const video = ref.current?.querySelector("video");
    if (!video) return;
    video.muted = !muted;
    if (muted) video.play().catch(() => {});
    setMuted(!muted);
  };

  return (
    <div ref={ref} className="relative">
      <Media
        media={media}
        priority
        sizes="(max-width: 1279px) 100vw, 92vw"
        className="aspect-[4/3] h-auto md:aspect-[16/8] xl:aspect-auto xl:h-760"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={muted ? "Unmute video" : "Mute video"}
        className="absolute right-12 bottom-12 z-10 flex size-44 cursor-pointer items-center justify-center rounded-full bg-[#1d1c18]/60 text-[#f9f5ec] transition-colors hover:bg-[#1d1c18]/85 focus-visible:outline-2 focus-visible:outline-offset-2 md:right-20 md:bottom-20"
      >
        {muted ? (
          <HiSpeakerXMark aria-hidden="true" className="size-20" />
        ) : (
          <HiSpeakerWave aria-hidden="true" className="size-20" />
        )}
      </button>
    </div>
  );
}
