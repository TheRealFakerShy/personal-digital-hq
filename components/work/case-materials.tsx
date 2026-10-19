import Link from "next/link";
import type { Locale } from "@/lib/site";
import type { WorkCaseId } from "@/lib/work-case-connections";

type Material = { href: string; en: [string, string, string]; zh: [string, string, string] };
const materials: Record<WorkCaseId, Material[]> = {
  kopi: [
    { href: "/work/kopi-and-co#kopi-live-heading", en: ["Submitted artifact", "The working prototype", "Explore the final group prototype with its synthetic product data."], zh: ["已提交成果", "可操作的小组终稿", "打开团队提交的原型，查看合成产品数据与三屏操作。"] },
    { href: "/work/kopi-and-co#kopi-contribution-heading", en: ["Contribution record", "My work and the version history", "Read the personal branch alongside the group submission and authorship notes."], zh: ["贡献说明", "我的工作与版本记录", "对照个人分支、小组终稿与作者说明，了解各自的工作范围。"] },
    { href: "/work/kopi-and-co#kopi-process-title", en: ["Retrospective", "The process archive", "Follow the initial dataset, personal V0, final group artifact and later reflection."], zh: ["过程复盘", "从起始材料到小组终稿", "沿着起始数据、个人 V0、小组成果与后续反思，展开过程档案。"] },
  ],
  requirements: [
    { href: "/cv/english", en: ["Experience record", "The CV account", "The August 2026 edition records the workflows, deliverables and cross-functional handoffs."], zh: ["经历记录", "简历中的工作经历", "2026 年 8 月版简历记录了涉及的工作流、交付物与跨部门协作。"] },
    { href: "/work/requirements-to-rules#requirements-trace-title", en: ["Method demonstration", "The trace desk", "Inspect six fictional situations across requirements, fields, interface behaviour and acceptance."], zh: ["方法演示", "需求追踪台", "用六种虚构情境，对照需求、字段、界面行为与验收标准。"] },
    { href: "/work#workflow-notebook", en: ["Interactive demonstration", "Edit the request yourself", "Change the fields in the fictional notebook and inspect the route."], zh: ["交互演示", "自己改一次申请", "在虚构的工作方法实验台中修改字段，查看流程去向。"] },
  ],
  sustainability: [
    { href: "/cv/english", en: ["Experience record", "The CV account", "Read the team role and the separate SYSEN 5190 individual project management plan."], zh: ["经历记录", "简历中的项目与个人计划", "查看团队角色，以及另行完成的 SYSEN 5190 个人项目管理计划。"] },
    { href: "/work/sustainable-education#cusd-sourcebook-title", en: ["Original-work reader", "Three moments, four design questions", "Read the individual management plan alongside the Spring and Fall 2023 team reports."], zh: ["原作对读", "三个时期，四组设计问题", "对照个人管理计划与 2023 年春秋两学期团队报告，展开方案与未解决项。"] },
    { href: "/work/sustainable-education#systems-map-title", en: ["Method demonstration", "The map and change rehearsal", "Inspect relationships, then open hypothetical situations about costs, upkeep and user needs."], zh: ["方法演示", "关系图与变更练习", "点选系统关系，再展开成本、维护和使用者需求变化的假设情境。"] },
  ],
};
export function CaseMaterials({ locale, current }: { locale: Locale; current: WorkCaseId }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "";
  const next = current === "kopi" ? [{href:"/work/decision-theatre",en:"Make your own choice in the decision episode",zh:"进入决策剧场，作一次自己的选择"}] : current === "requirements" ? [{href:"/life/notes/what-a-handoff-needs",en:"A personal note on what the next person needs",zh:"读一篇关于交接的个人札记"},{href:"/work/requirements-to-rules#rule-change-title",en:"Compare a rule change",zh:"对照规则修改前后"},{href:"/work/requirements-to-rules#requirements-handoff-title",en:"Review the handoff",zh:"再看交接前的检查"}] : [{href:"/work/sustainable-education#cusd-lifecycle-title",en:"Read the individual life-cycle report",zh:"展开个人生命周期报告"}];
  return <section className="case-desk case-materials" aria-labelledby="case-materials-title" data-motion-scene="section"><header><p className="eyebrow">{zh ? "材料导览 / 顺着内容继续读" : "MATERIAL GUIDE / FOLLOW THE WORK"}</p><h2 id="case-materials-title" tabIndex={-1} data-reading-section="">{zh ? "案例背后，还可以展开看什么？" : "Open the material behind the case."}</h2><p>{zh ? "每个入口都标明材料类型，可以回看经历，也可以直接操作原型或方法示例。" : "Each entry identifies the kind of material: an experience record, a submitted artifact or a later method example."}</p></header><div className="material-cards">{materials[current].map((item, index) => { const [kind, title, body] = item[locale], href = item.href === "/cv/english" && zh ? "/cv/chinese" : item.href; return <Link href={`${prefix}${href}`} key={item.href}><span className="eyebrow">0{index + 1} / {kind}</span><h3>{title}</h3><p>{body}</p><span className="material-open">{zh ? "展开阅读" : "Open material"}<b aria-hidden="true">↗</b></span></Link>; })}</div><nav className="material-next" aria-label={zh?"继续到对应的工具与复盘":"Continue to the related tool and review"}>{next.map(item=><Link key={item.href} href={`${prefix}${item.href}`}>{item[locale]} ↗</Link>)}</nav><Link className="comparison-return" href={`${prefix}/work#case-comparison-title`}>{zh ? "回到三个案例的方法对照" : "Compare the methods across three cases"} ↗</Link></section>;
}
