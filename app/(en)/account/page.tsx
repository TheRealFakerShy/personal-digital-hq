import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { AccountSpace } from "@/components/community/account-space";
export const metadata: Metadata = {"title": "Account & Reading Space", "description": "Email registration and sign-in, with a separate home for local reading, drafts, decision records and encrypted transfers.", "alternates": {"canonical": "/account", "languages": {"en": "/account", "zh-CN": "/zh/account"}}};
export default function Page() { return <SiteShell locale="en" alternateHref="/zh/account"><AccountSpace locale="en" /></SiteShell>; }
