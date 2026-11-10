import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {RaceVaultCase} from "@/components/formula-1/race-vault-case";
export const metadata:Metadata={title:"赛车回放室 · 回看、比较与好友挑战",description:"重看六车比赛，比较不同车手与圈数的速度和用时，分析驾驶状态，导出回放，并把成绩分享给朋友挑战。",alternates:{canonical:"/zh/formula-1/race-vault",languages:{en:"/formula-1/race-vault","zh-CN":"/zh/formula-1/race-vault"}}};
export default function Page(){return <SiteShell locale="zh" route="formula-1" alternateHref="/formula-1/race-vault"><RaceVaultCase locale="zh"/></SiteShell>;}
