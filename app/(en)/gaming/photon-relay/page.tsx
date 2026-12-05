import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { PhotonPage } from "@/components/photon-relay/photon-page";
import { photonDescription, photonPath, photonTitle } from "@/lib/photon-relay";
export const metadata: Metadata = {
  title: photonTitle.en, description: photonDescription.en,
  alternates: { canonical: photonPath, languages: { en: photonPath, "zh-CN": "/zh" + photonPath } },
  openGraph: { title: photonTitle.en, description: photonDescription.en, url: photonPath, images: [{ url: "/images/og/photon-relay-en.png", width: 1200, height: 630, alt: "Photon Relay — mirrors, split beams and a glowing target" }] },
  twitter: { card: "summary_large_image", title: photonTitle.en, description: photonDescription.en, images: ["/images/og/photon-relay-en.png"] },
};
export default function Page() { return <SiteShell locale="en" alternateHref={"/zh" + photonPath}><PhotonPage locale="en"/></SiteShell>; }
