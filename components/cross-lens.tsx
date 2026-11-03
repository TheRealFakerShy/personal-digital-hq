"use client";

import Link from "next/link";
import { useState } from "react";
import { crossLensDecks } from "@/lib/cross-lens";
import type { Locale } from "@/lib/site";
import styles from "./cross-lens.module.css";

export function CrossLens({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const [index, setIndex] = useState(0);
  const deck = crossLensDecks[index];
  const [title, prompt] = deck[locale];
  const cards = deck.stops.map(([path, zhTitle, zhPrompt, enTitle, enPrompt]) => ({
    href: prefix + path,
    title: zh ? zhTitle : enTitle,
    prompt: zh ? zhPrompt : enPrompt,
  }));
  const handout = [
    "# " + title, "", prompt, "",
    ...cards.flatMap(card => ["## " + card.title, card.prompt, "https://www.ronaldoli.com" + card.href, ""]),
    zh ? "我的观察：" : "My observation:",
  ].join("\n");

  return (
    <section id="cross-lens" className={styles.desk} aria-labelledby="cross-lens-title">
      <header>
        <p className="eyebrow">{zh ? "跨栏目 / 四域对读" : "CROSS-LENS / FOUR WAYS IN"}</p>
        <h2 id="cross-lens-title">{zh ? "同一个问题，换四个地方问。" : "One question, four places to ask it."}</h2>
        <p>{zh ? "选一个想追的问题。每张卡给你一件可以在对应页面试做的事。" : "Pick a question. Each card gives you something specific to try on the linked page."}</p>
      </header>
      <div className={styles.controls} role="group" aria-label={zh ? "选择对读问题" : "Choose a comparison question"}>
        {crossLensDecks.map((item, i) => (
          <button key={item.id} type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>{item[locale][0]}</button>
        ))}
      </div>
      <p className={styles.prompt} aria-live="polite">{prompt}</p>
      <ol className={styles.cards}>
        {cards.map((card, i) => (
          <li key={card.href}>
            <span aria-hidden="true">0{i + 1}</span>
            <h3>{card.title}</h3>
            <p>{card.prompt}</p>
            <Link href={card.href}>{zh ? "打开" : "Open"} {card.title} ↗</Link>
          </li>
        ))}
      </ol>
      <a className={styles.download} href={"data:text/markdown;charset=utf-8," + encodeURIComponent(handout)}
        download={"cross-lens-" + deck.id + "-" + locale + ".md"}>{zh ? "下载这组对读提纲" : "Download this comparison outline"} ↓</a>
      <noscript><p>{zh ? "当前显示第一组对读；启用 JavaScript 可切换问题。" : "The first comparison is shown. Enable JavaScript to switch questions."}</p></noscript>
    </section>
  );
}
