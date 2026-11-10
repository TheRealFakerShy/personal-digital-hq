import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {BayesLensCase} from "@/components/work/bayes-lens-case";
export const metadata:Metadata={title:"证据透镜 · 收到一条提示，判断该变多少",description:"把基础发生率、命中率与误报率放进同一张图，检查条件概率、响应代价、发生率对照与目标门槛，并保存完整实验参数。",alternates:{canonical:"/zh/work/bayes-lens",languages:{en:"/work/bayes-lens","zh-CN":"/zh/work/bayes-lens"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/bayes-lens"><BayesLensCase locale="zh"/></SiteShell>;}
