"use client";

import { useState } from "react";
import { pilotRates, pilotScenarios, pilotStages } from "@/lib/upclose-pilot";
import type { Locale } from "@/lib/site";
import styles from "./upclose-pilot.module.css";

export function UpClosePilot({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [index, setIndex] = useState(0);
  const [basis, setBasis] = useState<"cohort" | "step">("cohort");
  const scenario = pilotScenarios[index];
  const rates = pilotRates(scenario.counts, basis);
  const completed = scenario.counts[3];
  const replied = scenario.counts[4];
  const confirmed = scenario.counts[5];
  const unknown = completed - replied;
  const percent = new Intl.NumberFormat(zh ? "zh-CN" : "en", { maximumFractionDigits: 1 });

  const memo = [
    "# " + scenario.label[locale],
    zh ? "虚构试点数据 · UpClose 判读练习" : "Illustrative pilot data · UpClose reading exercise",
    "", ...pilotStages.map((stage, i) => stage[locale] + ": " + scenario.counts[i]),
    "", scenario.interpretation[locale], "", scenario.experiment[locale], "",
    zh ? "下一轮，我想验证：" : "Next round, I want to test:",
  ].join("\n");

  return (
    <section id="upclose-pilot-lab" className={styles.lab} aria-labelledby="pilot-lab-title">
      <header>
        <p className="eyebrow">{zh ? "试点判读台 / 虚构数据" : "PILOT READING DESK / ILLUSTRATIVE DATA"}</p>
        <h3 id="pilot-lab-title">{zh ? "都是 8 人行动，下一步却不同。" : "Eight confirmed actions. Three different next steps."}</h3>
        <p>{zh ? "三个算例都从 40 份邀请开始，也都只有 8 人确认采取了下一步。切换情境，找出人数在哪里掉下去。以下数字是本站虚构的练习，与团队问卷和实际试点结果分开。" : "All three examples start with 40 invitations and end with eight confirmed actions. Switch scenarios and find where the counts fall. These invented numbers are separate from the team survey and any real pilot results."}</p>
      </header>
      <div className={styles.controls} role="group" aria-label={zh ? "试点情境" : "Pilot scenario"}>
        {pilotScenarios.map((item, i) => (
          <button key={item.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{item.label[locale]}</button>
        ))}
      </div>
      <label className={styles.basis}>
        <span>{zh ? "每一行的分母" : "Denominator for each row"}</span>
        <select value={basis} onChange={event => setBasis(event.currentTarget.value === "step" ? "step" : "cohort")}>
          <option value="cohort">{zh ? "全部受邀者" : "All invitees"}</option>
          <option value="step">{zh ? "上一阶段的人数" : "Previous stage"}</option>
        </select>
      </label>
      <ol className={styles.stages} aria-label={zh ? "各阶段人数与比例" : "Stage counts and rates"}>
        {rates.map(({ count, denominator, percent: rate }, i) => (
          <li key={pilotStages[i].en}>
            <span>{pilotStages[i][locale]}</span>
            <strong>{count} / {denominator} · {rate === null ? "—" : percent.format(rate) + "%"}</strong>
            <span className={styles.track} aria-hidden="true"><span style={{ inlineSize: (rate ?? 0) + "%" }} /></span>
          </li>
        ))}
      </ol>
      <p className={styles.caption}>{zh ? "使用上一阶段作分母时，第一行仍以全部受邀者为分母；最后一行只在回复回访的人中计算。" : "In previous-stage mode the first row still uses all invitees. The final row uses only people who replied."}</p>
      <div className={styles.readout} aria-live="polite" aria-atomic="true">
        <div>
          <h4>{zh ? "哪里值得追问？" : "Where would you look first?"}</h4>
          <p>{scenario.interpretation[locale]}</p>
        </div>
        <div>
          <h4>{zh ? "下一轮只改一件事" : "Change one thing next round"}</h4>
          <p>{scenario.experiment[locale]}</p>
        </div>
        <p className={styles.summary}>{zh
          ? `完成体验的 ${completed} 人中，${confirmed} 人确认行动，${replied - confirmed} 人回复但未确认行动，另有 ${unknown} 人没有回复。`
          : `Of ${completed} completers, ${confirmed} confirmed an action, ${replied - confirmed} replied without confirming an action, and ${unknown} did not reply.`}</p>
      </div>
      <a className={styles.download} download={"upclose-pilot-" + scenario.id + "-" + locale + ".md"}
        href={"data:text/markdown;charset=utf-8," + encodeURIComponent(memo)}>{zh ? "下载这一组试点手记" : "Download this pilot memo"} ↓</a>
      <noscript><p>{zh ? "当前展示第一组算例。启用 JavaScript 后可切换情境和分母。" : "The first example is shown. Enable JavaScript to change the scenario and denominator."}</p></noscript>
    </section>
  );
}
