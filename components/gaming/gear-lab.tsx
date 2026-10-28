"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import type {Locale} from "@/lib/site";
import styles from "./gear-lab.module.css";

export function GearLab({locale}:{locale:Locale}){
 const frame=useRef<HTMLIFrameElement>(null),[height,setHeight]=useState(1800);const zh=locale==="zh";
 useEffect(()=>{const receive=(e:MessageEvent)=>{if(e.origin!==location.origin||e.source!==frame.current?.contentWindow||e.data?.type!=="prism-height")return;const n=e.data.height;if(typeof n==="number"&&Number.isFinite(n))setHeight(Math.max(700,Math.min(18000,Math.ceil(n))));};window.addEventListener("message",receive);return()=>window.removeEventListener("message",receive);},[]);
 return <article className={styles.page} lang={zh?"zh-CN":"en"}><header className={styles.heading}><div><p className="eyebrow">PRISM XIV</p><h1>{zh?"折光 · 配装工作台":"Prism XIV · Gear workbench"}</h1><p>{zh?"国服装备、等级同步与本机配装。Mac和Windows，打开同一个工作台。":"A browser-based workbench for the Chinese FFXIV client, with gear, level sync and local project files. The tool uses Chinese-server names and controls."}</p></div><Link href="/prism/index.html" prefetch={false} target="_blank" rel="noopener">{zh?"展开独立工作台 ↗":"Open the Chinese workbench ↗"}</Link></header><iframe ref={frame} className={styles.frame} style={{height}} src="/prism/index.html" title={zh?"折光国服配装工作台":"Prism XIV Chinese-server gear workbench"} allow="clipboard-write; local-fonts"/><noscript><p>{zh?"配装计算需要JavaScript。":"Gear calculations require JavaScript."} <Link href="/prism/index.html" prefetch={false} target="_blank" rel="noopener">{zh?"打开工作台与数据说明":"Open the workbench and source notes"}</Link></p></noscript></article>;
}

export function GearLabEntry({locale}:{locale:Locale}){const zh=locale==="zh";return <section className="pillar-thread" id="gear-lab"><p className="eyebrow">PRISM XIV / {zh?"配装实验":"Gear experiment"}</p><div><h2>{zh?"换一种光，看你的装备。":"A new light on your gear."}</h2><p>{zh?"选职业、等级和副本，对照同步后的属性。自动搜索候选方案，也可以自己搭配，保存和分享项目。":"Choose a job, level and duty, compare synced stats, then search or build a set and keep a portable project."}</p><a className="pillar-thread__link" href={`${zh?"/zh":""}/gaming/gear-lab`}>{zh?"打开折光配装台":"Open Prism XIV"}<span aria-hidden="true">↗</span></a></div><aside>{zh?"国服7.57快照 · 属性配装实验版；职业循环模拟尚未接入网页。":"CN 7.57 snapshot. Attribute-based recommendations; job rotation simulation is not yet available on the web."}</aside></section>;}
