import type {Metadata} from "next";
import {DecisionTheatre} from "@/components/work/decision-theatre";
import {SiteShell} from "@/components/site-shell";
export const metadata:Metadata={title:"Kopi 决策剧场：这次，轮到你作决定",description:"选择关注目标、查看三个合成门店样本，再把你的下一步与原作依据放在一起复盘。",alternates:{canonical:"/zh/work/decision-theatre",languages:{en:"/work/decision-theatre","zh-CN":"/zh/work/decision-theatre"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/decision-theatre"><DecisionTheatre locale="zh"/></SiteShell>;}
