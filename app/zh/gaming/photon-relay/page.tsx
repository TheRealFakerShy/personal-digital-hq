import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { PhotonPage } from "@/components/photon-relay/photon-page";
import { photonDescription, photonPath, photonTitle } from "@/lib/photon-relay";
export const metadata: Metadata = {
  title: photonTitle.zh, description: photonDescription.zh,
  alternates: { canonical: "/zh" + photonPath, languages: { en: photonPath, "zh-CN": "/zh" + photonPath } },
  openGraph: { title: photonTitle.zh, description: photonDescription.zh, url: "/zh" + photonPath, locale: "zh_CN", images: [{ url: "/images/og/photon-relay-zh.png", width: 1200, height: 630, alt: "光子接力：反射镜、分支光束与亮起的目标" }] },
  twitter: { card: "summary_large_image", title: photonTitle.zh, description: photonDescription.zh, images: ["/images/og/photon-relay-zh.png"] },
};
export default function Page() { return <SiteShell locale="zh" alternateHref={photonPath}><PhotonPage locale="zh"/></SiteShell>; }
