import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {UpCloseCase} from "@/components/work/upclose-case";
export const metadata:Metadata={title:"UpClose：走近一份工作，再作选择",description:"NUS 七人团队的产品与品牌方案：对照 69 份问卷、六阶段职业探索与三种体验形式，再带走一张自己的职业会谈准备单。",alternates:{canonical:"/zh/work/upclose",languages:{en:"/work/upclose","zh-CN":"/zh/work/upclose"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/upclose"><UpCloseCase locale="zh"/></SiteShell>;}
