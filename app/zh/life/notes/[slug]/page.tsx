import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import { NotePage } from "@/components/life/note-page";
import { lifeNotes, noteFor } from "@/lib/life-notes";
export const dynamicParams = false;
export function generateStaticParams() { return lifeNotes.map(note => ({slug:note.slug})); }
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params, note=noteFor(slug); if(!note)return {};
 return {title:note.zh.title,description:note.zh.deck,alternates:{canonical:`/zh${note.href}`,languages:{en:note.href,"zh-CN":`/zh${note.href}`}}};
}
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params,note=noteFor(slug);if(!note)notFound();
 return <SiteShell locale="zh" route="life" alternateHref={`${note.href}`}><NotePage note={note} locale="zh"/></SiteShell>;
}
