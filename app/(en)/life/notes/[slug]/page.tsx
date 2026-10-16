import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import { NotePage } from "@/components/life/note-page";
import { lifeNotes, noteFor } from "@/lib/life-notes";
export const dynamicParams = false;
export function generateStaticParams() { return lifeNotes.map(note => ({slug:note.slug})); }
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params, note=noteFor(slug); if(!note)return {};
 return {title:note.en.title,description:note.en.deck,alternates:{canonical:`${note.href}`,languages:{en:note.href,"zh-CN":`/zh${note.href}`}}};
}
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params,note=noteFor(slug);if(!note)notFound();
 return <SiteShell locale="en" route="life" alternateHref={`/zh${note.href}`}><NotePage note={note} locale="en"/></SiteShell>;
}
