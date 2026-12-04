import type { Metadata } from "next";
import "./globals.css";

import { heading, body, nav } from "./fonts";
import SmoothScrollLoader from "@/components/common/SmoothScrollLoader";
import MediaLoading from "@/components/common/MediaLoading";
import ContactIcons from "@/components/sections/home/ContactIcons";

export const metadata: Metadata = {
  title: "Toruss",
  description: "Studio Website",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${heading.variable} ${body.variable} ${nav.variable}`}
    >
      {/* bottom padding keeps the sticky contact icons from covering the page end on small screens */}
      <body className="pb-[calc(60px+max(12px,env(safe-area-inset-bottom)))] lg:pb-0">
        <SmoothScrollLoader />
        <MediaLoading />
        {children}
        <ContactIcons fixed />
      </body>
    </html>
  );
}