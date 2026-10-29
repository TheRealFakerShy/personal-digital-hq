import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {UpCloseCase} from "@/components/work/upclose-case";
export const metadata:Metadata={title:"UpClose — Beyond a Job Title",description:"A NUS team concept, 69 survey responses and six stages of career exploration, with source-linked findings and a conversation brief to take away.",alternates:{canonical:"/work/upclose",languages:{en:"/work/upclose","zh-CN":"/zh/work/upclose"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/upclose"><UpCloseCase locale="en"/></SiteShell>;}
