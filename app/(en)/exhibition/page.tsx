import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ExhibitionPage} from "@/components/exhibition/exhibition-page";
export const metadata:Metadata={title:"Look closer. | The Originals",description:"Nine selected originals across NUS interfaces, Cornell model figures and AI-assisted character studies. Inspect, compare and explore eighteen annotated details beside the original context.",alternates:{canonical:"/exhibition",languages:{en:"/exhibition","zh-CN":"/zh/exhibition"}}};
export default function Page(){return <SiteShell locale="en" alternateHref="/zh/exhibition"><ExhibitionPage locale="en"/></SiteShell>;}
