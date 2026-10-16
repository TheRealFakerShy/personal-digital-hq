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
  return { title: "CV · " + (edition === "chinese" ? "Chinese" : "English"), description: "Read Jinglin (Ronaldo) Li’s CV in English or Chinese, with original-layout and accessible text views.", alternates: { canonical: path, languages: { en: path, "zh-CN": "/zh" + path } } };
}
export default async function Page({ params }: Props) {
  const { edition } = await params;
  if (edition !== "english" && edition !== "chinese") notFound();
  return <SiteShell locale="en" alternateHref={"/zh/cv/" + edition}><CvPage locale="en" documentLanguage={edition === "chinese" ? "zh" : "en"} /></SiteShell>;
}
