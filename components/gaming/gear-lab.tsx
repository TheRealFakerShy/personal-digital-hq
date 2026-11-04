"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/site";
import styles from "./gear-lab.module.css";

export function GearLab({ locale }: { locale: Locale }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1800);
  const zh = locale === "zh";
  const workbench = "/prism/index.html?lang=" + locale;
  const outlook = "/prism/evercold.html?lang=" + locale;

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (
        event.origin !== location.origin ||
        event.source !== frame.current?.contentWindow ||
        event.data?.type !== "prism-height"
      ) return;
      const nextHeight = event.data.height;
      if (typeof nextHeight === "number" && Number.isFinite(nextHeight)) {
        setHeight(Math.max(700, Math.min(18000, Math.ceil(nextHeight))));
      }
    }

    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  return (
    <article className={styles.page} lang={zh ? "zh-CN" : "en"}>
      <header className={styles.heading}>
        <div className={styles.orbits} aria-hidden="true"><i /><i /><i /></div>
        <div className={styles.headingCopy}>
          <p className={styles.kicker}>PRISM XIV / GEAR ATELIER</p>
          <h1>{zh ? "折光配装台" : "Prism XIV"}</h1>
          <p>{zh
            ? "从职业、等级与副本出发，比较同步属性，搭配装备并保存自己的方案。"
            : "Choose a job, level and duty. Compare synced stats, build a set and save a portable plan."}</p>
          <div className={styles.actions}>
            <a href="#prism-workbench">{zh ? "开始配装 ↓" : "Start building ↓"}</a>
            <Link href={workbench} prefetch={false} target="_blank" rel="noopener">{zh ? "打开独立配装台 ↗" : "Open standalone ↗"}</Link>
            <Link href={outlook} prefetch={false}>{zh ? "探索 8.0 前瞻 ↗" : "Explore 8.0 outlook ↗"}</Link>
          </div>
        </div>
        <div className={styles.signals}>
          <span><strong>7.57</strong>{zh ? "国服装备快照" : "CN gear snapshot"}</span>
          <span><strong>90 / 100</strong>{zh ? "新职业备装等级" : "New-job prep milestones"}</span>
          <span><strong>8.0</strong>{zh ? "银海之天舟前瞻" : "Evercold outlook"}</span>
        </div>
      </header>
      <section id="prism-workbench" className={styles.stage} aria-label={zh ? "嵌入配装台" : "Embedded workbench"}>
        <div className={styles.stageBar}><span aria-hidden="true">◇</span> {zh ? "折光 · 配装工作台" : "Prism XIV · Gear workbench"}</div>
        <iframe
          ref={frame}
          className={styles.frame}
          style={{ height }}
          src={workbench}
          title={zh ? "折光国服配装工作台" : "Prism XIV Chinese-server gear workbench"}
          allow="clipboard-write; local-fonts"
        />
      </section>
      <noscript>
        <p>{zh ? "配装计算需要 JavaScript。" : "Gear calculations require JavaScript."}{" "}
          <Link href={workbench} prefetch={false}>{zh ? "打开工作台与数据说明" : "Open the workbench and source notes"}</Link>
        </p>
      </noscript>
    </article>
  );
}

export function GearLabEntry({locale}:{locale:Locale}){const zh=locale==="zh";return <section className="pillar-thread" id="gear-lab"><p className="eyebrow">PRISM XIV / {zh?"配装实验":"Gear experiment"}</p><div><h2>{zh?"换一种光，看你的装备。":"A new light on your gear."}</h2><p>{zh?"选职业、等级和副本，对照同步后的属性。自动搜索候选方案，也可以自己搭配，保存和分享项目。":"Choose a job, level and duty, compare synced stats, then search or build a set and keep a portable project."}</p><a className="pillar-thread__link" href={`${zh?"/zh":""}/gaming/gear-lab`}>{zh?"打开折光配装台":"Open Prism XIV"}<span aria-hidden="true">↗</span></a></div><aside>{zh?"国服7.57快照 · 属性配装实验版；职业循环模拟尚未接入网页。":"CN 7.57 snapshot. Attribute-based recommendations; job rotation simulation is not yet available on the web."}</aside></section>;}
