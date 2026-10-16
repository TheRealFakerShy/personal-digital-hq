import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ArtNotebook} from "@/components/gaming/art-notebook";
export const metadata:Metadata={title:"Creative Notebook: From Character to Scene",description:"Three FFXIV-inspired images, with the character briefs and revision decisions behind them.",alternates:{canonical:"/gaming/art-notebook",languages:{en:"/gaming/art-notebook","zh-CN":"/zh/gaming/art-notebook"}},openGraph:{type:"article",title:"Creative Notebook: From Character to Scene",description:"Three FFXIV-inspired images, with the character briefs and revision decisions behind them.",images:[{url:"/art/astral-lecturer.webp",width:1122,height:1402,alt:"Creative Notebook: From Character to Scene"}]}};
export default function Page(){return <SiteShell locale="en" route="gaming" alternateHref="/zh/gaming/art-notebook"><ArtNotebook locale="en"/></SiteShell>;}
