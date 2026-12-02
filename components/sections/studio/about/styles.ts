import { t } from "@/components/sections/archive/styles";

// =========================================================
// STUDIO PAGE — shared Tailwind class strings
// Same type scale as the archive/home pages (archive/styles.ts):
// phone + tablet use plain px, every xl: number is a px value
// of the 1920px artboard.
// =========================================================

export const s = {
  inner: t.inner,
  label: t.label,

  // page side padding (design: 152 on 1920)
  pad: "px-24 md:px-40 xl:px-152",

  // tinted band behind alternate sections
  band: "bg-[var(--page-band)]",

  // green highlight inside copy
  accent: "text-[#3da32e]",

  // hero heading — "An independent multidisciplinary…" (same size as the
  // largest statements on the archive pages)
  hero: "font-trial font-normal text-[length:clamp(32px,7vw,46px)] leading-[1.15] xl:text-[length:max(32px,calc(var(--spacing)*76))] xl:leading-[1.12]",

  // section titles — "Three Expressions.", "Creative" (= archive h2)
  display: t.h2,

  // closing heading — "One project at a time."
  giant:
    "font-trial font-normal text-[length:clamp(32px,7vw,46px)] leading-[1.15] xl:text-[length:max(32px,calc(var(--spacing)*76))] xl:leading-[1.12]",

  // centred statement — "Good creative work…" (= archive statement size)
  statement:
    "font-trial font-normal text-[length:clamp(26px,5.4vw,40px)] leading-[1.25] xl:text-[length:max(26px,calc(var(--spacing)*58))] xl:leading-[1.2]",

  // sub headings — "Toruss was never built…" (= archive lead size)
  h2: "font-trial font-normal text-[length:clamp(22px,4.4vw,32px)] leading-[1.2] md:text-[length:clamp(24px,3vw,32px)] xl:text-[length:max(22px,calc(var(--spacing)*49))]",

  // sub headings in the body font (Clash) — "Toruss was never built…"
  // (= archive "large Clash statements")
  h2Sans: t.lead,

  // step lines in the body font — "Branding led to communication."
  h3Sans:
    "font-clash text-[length:clamp(21px,4vw,28px)] leading-[1.2] tracking-[0.05em] xl:text-[length:max(21px,calc(var(--spacing)*44))]",

  // step lines (serif)
  h3:"font-trial font-normal text-[length:clamp(21px,4vw,28px)] leading-[1.2] xl:text-[length:max(21px,calc(var(--spacing)*44))]",

  // medium serif copy — "Alongside commercial projects…"
  mid: "font-trial font-normal text-[length:clamp(20px,3.6vw,26px)] leading-[1.3] xl:text-[length:max(20px,calc(var(--spacing)*40))] xl:leading-[1.25]",

  // small serif headings — "Toruss was founded in 2017…"
  h4: "font-trial font-normal text-[length:clamp(20px,3.4vw,24px)] leading-[1.3] xl:text-[length:max(19px,calc(var(--spacing)*36))] xl:leading-[1.25]",

  // paragraph after a heading — "What began primarily with branding…"
  lead: t.body,

  // place names — "North America"
  region:
    "font-trial font-normal text-[length:clamp(19px,3.6vw,24px)] leading-[1.2] xl:text-[length:max(20px,calc(var(--spacing)*40))]",

  // body copy (= archive body)
  small: t.body,

  // green "01" above a block
  num: "block text-[12px] tracking-[0.05em] text-[#3da32e] xl:text-[length:max(11px,calc(var(--spacing)*20))]",

  // grey "01" beside a timeline marker
  numMuted: "text-[12px] tracking-[0.05em] text-[#999688] xl:text-[length:max(11px,calc(var(--spacing)*20))]",

  // timeline square on a vertical rule
  marker: "block size-7 transition-colors duration-500 motion-reduce:transition-none xl:size-11",
};
