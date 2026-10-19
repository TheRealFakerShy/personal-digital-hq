import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { AccountSpace } from "@/components/community/account-space";
export const metadata: Metadata = {"title": "账户与阅读空间", "description": "继续阅读收藏的内容，备份与导入本机清单，并找到文章评论与账户入口。", "alternates": {"canonical": "/zh/account", "languages": {"en": "/account", "zh-CN": "/zh/account"}}};
export default function Page() { return <SiteShell locale="zh" alternateHref="/account"><AccountSpace locale="zh" /></SiteShell>; }
