import type { Metadata } from "next";
import { FlowRelayPage } from "@/components/flow-relay/flow-relay-page";
import { SiteShell } from "@/components/site-shell";
import { relayDescription, relayPath, relayTitle } from "@/lib/flow-relay";

export const metadata: Metadata = {
  title: relayTitle.en,
  description: relayDescription.en,
  alternates: { canonical: relayPath, languages: { en: relayPath, "zh-CN": "/zh" + relayPath } },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref={"/zh" + relayPath}><FlowRelayPage locale="en"/></SiteShell>;
}
