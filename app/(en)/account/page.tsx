import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { AccountSpace } from "@/components/community/account-space";
export const metadata: Metadata = {"title": "Account & Reading Space", "description": "Return to saved stories, manage local reading-list backups and find comment account access.", "alternates": {"canonical": "/account", "languages": {"en": "/account", "zh-CN": "/zh/account"}}};
export default function Page() { return <SiteShell locale="en" alternateHref="/zh/account"><AccountSpace locale="en" /></SiteShell>; }
