import Link from "next/link";
import type { Locale } from "@/lib/site";

export function CourseArchive({ locale }: { locale: Locale }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "";
  const entries = [
    { path: "/work/sustainable-education#cusd-sourcebook-title", mark: "01", meta: "CUSD / 2022–2023", title: zh ? "学校怎样回应社区？" : "How does a school respond to its community?", body: zh ? "对读个人管理计划与两学期团队报告，看看用水、花园、教室与需求核查怎样联系起来。" : "Read the individual plan alongside two team reports: water, gardens, classrooms and requirements." },
    { path: "/work/urban-systems", mark: "02", meta: "CORNELL / CITY SYSTEMS", title: zh ? "城市里的选择，怎样比较？" : "How do we compare choices in a city?", body: zh ? "从绿道候选方案到单车站点，再到街区品牌，把模型、使用体验和信息入口放在一起看。" : "Greenway candidates, bike stations and district branding connect models with experience and information." },
    { path: "/work/service-planning", mark: "03", meta: "BON APPÉTIT / SYSEN 5930", title: zh ? "项目进展，究竟该看什么？" : "What tells us a project is progressing?", body: zh ? "从我负责的成本管理章节出发，比较计划、完成量与支出，也试试只看一个数字会漏掉什么。" : "Start with my cost-management chapter, then compare planned work, completed work and spend." },
  ];
  return <section className="course-archive" aria-labelledby="course-archive-title" data-motion-scene="section"><header><p className="eyebrow">{zh ? "回到原作 / 把经历展开来读" : "BACK TO THE ORIGINALS / OPEN THE WORK"}</p><h2 id="course-archive-title">{zh ? "简历里的几行，还有很多可以继续聊。" : "A few lines on a CV can open into a longer story."}</h2><p>{zh ? "康奈尔时期的报告与计划，留下了具体的设计、假设和未解决项。我把这些材料重新整理成专题，也做了一些可以亲手尝试的实验。" : "Reports and plans from Cornell preserve specific designs, assumptions and open questions. I have revisited that material in these notebooks, with experiments you can try."}</p></header><div>{entries.map(entry => <Link key={entry.path} href={`${prefix}${entry.path}`}><span className="archive-number" aria-hidden="true">{entry.mark}</span><p className="eyebrow">{entry.meta}</p><h3>{entry.title}</h3><p>{entry.body}</p><span className="archive-open">{zh ? "从这里展开" : "Open the notebook"} ↗</span></Link>)}</div></section>;
}
