import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import { CvPage } from "@/components/cv-page";
import "@/styles/cv.css";

export const dynamicParams = false;
export function generateStaticParams() { return [{ edition: "english" }, { edition: "chinese" }]; }
type Props = { params: Promise<{ edition: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { edition } = await params;
  const path = "/cv/" + edition;
  return { title: "简历 · " + (edition === "chinese" ? "中文" : "英文"), description: "在线阅读李京霖的中英文简历：原稿版式、文字阅读、查找与全屏。", alternates: { canonical: "/zh" + path, languages: { en: path, "zh-CN": "/zh" + path } } };
}
export default async function Page({ params }: Props) {
  const { edition } = await params;
  if (edition !== "english" && edition !== "chinese") notFound();
  return <SiteShell locale="zh" alternateHref={"/cv/" + edition}><CvPage locale="zh" documentLanguage={edition === "chinese" ? "zh" : "en"} /></SiteShell>;
}
