import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { CityObservatory } from "@/components/city-observatory/city-observatory";
export const metadata: Metadata = {title:"City observatory",description:"Search worldwide cities and compare weather and air-quality forecasts, with local time, daylight and on-demand updates.",alternates:{canonical:"/life/city-observatory",languages:{en:"/life/city-observatory","zh-CN":"/zh/life/city-observatory"}}};
export default function Page(){return <SiteShell locale="en" route="life" alternateHref="/zh/life/city-observatory"><CityObservatory locale="en"/></SiteShell>;}
