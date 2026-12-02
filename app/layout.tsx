import type { Metadata } from "next";
import "./globals.css";

import { heading, body, nav } from "./fonts";
import SmoothScrollLoader from "@/components/common/SmoothScrollLoader";
import MediaLoading from "@/components/common/MediaLoading";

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
      <body>
        <SmoothScrollLoader />
        <MediaLoading />
        {children}
      </body>
    </html>
  );
}