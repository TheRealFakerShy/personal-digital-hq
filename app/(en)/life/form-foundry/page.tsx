import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { FoundryPage } from "@/components/form-foundry/foundry-page";
import { foundryDescription, foundryPath, foundryTitle } from "@/lib/form-foundry";
export const metadata: Metadata = {
  title: foundryTitle.en, description: foundryDescription.en,
  alternates: { canonical: foundryPath, languages: { en: foundryPath, "zh-CN": "/zh" + foundryPath } },
  openGraph: { title: foundryTitle.en, description: foundryDescription.en, url: foundryPath, images: [{ url: "/images/og/form-foundry-en.png", width: 1200, height: 630, alt: "Form Foundry — a continuous torus generated from a parametric mesh" }] },
  twitter: { card: "summary_large_image", title: foundryTitle.en, description: foundryDescription.en, images: ["/images/og/form-foundry-en.png"] },
};
export default function Page() { return <SiteShell locale="en" alternateHref={"/zh" + foundryPath}><FoundryPage locale="en"/></SiteShell>; }
