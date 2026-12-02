import type { Metadata } from "next";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import ArchiveReveal from "@/components/sections/archive/ArchiveReveal";
import StudioHero from "@/components/sections/studio/about/StudioHero";
import StudioStory from "@/components/sections/studio/about/StudioStory";
import StudioPractice from "@/components/sections/studio/about/StudioPractice";
import StudioSpaces from "@/components/sections/home/Artwork";
import StudioPlace from "@/components/sections/studio/about/StudioPlace";
import StudioPeople from "@/components/sections/studio/about/StudioPeople";
import StudioAhead from "@/components/sections/studio/about/StudioAhead";
import StudioClosing from "@/components/sections/studio/about/StudioClosing";
import StudioFx from "@/components/sections/studio/about/StudioFx";

export const metadata: Metadata = {
  title: "Studio — Toruss",
  description: "An independent multidisciplinary creative studio from Palakkad, Kerala.",
};

export default function StudioPage() {
  return (
    <main>
      <Navbar />

      <ArchiveReveal>
        <StudioHero />
        <StudioStory />
        <StudioSpaces />
        <StudioPractice />
        <StudioPlace />
        <StudioPeople />
        <StudioAhead />
        <StudioClosing />
        <StudioFx />
      </ArchiveReveal>

      <Footer />
    </main>
  );
}
