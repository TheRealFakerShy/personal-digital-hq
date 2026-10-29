"use client";
import {useState} from "react";
import {useHydrated} from "@/lib/use-hydrated";
import {careerBrief,evidencePercent,evidenceThemes,inquiryFocus,upcloseEvidence,upcloseProgrammes,type EvidenceTheme,type InquiryFocus,type ProgrammeId} from "@/lib/upclose";
import type {Locale} from "@/lib/site";

export function UpCloseEvidence({locale}:{locale:Locale}) {
  const zh=locale==="zh",ready=useHydrated(),[theme,setTheme]=useState<EvidenceTheme>("all");
  const findings=upcloseEvidence.filter(item=>theme==="all"||item.theme===theme);
  return <div className="upclose-evidence"><div className="upclose-filters" role="group" aria-label={zh?"按设计问题筛选调查发现":"Filter findings by design question"}>{(Object.keys(evidenceThemes) as EvidenceTheme[]).map(id=><button type="button" key={id} disabled={!ready} aria-pressed={theme===id} onClick={()=>setTheme(id)}>{evidenceThemes[id][locale]}</button>)}</div>
    <p className="upclose-results" role="status">{zh?`${findings.length} 则发现与设计回应`:`${findings.length} findings and design responses`}</p>
    <div className="upclose-evidence-grid">{findings.map(item=><article className="upclose-finding" key={item.id} data-finding={item.id}><p className="eyebrow">{evidenceThemes[item.theme][locale]}</p><h3>{item.title[locale]}</h3><dl>{item.facts.map(fact=><div key={fact.label.en}><dt>{fact.label[locale]}</dt><dd><strong>{evidencePercent(fact.count,fact.denominator)}</strong><span>{fact.count} / {fact.denominator} {zh?"人":"respondents"}</span></dd></div>)}</dl><div className="upclose-response"><span>{zh?"方案怎样回应":"THE DESIGN RESPONSE"}</span><p>{item.response[locale]}</p></div><p className="upclose-open-question">{item.question[locale]}</p><a href="#upclose-sources">{item.source} ↗</a></article>)}</div>
    <p className="upclose-data-note">{zh?"按各题有效回答计算。找到职业人士这一题有 68 个有效回答；其余所列题目为 69 人。多选题的各项比例不相加。":"Percentages use each item's valid answers: 68 for first-hand access, 69 for the other items shown. Multiple-response percentages are read separately."}</p>
  </div>;
}

export function UpCloseBrief({locale}:{locale:Locale}) {
  const zh=locale==="zh",ready=useHydrated(),[role,setRole]=useState(""),[focus,setFocus]=useState<InquiryFocus>("reality"),[programme,setProgramme]=useState<ProgrammeId>("deep-dive"),[question,setQuestion]=useState(""),[message,setMessage]=useState("");
  const text=careerBrief({locale,role,focus,programme,question});
  async function copy(){try{if(!navigator.clipboard?.writeText)throw Error("Unavailable clipboard");await navigator.clipboard.writeText(text);setMessage(zh?"准备单已复制。":"Brief copied.");}catch{setMessage(zh?"未能复制，可以使用下载文本。":"Copy did not finish. You can download the text instead.");}}
  return <div className="upclose-brief"><div className="upclose-brief-form"><p className="eyebrow">{zh?"本站新编 / 会谈准备练习":"WEBSITE EXTENSION / CONVERSATION PREPARATION"}</p><label>{zh?"想了解的职业或方向":"Career or field to explore"}<input data-brief-role value={role} maxLength={80} disabled={!ready} placeholder={zh?"例如：产品经理、项目管理……":"For example: product or project management…"} onChange={event=>setRole(event.target.value)}/></label>
    <fieldset><legend>{zh?"这次最想弄清什么？":"What would you most like to understand?"}</legend>{(Object.keys(inquiryFocus) as InquiryFocus[]).map(id=><button type="button" key={id} disabled={!ready} aria-pressed={focus===id} onClick={()=>setFocus(id)}>{inquiryFocus[id].label[locale]}</button>)}</fieldset>
    <label>{zh?"参考哪种会谈安排？":"Which programme structure would you like to refer to?"}<select data-brief-programme value={programme} disabled={!ready} onChange={event=>setProgramme(event.target.value as ProgrammeId)}>{upcloseProgrammes.map(item=><option key={item.id} value={item.id}>{item.name} · {item.format[locale]}</option>)}</select></label>
    <label>{zh?"还想补问的一件事":"One question of your own"}<textarea data-brief-question value={question} maxLength={300} rows={4} disabled={!ready} onChange={event=>setQuestion(event.target.value)} placeholder={zh?"可以写一个具体情境，给对方一点回答的背景。":"A specific situation can give the other person useful context."}/></label>
    <p className="upclose-data-note">{zh?"填写内容只用于这张准备单，不会自动发送；刷新页面后会清空。":"Your words are used for this brief and are not automatically sent. Refreshing clears them."}</p>
  </div><div className="upclose-brief-output"><h3>{zh?"带着问题，再走近一点。":"Take a better question with you."}</h3><pre data-career-brief>{text}</pre><div className="upclose-brief-actions"><button type="button" disabled={!ready} onClick={()=>void copy()}>{zh?"复制准备单":"Copy brief"}</button><a href={`data:text/plain;charset=utf-8,${encodeURIComponent(text)}`} download={`ljl-career-brief-${locale}.txt`}>{zh?"下载文本":"Download text"} ↓</a></div><p className="upclose-feedback" role="status">{message}</p></div>
  </div>;
}
