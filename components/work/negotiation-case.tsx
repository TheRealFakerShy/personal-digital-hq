import { OfferEntry } from "@/components/offer-studio/offer-case";
import Link from "next/link";
import {ReadingGuide} from "@/components/reading-guide";
import {RehearsalEntry} from "@/components/offer-studio/rehearsal-page";
import { SaveReading } from "@/components/reading-list";
import { ReadingSurface } from "@/components/reading-surface";
import { NoteArt } from "@/components/life/note-art";
import type { Locale } from "@/lib/site";
const sections={
 en:[
  ["The exercise","On 28 January 2026, I took part in the El-Tek negotiation exercise at NUS. Our three-person team represented Audio Components, the seller of the fictional Z-25 technology. Price and restrictions were both negotiable. The case figures here belong to that classroom exercise."],
  ["A fallback that gave us confidence","Our team reflection described an internal alternative worth approximately US$55 million. A BATNA—the best alternative to a negotiated agreement—helps establish what to do if agreement fails. We opened at US$70 million with strong restrictions, supported by that alternative and concern for competitive protection."],
  ["How the conversation narrowed","In the written reflection, we found ourselves treating lower restrictions as a loss and responding mainly by adjusting the price. The negotiation had several dimensions, yet we increasingly handled them one at a time. Our comfortable fallback also reduced the urgency to explore what mattered most to the buyer."],
  ["The question beyond price","Fixed-pie thinking assumes that one side's gain must be the other's loss. Different priorities can create another possibility: a condition that matters greatly to one side may be less costly to the other. Finding that difference requires questions about interests, then comparisons between complete packages."],
  ["What I take forward","Our proposed improvement was to ask about priorities earlier and put several structured packages on the table together. This was a lesson from a team reflection, rather than proof that a particular new package would have succeeded. Looking back, I want a strong fallback to support good questions as well as a firm position."],
 ],
 zh:[
  ["一次课堂谈判","2026 年 1 月 28 日，我在 NUS 参加了 El-Tek 谈判练习。我们是三人卖方组，代表 Audio Components 讨论虚构的 Z-25 技术如何商业化。价格与限制条件都可以谈；这里的金额属于课堂案例。"],
  ["备选方案带来的底气","小组复盘里，我们记下了一个约 5500 万美元的内部生产备选方案。BATNA 指“谈判未达成协议时的最佳替代方案”，可以帮助判断谈不成之后怎么办。基于这个备选方案，以及保护竞争优势的考虑，我们以 7000 万美元和较强的限制条件开价。"],
  ["为什么越谈越窄","回看讨论过程，我们容易把减少限制理解为损失，再主要通过调整价格来回应。明明有几项条件可以一起比较，谈起来却越来越像逐项让步。有一个令人安心的退路，也让我们没有那么急着去弄清买方真正重视什么。"],
  ["价格之外，还能问什么","“固定蛋糕”思维，容易把一方所得看成另一方所失。但双方对条件的重视程度可能不同：对一方很重要的条件，另一方未必付出同样高的代价。先问清利益与优先级，再把完整的条件组合放在一起，才有机会看见这种差异。"],
  ["我想带到下一次的做法","小组提出的改进，是更早询问对方的优先级，同时给出几套结构清楚的组合提案。它来自一次团队复盘，具体提案是否可行，还要回到双方条件继续检验。对我而言，好的备选方案除了帮人守住立场，也应该让人有余地问得更深入。"],
 ],
} as const;
export function NegotiationCase({locale}:{locale:Locale}){const zh=locale==="zh",prefix=zh?"/zh":"";return <article className="negotiation-case" id="negotiation-article"><header className="negotiation-hero" data-motion-scene="hero"><div><Link href={`${prefix}/work`}>← {zh?"工作与学习":"Work & Learning"}</Link><p className="eyebrow">NUS / BMS5413 / 2026</p><h1>{zh?"有了底气，为什么还会谈窄？":"A strong fallback. A narrower conversation."}</h1><p>{zh?"从一次卖方小组谈判复盘，聊价格、限制条件，以及怎样把问题问得更深入。":"A seller-team reflection on price, restrictions and the questions that make room for another kind of agreement."}</p><SaveReading locale={locale} kind="negotiation"/></div><div className="negotiation-cover" aria-hidden="true"><NoteArt motif="handoff"/><span>INTERESTS / TERMS / PACKAGES</span></div></header>
 <dl className="negotiation-facts"><div><dt>{zh?"我的参与":"My role"}</dt><dd>{zh?"卖方三人组成员":"Member of the three-person seller team"}</dd></div><div><dt>{zh?"材料":"Material"}</dt><dd>{zh?"小组谈判分析与复盘":"Team negotiation analysis and reflection"}</dd></div><div><dt>{zh?"回看的重点":"The question I revisit"}</dt><dd>{zh?"从逐项让步，到比较条件组合":"From separate concessions to complete packages"}</dd></div></dl>
 <ReadingGuide locale={locale} kind="negotiation"/>
 <ReadingSurface locale={locale} minutes={5}><div className="negotiation-prose article-prose" id="article-text">{sections[locale].map(([title,body],i)=><section key={title} id={`negotiation-section-${i+1}`}><p className="eyebrow">0{i+1}</p><h2 id={`negotiation-heading-${i+1}`} tabIndex={-1} data-reading-section="">{title}</h2><p>{body}</p></section>)}<aside className="negotiation-source"><h2>{zh?"从哪里回看这次经历":"The material behind this reflection"}</h2><p>{zh?"依据：小组作业《BMS5413 Intergroup Negotiation Analysis》。本文概述我参与的课堂练习及小组共同反思，并补充此刻的个人回看。":"Based on the team paper BMS5413 Intergroup Negotiation Analysis. This page summarises the classroom exercise I participated in and our shared reflection, with a present-day personal perspective."}</p></aside></div></ReadingSurface>
 <NegotiationNext locale={locale}/>
 <RehearsalEntry locale={locale}/>
 <OfferEntry locale={locale}/>
 <nav className="singapore-onward" aria-label={zh?"继续阅读":"Keep reading"}><Link href={`${prefix}/life/notes/bugis-beyond-the-price`}>{zh?"换到 Bugis，一次真实的小额谈判":"A different scale: a real negotiation in Bugis"} ↗</Link><Link href={`${prefix}/life/singapore`}>{zh?"看看我在新加坡的这一年":"Follow my Singapore chapter"} ↗</Link><Link href={`${prefix}/work/kopi-and-co`}>{zh?"从谈判条件，读到会议决策":"From negotiation terms to a Monday decision"} ↗</Link></nav></article>;}

