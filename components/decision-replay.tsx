"use client";

import Link from "next/link";
import { useState } from "react";
import { replayScenarios } from "@/lib/decision-replay";
import type { Locale } from "@/lib/site";
import styles from "./decision-replay.module.css";

export function DecisionReplay({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [index, setIndex] = useState(0);
  const [first, setFirst] = useState<number | null>(null);
  const [last, setLast] = useState<number | null>(null);
  const scenario = replayScenarios[index];
  const copy = scenario[locale];

  function selectScenario(next: number) {
    setIndex(next);
    setFirst(null);
    setLast(null);
  }

  return (
    <section id="decision-replay" className={styles.replay} aria-labelledby="decision-replay-title">
      <header>
        <p className="eyebrow">{zh ? "互动推演 / 四个虚构情境" : "DECISION REPLAY / FOUR IMAGINED SCENARIOS"}</p>
        <h2 id="decision-replay-title">{zh ? "如果当时多知道一件事。" : "If you knew one more thing."}</h2>
        <p>{zh ? "先按眼下的信息选一次。翻开新情况，再决定要不要改。四道题都是为本站编写的练习。" : "Choose with the information you have. Reveal one new detail, then decide again. All four scenarios are written as practice exercises."}</p>
      </header>
      <nav className={styles.switcher} aria-label={zh ? "选择推演情境" : "Choose a replay scenario"}>
        {replayScenarios.map((item, i) => (
          <button key={item.id} type="button" aria-pressed={index === i} onClick={() => { if (index !== i) selectScenario(i); }}>{item[locale].domain}</button>
        ))}
      </nav>
      <div className={styles.scene} data-domain={scenario.id}>
        <div className={styles.timeline}>
          <span>{zh ? "01 初判" : "01 First call"}</span>
          <span data-reached={first !== null}>{zh ? "02 新情况" : "02 New signal"}</span>
          <span data-reached={last !== null}>{zh ? "03 复盘" : "03 Review"}</span>
        </div>
        <h3>{copy.title}</h3>
        <p>{copy.brief}</p>
        {first !== null && (
          <div className={styles.signal} aria-live="polite">
            <p><strong>{zh ? "你的初判" : "Your first call"}</strong> · {copy.options[first]}</p>
            <p><strong>{zh ? "现在多知道一件事" : "One more thing is known"}</strong></p>
            <p>{copy.signal}</p>
          </div>
        )}
        <fieldset className={styles.options}>
          <legend>{first === null ? (zh ? "你会先怎么选？" : "What would you choose first?") : (zh ? "现在，你会怎么选？" : "What would you choose now?")}</legend>
          {copy.options.map((option, i) => (
            <button key={i} type="button" aria-pressed={first === null ? undefined : last === i} onClick={() => {
              if (first === null) setFirst(i);
              else setLast(i);
            }}>{option}</button>
          ))}
        </fieldset>
        {last !== null && (
          <div className={styles.review} aria-live="polite">
            <p className="eyebrow">{first === last ? (zh ? "你保留了初判" : "YOU KEPT YOUR FIRST CALL") : (zh ? "你改了决定" : "YOU CHANGED YOUR CALL")}</p>
            <p>{copy.readouts[last]}</p>
            <details>
              <summary>{zh ? "另一条路会怎样？" : "What about the other option?"}</summary>
              <p>{copy.readouts[1 - last]}</p>
            </details>
            <p><strong>{zh ? "接下来查什么" : "What to check next"}</strong> · {copy.check}</p>
          </div>
        )}
        <div className={styles.onward}>
          {first !== null && <button type="button" onClick={() => selectScenario(index)}>{zh ? "重来一次" : "Replay this scenario"}</button>}
          <a href="#threshold-map">{zh ? "调整条件，看看哪里会翻转" : "Change the inputs and find the threshold"} ↓</a>
          <Link href={(zh ? "/zh" : "") + scenario.path}>{copy.link} ↗</Link>
        </div>
        <noscript><p>{zh ? "这是第一道练习的情境。启用 JavaScript 可以选择并揭开新情况。" : "The first scenario is shown. Enable JavaScript to make a choice and reveal the new detail."}</p></noscript>
      </div>
    </section>
  );
}
