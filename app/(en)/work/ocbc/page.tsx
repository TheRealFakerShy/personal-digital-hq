import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {OcbcCase} from "@/components/work/ocbc-case";
export const metadata:Metadata={title:"Digital Capability, Measurable Return — OCBC Course Case",description:"A NUS team proposal examined through service, expenses, cash and staged funding, with a two-site pilot rehearsal, review conditions and scenario comparison.",alternates:{canonical:"/work/ocbc",languages:{en:"/work/ocbc","zh-CN":"/zh/work/ocbc"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/ocbc"><OcbcCase locale="en"/></SiteShell>;}
