import Link from "next/link";
import { experimentPath } from "@/lib/experiment-cards";
import type { Locale } from "@/lib/site";
import { ExperimentDeck } from "./experiment-deck";
import s from "./experiment-deck.module.css";

export function ExperimentDeckCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <article>
    <header className={s.hero}>
      <div>
        <Link href={(zh ? "/zh" : "") + "/explore"}>← {zh ? "探索" : "Explore"}</Link>
        <h1>{zh ? "八个动手挑战" : "Experiment Deck"}</h1>
        <p>{zh ? "猜一圈能不能入榜、一座楼会挡掉多少太阳。选个答案，再带着同一组条件进实验台验证。" : "Will the lap count? How much winter sun does a tower take away? Make a call, then open the experiment with the same conditions."}</p>
        <a href="#experiment-deck">{zh ? "开始挑战" : "Start the challenges"} ↓</a>
      </div>
    </header>
    <ExperimentDeck locale={locale} />
  </article>;
}

export function ExperimentDeckEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={s.entry} aria-labelledby="experiment-deck-entry">
    <h2 id="experiment-deck-entry">{zh ? "八个动手挑战" : "Experiment Deck"}</h2>
    <p>{zh ? "从压线开圈到冬日楼影，先作判断，再打开对应实验亲手验证。" : "From a last-second flying lap to a winter shadow, make a call and try the corresponding experiment."}</p>
    <Link href={(zh ? "/zh" : "") + experimentPath}>{zh ? "打开挑战" : "Open the challenges"} ↗</Link>
  </section>;
}
