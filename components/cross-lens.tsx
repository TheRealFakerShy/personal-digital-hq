"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { crossLensDecks } from "@/lib/cross-lens";
import { crossLensHandout, crossLensIndex, crossLensNoteKey, crossLensNoteLimit } from "@/lib/cross-lens-session";
import type { Locale } from "@/lib/site";
import styles from "./cross-lens.module.css";

const lensChange = "ljl-cross-lens-change";
const noteChange = "ljl-cross-lens-note-change";

function subscribeLens(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(lensChange, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(lensChange, callback);
  };
}

function subscribeNotes(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(noteChange, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(noteChange, callback);
  };
}

function readNote(key: string) {
  try {
    return (localStorage.getItem(key) ?? "").slice(0, crossLensNoteLimit);
  } catch {
    return "";
  }
}

export function CrossLens({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const index = useSyncExternalStore(subscribeLens, () => crossLensIndex(location.search), () => 0);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ deck: string; text: string } | null>(null);
  const deck = crossLensDecks[index];
  const prompt = deck[locale][1];
  const storageKey = crossLensNoteKey(deck.id);
  const storedNote = useSyncExternalStore(subscribeNotes, () => readNote(storageKey), () => "");
  const note = drafts[deck.id] ?? storedNote;
  const shareHref = prefix + "/explore?lens=" + deck.id + "#cross-lens";
  const cards = deck.stops.map(([path, zhTitle, zhPrompt, enTitle, enPrompt]) => ({
    href: prefix + path,
    title: zh ? zhTitle : enTitle,
    prompt: zh ? zhPrompt : enPrompt,
  }));
  const handout = crossLensHandout(index, locale, note);

  function selectDeck(id: string) {
    const url = new URL(location.href);
    url.searchParams.set("lens", id);
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event(lensChange));
    setFeedback(null);
  }

  function saveNote() {
    try {
      if (note.trim()) localStorage.setItem(storageKey, note);
      else localStorage.removeItem(storageKey);
      setDrafts(current => {
        const next = { ...current };
        delete next[deck.id];
        return next;
      });
      window.dispatchEvent(new Event(noteChange));
      setFeedback({ deck: deck.id, text: zh ? "已更新此浏览器中的手记。" : "Notebook updated in this browser." });
    } catch {
      setFeedback({ deck: deck.id, text: zh ? "此浏览器无法保存。可以下载提纲保留文字。" : "This browser could not save the note. Download the outline to keep the text." });
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(shareHref, location.origin).href);
      setFeedback({ deck: deck.id, text: zh ? "已复制议题链接。" : "Question link copied." });
    } catch {
      setFeedback({ deck: deck.id, text: zh ? "复制失败，可以直接打开议题链接，再复制地址栏。" : "Copy failed. Open the question link and copy it from the address bar." });
    }
  }

  return (
    <section id="cross-lens" className={styles.desk} aria-labelledby="cross-lens-title">
      <header>
        <p className="eyebrow">{zh ? "跨栏目 / 四域对读" : "CROSS-LENS / FOUR WAYS IN"}</p>
        <h2 id="cross-lens-title">{zh ? "同一个问题，换四个地方问。" : "One question, four places to ask it."}</h2>
        <p>{zh ? "选一个想追的问题。每张卡给你一件可以在对应页面试做的事。" : "Pick a question. Each card gives you something specific to try on the linked page."}</p>
      </header>
      <div className={styles.controls} role="group" aria-label={zh ? "选择对读问题" : "Choose a comparison question"}>
        {crossLensDecks.map((item, i) => (
          <button key={item.id} type="button" aria-pressed={index === i} onClick={() => selectDeck(item.id)}>{item[locale][0]}</button>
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
      <div className={styles.notebook}>
        <label htmlFor="cross-lens-note">{zh ? "给这一组留一条观察" : "Leave an observation for this question"}</label>
        <p id="cross-lens-note-help">{zh ? "点击保存后，手记留在此浏览器。分享链接只打开议题；下载的提纲会带上当前手记。" : "Save to keep this note in this browser. The link opens the question only. The download includes your current note."}</p>
        <textarea id="cross-lens-note" aria-describedby="cross-lens-note-help" rows={4} maxLength={crossLensNoteLimit}
          value={note} onChange={event => {
            const value = event.currentTarget.value;
            setDrafts(current => ({ ...current, [deck.id]: value }));
            setFeedback(null);
          }} />
        <div className={styles.actions}>
          <button type="button" onClick={saveNote}>{zh ? "保存手记" : "Save note"}</button>
          <button type="button" onClick={copyLink}>{zh ? "复制议题链接" : "Copy question link"}</button>
          <a href={shareHref}>{zh ? "打开议题链接" : "Open question link"} ↗</a>
        </div>
        <p role="status">{feedback?.deck === deck.id ? feedback.text : note !== storedNote ? (zh ? "当前修改尚未保存。" : "Current changes are unsaved.") : ""}</p>
      </div>
      <a className={styles.download} href={"data:text/markdown;charset=utf-8," + encodeURIComponent(handout)}
        download={"cross-lens-" + deck.id + "-" + locale + ".md"}>{zh ? "下载这组对读提纲" : "Download this comparison outline"} ↓</a>
      <noscript><p>{zh ? "当前显示第一组对读；启用 JavaScript 可切换问题。" : "The first comparison is shown. Enable JavaScript to switch questions."}</p></noscript>
    </section>
  );
}
