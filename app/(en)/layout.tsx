import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/site";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Ronaldo Li — Personal Digital HQ", template: "%s — Ronaldo Li" },
  description: "One mind. Four signals: work, Formula 1, gaming, and life.",
  alternates: { canonical: "/", languages: { en: "/", "zh-CN": "/zh" } },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
