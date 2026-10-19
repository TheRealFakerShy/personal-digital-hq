import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { AccountSpace } from "@/components/community/account-space";
export const metadata: Metadata = {"title": "Account & Reading Space", "description": "Resume saved reading positions, encrypt a portable workspace and manage local reading and tool records.", "alternates": {"canonical": "/account", "languages": {"en": "/account", "zh-CN": "/zh/account"}}};
export default function Page() { return <SiteShell locale="en" alternateHref="/zh/account"><AccountSpace locale="en" /></SiteShell>; }
