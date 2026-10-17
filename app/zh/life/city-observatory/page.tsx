import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { CityObservatory } from "@/components/city-observatory/city-observatory";
export const metadata: Metadata = {title:"城市观察台",description:"用中文或英文检索全球城市，比较天气与空气质量预报，查看当地时间、日光和时差。自带保存的数据，可按需更新。",alternates:{canonical:"/zh/life/city-observatory",languages:{en:"/life/city-observatory","zh-CN":"/zh/life/city-observatory"}}};
export default function Page(){return <SiteShell locale="zh" route="life" alternateHref="/life/city-observatory"><CityObservatory locale="zh"/></SiteShell>;}