function NegotiationNext({locale}:{locale:Locale}){
 const zh=locale==="zh";
 const questions=zh?[
  ["限制条件背后，最想保护的是什么？","回看这次练习，我会先把条件与它要保护的利益连起来。知道为什么需要这项限制，才更容易继续讨论有没有别的安排。"],
  ["有哪项条件，比价格更难改变？","先听听对方怎样排优先级，再提出方案。有些条件很重要，也有些条件可以换；逐项问清，组合才有比较的依据。"],
  ["能否把两套完整方案放在一起？","把每套方案的价格与限制一起讲清楚，让对方有机会比较整体。接下来的演练把它换成费用、工期与修改次数，可以亲手试一遍。"],
 ]:[
  ["What interest is a restriction meant to protect?","Looking back, I would connect a term to the interest behind it. Understanding why a restriction matters gives the next discussion a more useful starting point."],
  ["Which term is harder to change than the price?","Hear the other side’s priorities before proposing terms. Some conditions matter more than others; asking about them makes package comparisons more meaningful."],
  ["Could we compare two complete packages?","Explain the price and restrictions within each package so the other side can compare the whole. The rehearsal below uses fee, delivery and revisions to make that idea playable."],
 ];
 return <section className="negotiation-next" aria-labelledby="negotiation-next-title"><p className="eyebrow">{zh?"此刻回看 / 把建议问具体":"LOOKING BACK / MAKE THE NEXT QUESTION CONCRETE"}</p><h2 id="negotiation-next-title" tabIndex={-1} data-reading-section="">{zh?"如果再谈一次，我想多问这三件事。":"Three questions I would bring to another conversation."}</h2><p>{zh?"这是根据小组复盘补写的下一步问法，供读者一起想一想。":"These are present-day questions developed from the team reflection, for a reader to explore too."}</p><div>{questions.map(([title,body],i)=><details key={title}><summary><span>0{i+1}</span><strong>{title}</strong><b aria-hidden="true">＋</b></summary><p>{body}</p></details>)}</div></section>;
}
