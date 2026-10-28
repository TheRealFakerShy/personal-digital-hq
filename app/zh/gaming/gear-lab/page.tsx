import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {GearLab} from "@/components/gaming/gear-lab";
export const metadata:Metadata={title:"折光 · FF14国服配装工作台",description:"选择职业、等级与副本，比较同步后的装备属性。浏览器本机搜索、手动搭配、保存、分享与项目导入导出。",alternates:{canonical:"/zh/gaming/gear-lab",languages:{en:"/gaming/gear-lab","zh-CN":"/zh/gaming/gear-lab"}}};
export default function Page(){return <SiteShell locale="zh" route="gaming" alternateHref="/gaming/gear-lab"><GearLab locale="zh"/></SiteShell>;}
