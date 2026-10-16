import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ArtNotebook} from "@/components/gaming/art-notebook";
export const metadata:Metadata={title:"创作札记：从角色到场景",description:"三件 FF14 题材同人创作：讲师、鲶鱼精与魔罩场景，以及个人创作要求和修改过程。",alternates:{canonical:"/zh/gaming/art-notebook",languages:{en:"/gaming/art-notebook","zh-CN":"/zh/gaming/art-notebook"}},openGraph:{type:"article",title:"创作札记：从角色到场景",description:"三件 FF14 题材同人创作：讲师、鲶鱼精与魔罩场景，以及个人创作要求和修改过程。",images:[{url:"/art/astral-lecturer.webp",width:1122,height:1402,alt:"创作札记：从角色到场景"}]}};
export default function Page(){return <SiteShell locale="zh" route="gaming" alternateHref="/gaming/art-notebook"><ArtNotebook locale="zh"/></SiteShell>;}
