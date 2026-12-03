import type { ArchiveMedia } from "@/lib/constants";

// =========================================================
// STUDIO (About) PAGE — all copy for /studio
// ---------------------------------------------------------
// Arrays of strings are the design's line breaks (desktop only,
// see components/sections/archive/Lines.tsx).
// Images: only `alt` is set for now, so each one renders as a
// labelled placeholder. Add `src: "/images/studio/…"` to show
// the real photo.
// TODO: real hrefs for the Explore / Meet the Team / Daily Wall links.
// =========================================================

export const studioHero = {
  // label + place: no longer shown in the hero (option C)
  label: "About Toruss",
  place: "Palakkad, Kerala",
  title: ["An independent multidisciplinary", "creative studio from Palakkad, Kerala."],
  est: "Est. 2017",
  image: { src: "/videos/studio/studio-hero-poster.jpg", video: "/videos/studio/studio-hero-v3.mp4", alt: "A walk through the Toruss studio" } as ArchiveMedia,
  points: [
    { heading: ["Toruss was founded in", "2017 as a small design", "practice."] },
    {
      text: "Today, we work with businesses, founders, and institutions around the world — building brands, digital experiences, communication systems, artworks, and creative initiatives.",
    },
    {
      text: "The studio has grown across disciplines over the years, but the idea at its centre has remained fairly simple: stay curious, stay close to the work, and build things with care.",
    },
  ] as { heading?: string[]; text?: string }[],
};

export const studioStory = {
  label: "How we got here",
  heading: ["Toruss was never built", "around the idea of", "becoming the largest", "studio."],
  accent: ["It was built around the", "idea of staying close to", "the work."],
  body: "What began primarily with branding gradually expanded as the problems our clients brought us became more interconnected.",
  // each row reads "<from> led to <to>" — together they are the docx sentences word for word
  steps: [
    { from: "Branding", to: "communication." },
    { from: "Communication", to: "digital experiences." },
    { from: "Digital experiences", to: "products, campaigns, content, and systems." },
  ],
  shift: {
    left: "Alongside commercial projects, our involvement with art, workshops, exhibitions, experiments, and cultural initiatives began shaping another side of the practice.",
    right: "Over time, these different interests evolved into the",
    rightAccent: "three expressions of Toruss today.",
  },
  // TODO: add the real photos (src) and captions
  marks: {
    signature: { image: { src: "/optimized/space-workplace-a8e2f18a99e1.avif", alt: "The Toruss workplace" } as ArchiveMedia },
    seal: { image: { src: "/videos/studio/sketch-poster.jpg", video: "/videos/studio/sketch-v2.mp4", alt: "A hand sketching lettering" } as ArchiveMedia },
  },
};

export const studioPractice = {
  label: "Practice",
  heading: ["Three Expressions.", "One Studio."],
  note: ["They operate differently, but", "constantly influence one another."],
  items: [
    {
      title: "Creative",
      body: "Our commercial creative practice — working across brand strategy, identity, websites, digital products, communication systems, and creative direction.",
      cta: { label: "Explore Creative", href: "#" },
      image: { src: "/optimized/studio-creative.avif", alt: "Creative — reviewing layouts and sketches" } as ArchiveMedia,
    },
    {
      title: "Editions",
      body: "Our work with artworks and physical expression — including art consultation, sourcing, commissions, objects, merchandise, print, and publishing.",
      cta: { label: "Explore Editions", href: "#" },
      image: { src: "/optimized/studio-editions.avif", alt: "Editions — artworks reflected in a frame" } as ArchiveMedia,
    },
    {
      title: "Cohort",
      body: "Our collective and cultural practice — bringing people together through workshops, conversations, exhibitions, learning, and collaborative initiatives.",
      cta: { label: "Explore Cohort", href: "#" },
      image: { src: "/optimized/studio-cohort.avif", alt: "Cohort — workshop in progress" } as ArchiveMedia,
    },
  ],
};

export const studioPlace = {
  label: "Place",
  heading: "From Palakkad, Outwards",
  origin: "Palakkad",
  regions: ["India", "Europe", "North America", "Australia", "Middle East"],
  image: { src: "/optimized/studio-artworks.avif", alt: "Looking at artworks in the studio" } as ArchiveMedia,
  lead: "Toruss was built in Palakkad, a small town in Kerala, far from India's conventional creative centres.",
  body: ["Over the years, the work travelled considerably further than we did."],
  // shown beside the orbit diagram
  reach:
    "Today, we collaborate with clients across India, Europe, North America, Australia, and the Middle East — often working across countries, cultures, disciplines, and time zones from the same studio where the journey began.",
  contrast: {
    // vertical side label of the C2 layout
    label: "We like that contrast",
    heading: "We like that contrast.",
    body: "Being here has allowed us to build the studio on our own terms, while travel, technology, collaborations, and the people we work with keep us connected to a much wider world.",
    statement: ["Good creative work,", "we've discovered, doesn't", "particularly care about"],
    accent: "pin codes.",
  },
};

export const studioPeople = {
  label: "People",
  heading: ["The People", "Behind It"],
  intro:
    "Toruss is a close-knit team of designers, developers, strategists, writers, artists, filmmakers, and other creative people working together from one studio.",
  culture:
    "The culture around the work has grown fairly naturally — through shared meals, workshops, screenings, trips, experiments, celebrations, conversations, occasional disagreements, and the everyday business of figuring things out together.",
  aside: {
    heading: "Nothing particularly",
    accent: "theatrical.",
    body: "We're fairly normal people who happen to enjoy making things together.",
  },
  closing:
    "And somewhere between the serious work, ordinary days, unexpected conversations, and mild chaos, good ideas occasionally appear.",
  links: [
    { label: "Meet the Team", href: "#" },
    { label: "The Daily Wall", href: "#" },
  ],
  images: [
    { src: "/optimized/studio-hero-interior.avif", alt: "The team in the studio" },
    { alt: "Working together at a desk" },
    { alt: "A conversation at the desk" },
  ] as ArchiveMedia[],
};

export const studioAhead = {
  label: "Ahead",
  heading: ["What We're Building", "Towards"],
  items: [
    {
      heading: ["We see Toruss gradually", "becoming more than a", "commercial creative", "studio."],
      body: "Over time, we hope to build a wider practice around design, art, education, publishing, cultural programmes, creative technology, and public initiatives — while continuing to work with ambitious businesses around the world.",
      image: { src: "/optimized/studio-floor.avif", alt: "The team sorting sticky notes on a long table" } as ArchiveMedia,
    },
    {
      heading: ["And we'd like much of that to", "happen from"],
      accent: "Palakkad.",
      body: "There is something exciting to us about proving that globally relevant creative work, meaningful cultural activity, and strong creative communities don't have to belong only to major cities.",
      image: { src: "/optimized/studio-team-work.avif", alt: "Two of the team at work" } as ArchiveMedia,
    },
  ] as { heading: string[]; accent?: string; body: string; image: ArchiveMedia }[],
};

export const studioClosing = {
  label: "We're still early in that journey",
  // CL7: the label is shown as the first sentence of the body instead
  intro: "We're still early in that journey.",
  heading: ["One project", "at a time."],
  body: ["For now, we keep working, experimenting, learning,", "and building."],
  cta: { label: "Explore our work", href: "/#selected-archive" },
};
