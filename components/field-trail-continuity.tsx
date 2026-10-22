"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { activeFieldTrail, fieldTrailHref } from "@/lib/field-trail-guide";
import type { Locale } from "@/lib/site";
export function FieldTrailContinuity({locale}:{locale:Locale}) {
 const pathname=usePathname(),params=useSearchParams(),active=activeFieldTrail(params.toString(),pathname,locale),zh=locale==="zh";
 if(!active)return null;
 const {trail,index,guide}=active,prompt=guide.stops[index][locale],prefix=zh?"/zh":"";
 return <aside className="field-trail-continuity" aria-label={zh?"当前专题路线":"Current reading route"}><div><span className="eyebrow">{zh?"专题路线":"READING ROUTE"} · 0{index+1}/03</span><strong>{trail[locale][0]}</strong></div><details key={`${trail.id}-${index}`}><summary>{zh?"这一站，看什么？":"What should I look for here?"}</summary><p>{prompt[0]}</p><blockquote>{prompt[1]}</blockquote><p>{prompt[2]}</p></details><nav aria-label={zh?"专题路线导航":"Reading route navigation"}>{index>0?<Link href={fieldTrailHref(trail.id,index-1,locale)!}>← {zh?"上一站":"Previous stop"}</Link>:null}{index<2?<Link className="trail-next" href={fieldTrailHref(trail.id,index+1,locale)!}>{zh?"下一站":"Next stop"} →</Link>:<Link className="trail-next" href={`${prefix}/explore#field-trail-${trail.id}`}>{zh?"回到路线，写下复盘":"Return to the route reflection"} →</Link>}<Link href={`${prefix}/explore#field-trail-${trail.id}`}>{zh?"路线与手记":"Route & workbook"}</Link><Link href={fieldTrailHref(trail.id,index,zh?"en":"zh")!} hrefLang={zh?"en":"zh-CN"} lang={zh?"en":"zh-CN"}>{zh?"English":"简体中文"}</Link></nav></aside>;
}
