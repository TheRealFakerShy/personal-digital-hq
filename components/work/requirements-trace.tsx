"use client";
import { useState } from "react";
import { traceExamples, traceRoutes } from "@/lib/case-process";
import { evaluateWorkflow } from "@/lib/workflow-notebook";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";

export function RequirementsTrace({ locale }: { locale: Locale }) {
  const zh = locale === "zh", ready = useHydrated(), [selected, setSelected] = useState(0);
  const example = traceExamples[selected], result = evaluateWorkflow(example.input), route = traceRoutes[locale][result];
  const rows = zh ? [
    ["amount", "演示金额", "数值大于 0、不超过 100000；无币种。"],
    ["purpose", "用途", "去掉首尾空格后，至少 3 个字符。"],
    ["exception", "例外授权记录", "用于金额超过 500 时的路径判断。"],
  ] : [
    ["amount", "Demonstration amount", "A number greater than 0 and no more than 100000; unitless."],
    ["purpose", "Purpose", "At least 3 characters after trimming whitespace."],
    ["exception", "Exception record", "Used to route an amount greater than 500."],
  ];
  return <section className="case-desk trace-desk" aria-labelledby="requirements-trace-title" data-motion-scene="section">
    <header><p className="eyebrow">{zh ? "需求追踪台 / 同一个例子，四种交付物" : "TRACE DESK / ONE EXAMPLE, FOUR DELIVERABLES"}</p><h2 id="requirements-trace-title" tabIndex={-1} data-reading-section="">{zh ? "一个条件变了，文档和界面怎样跟着变？" : "Change a condition. Follow it through the work."}</h2><p>{zh ? "选择一个验收情境，沿着需求、字段、界面和验收标准读下去。这个独立构造的例子沿用工作方法实验台的虚构 500 阈值。" : "Choose an acceptance situation and follow the requirement through fields, interface behaviour and checks. This independent reconstruction uses the same fictional 500 threshold as the working-method notebook."}</p></header>
    <div className="trace-layout"><div className="trace-select" role="group" aria-label={zh ? "选择验收情境" : "Choose an acceptance situation"}>{traceExamples.map((item, index) => <button type="button" disabled={!ready} key={item.id} aria-pressed={selected === index} aria-controls="trace-inspection" onClick={() => setSelected(index)}><span aria-hidden="true">0{index + 1}</span><strong>{item.title[locale]}</strong><small>{item.input.amount} / {zh ? item.input.exception ? "有授权" : "无授权" : item.input.exception ? "record attached" : "no record"}</small></button>)}</div>
    <div id="trace-inspection" className="trace-inspection"><div className="trace-current" aria-live="polite" aria-atomic="true"><p className="eyebrow">{zh ? `情境 0${selected + 1}` : `SITUATION 0${selected + 1}`}</p><h3>{example.title[locale]}</h3><dl><div><dt>{zh ? "金额" : "Amount"}</dt><dd>{example.input.amount}</dd></div><div><dt>{zh ? "用途" : "Purpose"}</dt><dd>{example.input.purpose ? zh ? "研讨会用品" : example.input.purpose : zh ? "未填写" : "Missing"}</dd></div><div><dt>{zh ? "例外授权" : "Exception record"}</dt><dd>{example.input.exception ? zh ? "已附" : "Attached" : zh ? "未附" : "Not attached"}</dd></div></dl><p className="trace-outcome"><span>{zh ? "处理路径" : "ROUTE"}</span><strong>{route.label}</strong></p></div>
      <ol className="trace-documents"><li><span>01 / {zh ? "需求" : "REQUIREMENT"}</span><h4>{zh ? "先说清要解决什么。" : "Explain the intended behaviour."}</h4><p>{zh ? "申请人能填写金额与用途；系统先检查信息，再按金额和授权记录决定复核路径。" : "A person enters an amount and purpose. The system checks the information, then uses the amount and exception record to choose a review route."}</p></li><li><span>02 / {zh ? "字段与规则" : "FIELDS & RULE"}</span><h4>{zh ? "同一组字段，得出明确的路径。" : "The same fields should give a clear route."}</h4><p>{route.rule}</p></li><li><span>03 / {zh ? "界面行为" : "INTERFACE"}</span><h4>{zh ? "告诉人接下来怎样做。" : "Make the next step visible."}</h4><p>{route.behaviour}</p></li><li><span>04 / {zh ? "验收标准" : "ACCEPTANCE"}</span><h4>{zh ? "用相邻条件检查理解。" : "Check adjacent conditions."}</h4><p>{route.check}</p></li></ol>
    </div></div>
    <details className="case-desk-details"><summary>{zh ? "展开字段字典与完整验收对照" : "Open the field dictionary and all acceptance examples"}</summary><div className="trace-tables"><table><caption>{zh ? "字段字典 / 演示用" : "Field dictionary / demonstration"}</caption><thead><tr><th scope="col">{zh ? "字段" : "Field"}</th><th scope="col">{zh ? "含义与约束" : "Meaning & constraint"}</th></tr></thead><tbody>{rows.map(([key, name, definition]) => <tr key={key}><th scope="row"><code>{key}</code><span>{name}</span></th><td>{definition}</td></tr>)}</tbody></table><table><caption>{zh ? "验收对照 / 六种情境" : "Acceptance reference / six situations"}</caption><thead><tr><th scope="col">{zh ? "情境" : "Situation"}</th><th scope="col">{zh ? "预期路径" : "Expected route"}</th></tr></thead><tbody>{traceExamples.map(item => <tr key={item.id} data-selected={item.id === example.id || undefined}><th scope="row">{item.title[locale]}</th><td>{traceRoutes[locale][item.expected].label}</td></tr>)}</tbody></table></div></details>
    <footer><p>{zh ? "复盘时设计的方法示例。进入常规或例外复核后，仍由人员判断。" : "A method example reconstructed for this retrospective. Both routes lead to human review."}</p><a href={`${zh ? "/zh" : ""}/work#workflow-notebook`}>{zh ? "到实验台自由修改字段" : "Edit the fields in the notebook"} ↗</a></footer>
  </section>;
}
