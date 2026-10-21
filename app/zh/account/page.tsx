import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { AccountSpace } from "@/components/community/account-space";
export const metadata: Metadata = {"title": "账户与阅读空间", "description": "邮箱注册与登录，分区管理本机收藏、阅读位置、评论草稿、决策日志与加密备份。", "alternates": {"canonical": "/zh/account", "languages": {"en": "/account", "zh-CN": "/zh/account"}}};
export default function Page() { return <SiteShell locale="zh" alternateHref="/account"><AccountSpace locale="zh" /></SiteShell>; }
