import Link from "next/link";
import { HiArrowTurnDownRight } from "react-icons/hi2";
import { cn } from "@/lib/utils";

/** Green "↳ EXPLORE …" link used across the studio page. */
export function ExploreLink({
  label,
  href,
  className,
}: {
  label: string;
  href: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-44 items-center gap-8 text-[13px] leading-[1.3] tracking-[0.05em] text-[#3da32e] uppercase xl:min-h-0 xl:gap-12 xl:text-[length:max(13px,calc(var(--spacing)*23))]",
        className,
      )}
    >
      <HiArrowTurnDownRight
        aria-hidden="true"
        className="-mt-4 size-13 shrink-0 transition-transform duration-300 group-hover:translate-x-4 motion-reduce:transition-none xl:-mt-6 xl:size-[max(13px,calc(var(--spacing)*20))]"
      />
      <span>{label}</span>
    </Link>
  );
}

/** Row of overlapping outline circles (1 = Creative, 2 = Editions, 3 = Cohort). */
export function Circles({
  count,
  className,
  circleClassName,
  overlapClassName,
}: {
  count: number;
  className?: string;
  /** size + fill of each circle */
  circleClassName?: string;
  /** negative margin applied to every circle after the first */
  overlapClassName?: string;
}) {
  return (
    <span aria-hidden="true" data-no-draw data-sfx="circles" className={cn("flex", className)}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={cn(
            "block shrink-0 rounded-full border border-[#38362e]",
            circleClassName,
            i > 0 && overlapClassName,
          )}
        />
      ))}
    </span>
  );
}

/** "[ LABEL ]" section label. */
export function Label({ children, className }: { children: string; className?: string }) {
  return (
    <p
      data-reveal
      className={cn(
        "block text-[13px] leading-[1.3333] tracking-[0.05em] text-[#999688] uppercase xl:text-[length:max(12px,calc(var(--spacing)*24))]",
        className,
      )}
    >
      [ {children} ]
    </p>
  );
}
