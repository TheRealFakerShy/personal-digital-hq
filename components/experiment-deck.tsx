"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { experiments } from "@/lib/experiment-cards";
import type { Locale } from "@/lib/site";
import s from "./experiment-deck.module.css";

const themes = [
  { id: "all", en: "All challenges", zh: "全部挑战" },
  { id: "race", en: "Racing", zh: "赛车" },
  { id: "city", en: "Cities", zh: "城市" },
  { id: "chance", en: "Fishing & chance", zh: "鱼皇与概率" },
  { id: "work", en: "Projects", zh: "项目" },
] as const;

const key = "ljl-experiment-deck-v1";
const changed = "ljl-experiment-deck-change";
let temporary: string | null = null;

function answersSnapshot() {
  if (temporary !== null) return temporary;
  try { return sessionStorage.getItem(key) ?? "{}"; } catch { return "{}"; }
}

function subscribe(notify: () => void) {
  window.addEventListener(changed, notify);
  return () => window.removeEventListener(changed, notify);
}

function parseAnswers(raw: string): Record<string, number> {
  try {
    const value = raw.length <= 512 ? JSON.parse(raw) : null;
    if (!value || typeof value !== "object") return {};
    return Object.fromEntries(experiments.flatMap(({ id }) => [0, 1, 2].includes(value[id]) ? [[id, value[id]]] : []));
  } catch {
    return {};
  }
}

function saveAnswers(answers: Record<string, number>) {
  const raw = JSON.stringify(answers);
  try {
    sessionStorage.setItem(key, raw);
    temporary = null;
  } catch {
    temporary = raw;
  }
  window.dispatchEvent(new Event(changed));
}

export function ExperimentDeck({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [theme, setTheme] = useState<typeof themes[number]["id"]>("all");
  const raw = useSyncExternalStore(subscribe, answersSnapshot, () => "");
  const choices = parseAnswers(raw);
  const answered = experiments.filter(card => choices[card.id] !== undefined).length;
  const correct = experiments.filter(card => choices[card.id] === card.correct).length;

  return <section className={s.deck} id="experiment-deck" aria-label={zh ? "挑战卡片" : "Challenge cards"}>
    <div className={s.toolbar}>
      <div className={s.filters} role="group" aria-label={zh ? "挑战主题" : "Challenge theme"}>
        {themes.map(item => <button key={item.id} type="button" aria-pressed={theme === item.id} onClick={() => setTheme(item.id)}>{item[locale]}</button>)}
      </div>
      <div className={s.score}>
        <p role="status">{zh ? `已答 ${answered}/${experiments.length} · 答对 ${correct}` : `${answered}/${experiments.length} answered · ${correct} correct`}</p>
        <button type="button" disabled={!answered} onClick={() => saveAnswers({})}>{zh ? "重新作答" : "Reset answers"}</button>
      </div>
    </div>
    <div className={s.cards}>
      {experiments.filter(card => theme === "all" || card.category === theme).map(card => {
        const copy = card[locale];
        const choice = choices[card.id];
        const label = themes.find(item => item.id === card.category)![locale];
        return <article key={card.id} className={s.card} data-theme={card.category} id={card.id}>
          <header><span>{label}</span><h2>{copy.title}</h2></header>
          <p>{copy.prompt}</p>
          <fieldset>
            <legend className="sr-only">{copy.title}</legend>
            {copy.options.map((option, index) => <button key={option} type="button" aria-pressed={choice === index}
              data-result={choice === undefined ? undefined : index === card.correct ? "correct" : index === choice ? "incorrect" : undefined}
              onClick={() => {
                const current = parseAnswers(answersSnapshot());
                if (current[card.id] === undefined) saveAnswers({ ...current, [card.id]: index });
              }}
              aria-disabled={!raw || choice !== undefined}>{option}</button>)}
          </fieldset>
          {choice !== undefined && <div className={s.answer} role="status">
            <strong>{choice === card.correct ? (zh ? "答对了" : "Correct") : (zh ? "正确答案" : "Correct answer") + " · " + copy.options[card.correct]}</strong>
            <p>{copy.answer}</p>
          </div>}
          <noscript><p><strong>{copy.options[card.correct]}</strong> · {copy.answer}</p></noscript>
          <Link prefetch={false} href={(zh ? "/zh" : "") + card.href}>{zh ? "打开实验" : "Open the experiment"} ↗</Link>
        </article>;
      })}
    </div>
  </section>;
}
