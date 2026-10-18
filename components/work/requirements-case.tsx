import { RuleChangeDesk } from "./rule-change-desk";
import { RequirementsHandoff } from "./requirements-handoff";
import { RequirementsTrace } from "@/components/work/requirements-trace";
import { CaseMaterials } from "@/components/work/case-materials";
import { ReadingGuide } from "@/components/reading-guide";
import { ReadingSurface } from "@/components/reading-surface";
import {CaseConnections} from "@/components/work/case-connections";
import Link from "next/link";
import type { Locale } from "@/lib/site";

export function RequirementsCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "";
  const stages = zh ? [
    ["听清问题", "诉求", "先辨认谁提出问题、希望改变什么，以及什么仍待决定。不要让一句“系统应该自动处理”直接变成开发任务。"],
    ["写清边界", "规则", "明确输入、适用条件、例外路径与处理责任。字段字典和计算逻辑，应能回答同一个业务问题。"],
    ["明确操作方式", "界面", "把规则放回人的工作流：缺少信息时如何提示，发生例外后谁接手，下一步怎样继续。"],
    ["对照标准验收", "验收", "针对正常操作、边界条件、异常情况和信息缺失准备验收样例，让业务与开发团队对预期结果形成共识。"],
  ] : [
    ["Hear the problem", "NEED", "Identify who needs a change, what they are trying to achieve, and what remains undecided. “The system should handle it automatically” is not yet a buildable task."],
    ["Define the boundary", "RULE", "Make inputs, conditions, exceptions and ownership explicit. A field dictionary and calculation logic should answer the same business question."],
    ["Make behaviour visible", "INTERFACE", "Put the rule back into a person’s workflow: missing information, an exception, the next owner, and a clear way to continue."],
    ["Check the understanding", "ACCEPTANCE", "Prepare normal, boundary, exceptional and incomplete-input checks. Give business and implementation teams a result they can discuss together."],
  ];
  return <article id="requirements-article" tabIndex={-1} className="requirements-case" lang={zh ? "zh-CN" : "en"}><header className="requirements-hero" data-motion-scene="hero"><Link href={`${prefix}/work`}>← {zh ? "工作与学习" : "Work & Learning"}</Link><p className="eyebrow">{zh ? "工作案例 02 / 需求分析与流程设计" : "Work case 02 / Requirements & process design"}</p><h1>{zh ? "把一句需求，变成共同的理解。" : "From a request to a shared understanding."}</h1><p className="requirements-thesis">{zh ? "我关心的不只是“要做什么”，还有“怎样知道它做对了”。" : "What should it do—and how will we know it does it well?"}</p><div className="requirements-facts"><div><span>{zh ? "经历背景" : "CONTEXT"}</span><strong>{zh ? "杭州慧智" : "Hangzhou Huizhi"}</strong></div><div><span>{zh ? "时间" : "PERIOD"}</span><strong>2026.04–07</strong></div><div><span>{zh ? "我的工作" : "MY WORK"}</span><strong>{zh ? "需求 · 原型 · 验收" : "Requirements · prototypes · acceptance"}</strong></div></div></header>
    <ReadingGuide locale={locale} kind="requirements"/><ReadingSurface locale={locale} minutes={11}><section className="requirements-context" aria-labelledby="requirements-context-title" data-motion-scene="section"><div><p className="eyebrow">{zh ? "真实经历 / 案例背景" : "Real experience / Public scope"}</p><h2 id="requirements-context-title" tabIndex={-1} data-reading-section="">{zh ? "连接业务语言与系统行为。" : "Connect business language to system behaviour."}</h2></div><div><p>{zh ? "在这段需求分析与流程优化经历中，我把制度和多方需求整理成需求文档、字段字典、界面原型、计算逻辑和验收标准，涉及 8 项以上内部工作流。" : "In this requirements and process-improvement role, I translated policies and stakeholder needs into requirements documents, field dictionaries, interface mock-ups, calculation logic and acceptance criteria across eight-plus internal workflows."}</p><p>{zh ? "我在意的是，这些交付物是否能相互对得上：需求里说的事，界面怎样呈现，开发怎样实现，最后又怎样验收。" : "I care about whether these deliverables agree: what the requirement says, how the interface presents it, how a developer implements it, and how someone checks the result."}</p><Link href={`${prefix}/cv/${zh ? "chinese" : "english"}`}>{zh ? "查看简历阅读版" : "Read the CV edition"} ↗</Link></div></section>
    <section className="requirements-chain" aria-labelledby="requirements-chain-title" data-motion-scene="section"><p className="eyebrow">{zh ? "从需求到验收 / 四个相连的环节" : "The translation / Four connected deliverables"}</p><h2 id="requirements-chain-title" tabIndex={-1} data-reading-section="">{zh ? "同一个问题，贯穿每一层。" : "One question. Through every layer."}</h2><ol>{stages.map(([title, marker, body], i) => <li key={marker}><div className="requirements-node" aria-hidden="true"><span>0{i + 1}</span><i/></div><div><p className="eyebrow">{marker}</p><h3>{title}</h3><p>{body}</p></div></li>)}</ol></section>
    <section className="requirements-artifacts" aria-labelledby="requirements-artifacts-title" data-motion-scene="section"><header><p className="eyebrow">{zh ? "交付关系 / 保持可追溯" : "Deliverable relationships / Keep a trace"}</p><h2 id="requirements-artifacts-title" tabIndex={-1} data-reading-section="">{zh ? "让几份文档，说清同一件事。" : "Documents that can speak to one another."}</h2></header><div className="requirements-matrix">{(zh?[
      ["端到端需求报告","把目标、角色、流程和待确认的问题放在一起，让后续设计知道从哪里开始、到哪里结束。"],
      ["字段字典与追溯关系","说明字段含义、来源、有效条件和关联记录，让同一个数在不同环节中保持一致。"],
      ["Excel 界面原型","把填写顺序、操作入口和反馈位置摆出来，让抽象的规则有一个可以讨论的界面。"],
      ["计算流程图","梳理输入、计算顺序与分支条件，帮助开发和测试按同一套逻辑复核结果。"],
      ["权限与异常规则","写清谁可以做什么、什么条件会转入例外，以及后续由谁处理。"],
      ["验收标准与样例","把要求放进可复现的输入和预期结果里，再检查正常、边界、例外和缺失信息的情况。"],
    ]:[
      ["End-to-end requirements","Connect the goal, actors, flow and open decisions so the next design has a clear start and finish."],
      ["Fields and traceability","Define meaning, source, validity and related records so the same value stays consistent across the workflow."],
      ["Excel interface mock-ups","Make input order, actions and feedback locations visible enough to discuss together."],
      ["Calculation flowcharts","Connect inputs, calculation order and branches so implementation and testing can follow the same logic."],
      ["Permissions and exceptions","Explain who can act, which conditions trigger an exception and who handles the next step."],
      ["Acceptance criteria and examples","Connect requirements to repeatable inputs and expected results across normal, boundary, exceptional and incomplete cases."],
    ]).map(([title,body])=><div key={title}><strong>{title}</strong><p>{body}</p></div>)}</div></section>
    <RequirementsTrace locale={locale}/><RuleChangeDesk locale={locale}/><RequirementsHandoff locale={locale}/>
    <aside className="requirements-demo" aria-labelledby="requirements-demo-title"><div className="requirements-pulse" aria-hidden="true"><span>IF</span><i/><span>THEN</span><i/><span>CHECK</span></div><div><p className="eyebrow">{zh ? "亲手试一试 / 独立演示" : "Try it / Independent demonstration"}</p><h2 id="requirements-demo-title" tabIndex={-1} data-reading-section="">{zh ? "改变条件，检查下一步。" : "Change a condition. Check the next step."}</h2><p>{zh ? "用一个虚构的小例子，试试金额、用途和例外授权怎样改变流程。可以把四个验收样例带入演示，检查预期结果。" : "The working-method notebook uses a fictional amount threshold to demonstrate validation and exception routing, with four acceptance examples. It illustrates the method, rather than company approval policy."}</p><Link href={`${prefix}/work#workflow-notebook`}>{zh ? "打开可交互实验台" : "Open the interactive notebook"} ↗</Link></div></aside>
    <footer className="requirements-close"><h2>{zh ? "让下一位接手的人，知道怎样继续。" : "Leave the next person a clear way forward."}</h2><p>{zh ? "这是我希望带到系统和管理工作中的习惯：把问题讲明白，把边界写具体，把判断依据写清楚，方便一起讨论和检验。" : "The habit I want to bring to systems and management work: explain the problem, make boundaries specific, and put decisions where people can discuss and verify them."}</p><p className="requirements-disclosure">{zh ? "经历见 2026 年 8 月版简历；交互部分为独立设计的方法演示。" : "Experience source: CV dated 6 August 2026. The interactive sections are independently reconstructed method examples."}</p><nav><Link href={`${prefix}/work/kopi-and-co`}>{zh ? "继续看 Kopi & Co 案例" : "Continue to the Kopi & Co case"} ↗</Link><Link href={`${prefix}/about#personal-tours`}>{zh ? "换一个角度认识我" : "Explore another side of me"} ↗</Link></nav></footer>
  <CaseMaterials locale={locale} current="requirements"/></ReadingSurface><CaseConnections locale={locale} current="requirements"/></article>;
}

export function RequirementsCaseEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className="requirements-entry" data-motion-scene="section" aria-labelledby="requirements-entry-title"><div className="requirements-entry-mark" aria-hidden="true"><span>01</span><i/><span>02</span><i/><span>03</span></div><div><p className="eyebrow">{zh ? "工作案例 02 / 需求到验收" : "Work case 02 / From request to acceptance"}</p><h2 id="requirements-entry-title">{zh ? "把一句需求，变成共同的理解。" : "From a request to a shared understanding."}</h2><p>{zh ? "从杭州慧智的真实经历出发，说明需求、字段、原型与验收标准怎样彼此对应。" : "A working-method case grounded in my experience at Hangzhou Huizhi: connecting requirements, fields, prototypes and acceptance."}</p><Link href={`${zh ? "/zh" : ""}/work/requirements-to-rules`}>{zh ? "展开第二个工作案例" : "Read the second work case"} ↗</Link></div></section>;
}
