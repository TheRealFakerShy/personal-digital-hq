"use client";

import { useState } from "react";
import type { Locale } from "@/lib/site";

import { shortlistFrontier } from "@/lib/greenway-frontier";

const scenarios = [
  { budget: 65, minimum: 4, zh: "控制预算", en: "Keep costs down" },
  { budget: 78, minimum: 5, zh: "提高门槛", en: "Raise the bar" },
  { budget: 65, minimum: 5, zh: "两项都紧", en: "Tighten both" },
] as const;

export function FrontierControls({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [budget, setBudget] = useState<number>(78);
  const [minimum, setMinimum] = useState<number>(4);
  const { feasible, frontier } = shortlistFrontier(budget, minimum);

  return (
    <fieldset className="greenway-frontier-controls">
      <legend>{zh ? "给候选方案设两道门槛" : "Set two limits for the shortlist"}</legend>
      <p>{zh ? "先判断方案能否同时满足两项要求，再比较通过的候选。等于上限或下限都算达标。" : "Check both limits before comparing the remaining options. A value exactly on a limit qualifies."}</p>
      <div className="greenway-frontier-presets">
        {scenarios.map(scenario => (
          <button key={scenario.en} type="button"
            aria-pressed={budget === scenario.budget && minimum === scenario.minimum}
            onClick={() => { setBudget(scenario.budget); setMinimum(scenario.minimum); }}>
            {scenario[locale]}
          </button>
        ))}
      </div>
      <div className="greenway-frontier-inputs">
        <label>{zh ? "预算上限" : "Budget cap"} <strong>{budget}</strong>
          <input type="range" min="55" max="85" value={budget} onChange={event => setBudget(event.currentTarget.valueAsNumber)} />
        </label>
        <label>{zh ? "最低满意度" : "Minimum satisfaction"} <strong>{minimum}</strong>
          <input type="range" min="3" max="6" value={minimum} onChange={event => setMinimum(event.currentTarget.valueAsNumber)} />
        </label>
      </div>
      <div aria-live="polite" aria-atomic="true" className="greenway-frontier-result">
        <p>{zh ? "达标候选" : "Feasible options"} · <strong>{feasible.map(option => option.id).join(" / ") || (zh ? "无" : "None")}</strong></p>
        <p>{zh ? "达标候选中的帕累托前沿" : "Pareto frontier among feasible options"} · <strong>{frontier.map(option => option.id).join(" / ") || (zh ? "无" : "None")}</strong></p>
        {frontier.length === 0 && <p>{zh ? "目前没有候选同时达标。可以试着调整一道门槛，看看至少需要让出多少空间。" : "No option meets both limits. Move one limit at a time to see how far it would need to change."}</p>}
      </div>
    </fieldset>
  );
}
