import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ExhibitionPage} from "@/components/exhibition/exhibition-page";
export const metadata:Metadata={title:"走近一点，再看一眼。｜原作展厅",description:"九件作品，三个展区：NUS 原型界面、康奈尔模型原图与 AI 辅助角色创作。细看原图、双图对照，点选十八处细节，再沿着来源走进完整经历。",alternates:{canonical:"/zh/exhibition",languages:{en:"/exhibition","zh-CN":"/zh/exhibition"}}};
export default function Page(){return <SiteShell locale="zh" alternateHref="/exhibition"><ExhibitionPage locale="zh"/></SiteShell>;}
