import type { Metadata } from "next";
import { FlowRelayPage } from "@/components/flow-relay/flow-relay-page";
import { SiteShell } from "@/components/site-shell";
import { relayDescription, relayPath, relayTitle } from "@/lib/flow-relay";

export const metadata: Metadata = {
  title: relayTitle.zh,
  description: relayDescription.zh,
  alternates: { canonical: "/zh" + relayPath, languages: { en: relayPath, "zh-CN": "/zh" + relayPath } },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref={relayPath}><FlowRelayPage locale="zh"/></SiteShell>;
}
