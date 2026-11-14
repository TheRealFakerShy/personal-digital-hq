"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { saveBrowserFile } from "@/lib/browser-download";
import { decisionCases, decisionCasesPath, decisionSource } from "@/lib/work-decision-cases";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import { WorkDecisionLab } from "./work-decision-labs";
import s from "./work-decision-cases.module.css";

const storageKey = "ljl-work-decisions-v1";
let sessionAnswers: string | null = null;
function readAnswers() {
  try { return sessionAnswers ?? localStorage.getItem(storageKey) ?? "{}"; }
  catch { return sessionAnswers ?? "{}"; }
}
function subscribe(callback: () => void) {
  window.addEventListener(storageKey, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(storageKey, callback);
    window.removeEventListener("storage", callback);
  };
}
function parseAnswers(snapshot: string): Partial<Record<string, number>> {
  try {
    const parsed = JSON.parse(snapshot);
    return Object.fromEntries(decisionCases.flatMap(({ id }) => {
      const value = parsed?.[id];
      return Number.isInteger(value) && value >= 0 && value < 3 ? [[id, value]] : [];
    }));
  } catch { return {}; }
}
function saveAnswers(answers: Partial<Record<string, number>>) {
  const snapshot = JSON.stringify(answers);
  try { localStorage.setItem(storageKey, snapshot); sessionAnswers = null; }
  catch { sessionAnswers = snapshot; }
  window.dispatchEvent(new Event(storageKey));
}

export function WorkDecisionCases({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const answers = parseAnswers(useSyncExternalStore(subscribe, readAnswers, () => "{}"));
  const [downloadFailed, setDownloadFailed] = useState(false);
  const completed = decisionCases.filter(item => answers[item.id] !== undefined);
  const next = decisionCases.find(item => answers[item.id] === undefined);
  const nextHref = next ? "#decision-" + next.id : "#decision-takeaways";

  return <article className={s.page}>
    <header className={s.hero}>
      <div className={s.wrap}>
        <Link href={prefix + "/work"}>← {zh ? "项目与工作" : "Work"}</Link>
        <h1>{zh ? "项目决策演练" : "Project Decisions"}</h1>
        <p>{zh ? "八个取自项目的模拟现场。做完选择，再动手拆销量、测审批规则、查单车缺口和项目进度。" : "Eight scenarios drawn from project work. Make a call, then break down sales, test approval rules, and inspect bike shortages and project progress."}</p>
        <a href={nextHref}>{completed.length ? (next ? (zh ? "继续下一题" : "Continue") : (zh ? "回看八条检查方法" : "Review the takeaways")) : (zh ? "开始演练" : "Start a case")} ↓</a>
      </div>
    </header>
    <div className={s.wrap}>
      <nav className={s.index} aria-label={zh ? "演练目录" : "Decision case index"}>
        <h2>{zh ? "选择一个现场" : "Choose a situation"}</h2>
        <p role="status">{zh ? `已作答 ${completed.length} / ${decisionCases.length}` : `${completed.length} of ${decisionCases.length} answered`}</p>
        <ol>{decisionCases.map(item => <li key={item.id}>
          <a href={"#decision-" + item.id}>{item.title[locale]}{answers[item.id] !== undefined && <span aria-label={zh ? "已作答" : "Answered"}> ✓</span>}</a>
        </li>)}</ol>
      </nav>
      <div className={s.cards}>
        {decisionCases.map(item => {
          const answer = answers[item.id];
          const source = decisionSource(item.source);
          const id = "decision-" + item.id;
          return <section key={id} id={id} className={s.case} aria-labelledby={id + "-title"}>
            <h2 id={id + "-title"}>{item.title[locale]}</h2>
            <p>{item.situation[locale]}</p>
            <fieldset disabled={!ready}>
              <legend>{zh ? "你会怎么做？" : "What would you do?"}</legend>
              {item.options.map((option, index) => <button
                key={option.action.en} type="button" aria-pressed={answer === index}
                aria-controls={id + "-review"} onClick={() => saveAnswers({ ...parseAnswers(readAnswers()), [item.id]: index })}>
                {option.action[locale]}
              </button>)}
            </fieldset>
            <div id={id + "-review"} aria-live="polite" className={answer === undefined ? undefined : s.review}>
              {answer !== undefined && <>
                <p>{item.options[answer].review[locale]}</p>
                {answer !== item.preferred && <p><strong>{zh ? "另一条路径" : "Suggested action"}</strong>{" · "}{item.options[item.preferred].action[locale]}</p>}
                <p className={s.takeaway}>{item.takeaway[locale]}</p>
              </>}
            </div>
            <WorkDecisionLab id={item.id} locale={locale} ready={ready} />
            {source && <footer>
              <span>{source[locale].context}</span>
              <Link href={prefix + source.steps[1].path}>{source.steps[1][locale][0]} ↗</Link>
              <Link href={prefix + source.steps[2].path}>{source.steps[2][locale][0]} ↗</Link>
            </footer>}
          </section>;
        })}
      </div>
      <section id="decision-takeaways" className={s.takeaways} aria-labelledby="decision-takeaways-title">
        <h2 id="decision-takeaways-title">{zh ? "八条可以带走的检查方法" : "Eight checks to take into your own work"}</h2>
        <ol>{decisionCases.map(item => <li key={item.id}>{item.takeaway[locale]}</li>)}</ol>
        <div className={s.actions}>
          <button type="button" disabled={!ready || !completed.length} onClick={() => {
            const review = completed.map(item => {
              const selected = item.options[answers[item.id]!];
              return [item.title[locale], item.situation[locale], selected.action[locale], selected.review[locale], item.takeaway[locale]].join("\n");
            }).join("\n\n");
            try {
              saveBrowserFile(review, `project-decisions-${locale}.txt`, "text/plain;charset=utf-8");
              setDownloadFailed(false);
            } catch { setDownloadFailed(true); }
          }}>{zh ? "下载已答复盘 TXT" : "Download answered cases TXT"}</button>
          <Link href={prefix + "/work/project-comparison"}>{zh ? "继续对读两个项目" : "Compare two projects"} ↗</Link>
        </div>
        {downloadFailed && <p role="status">{zh ? "下载失败，请重试。" : "Download failed. Try again."}</p>}
      </section>
    </div>
  </article>;
}

export function WorkDecisionCasesEntry({ locale }: { locale: Locale }) {
  return <section className={s.entry}>
    <h2>{locale === "zh" ? "项目决策演练" : "Project Decisions"}</h2>
    <p>{locale === "zh" ? "八个项目情境，四个可调的验证实验。从门店看板与审批规则，到单车调度和项目预算。" : "Eight project decisions and four interactive labs across sales, approval rules, bike relocation and project budgets."}</p>
    <Link href={(locale === "zh" ? "/zh" : "") + decisionCasesPath}>{locale === "zh" ? "打开演练" : "Open the cases"} ↗</Link>
  </section>;
}
