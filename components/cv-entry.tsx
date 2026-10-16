import Link from "next/link";
import type { Locale } from "@/lib/site";

export function CvEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className="cv-entry" aria-labelledby="cv-entry-title" data-motion-scene="section">
    <div className="cv-entry-art" aria-hidden="true"><span>J / L</span><i /><i /><i /><small>CURRICULUM VITAE<br />06 AUG 2026 · EN / 中文</small></div>
    <div><p className="eyebrow">{zh ? "履历 / 两种语言，同一段经历" : "Curriculum vitae / Two languages. One journey."}</p><h2 id="cv-entry-title">{zh ? "经历，展开来看。" : "The experience, in full."}</h2><p>{zh ? "从系统工程到管理与业务实践。在线阅读完整履历，选择原稿版式或便于查找的文字视图。" : "From systems engineering to management and business practice. Read the full CV in its original layout or a searchable text view."}</p><div className="cv-entry-links"><Link href={`${zh ? "/zh" : ""}/cv/chinese`} lang="zh-CN"><span>中文简历</span><small>4 {zh ? "页 · 在线阅读" : "pages · Read online"}</small><b aria-hidden="true">↗</b></Link><Link href={`${zh ? "/zh" : ""}/cv/english`} lang="en"><span>English CV</span><small>4 {zh ? "页 · 在线阅读" : "pages · Read online"}</small><b aria-hidden="true">↗</b></Link></div><p className="cv-edition">{zh ? "2026 年 8 月 6 日版 · 公开阅读版已移除直接联系方式。" : "Edition: 6 August 2026 · Direct contact details omitted in this public reading edition."}</p></div>
  </section>;
}
