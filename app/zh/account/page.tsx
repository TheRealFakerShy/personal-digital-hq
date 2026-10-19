import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { AccountSpace } from "@/components/community/account-space";
export const metadata: Metadata = {"title": "账户与阅读空间", "description": "继续上次阅读，加密迁移收藏、出钓手记和高难准备记录，管理本机阅读空间。", "alternates": {"canonical": "/zh/account", "languages": {"en": "/account", "zh-CN": "/zh/account"}}};
export default function Page() { return <SiteShell locale="zh" alternateHref="/account"><AccountSpace locale="zh" /></SiteShell>; }
