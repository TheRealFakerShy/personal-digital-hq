import {allOffers,offerDays,offerDescription,offerId,offerPrices,offerRevisions,offerScore,offerWeights,validOffer,type Offer,type OfferProfile} from "@/lib/offer-studio";
import type {Locale} from "@/lib/site";

export const rehearsalIds=["opening","revisions","overlap"] as const;
export type RehearsalId=typeof rehearsalIds[number];
export const rehearsalQuestions=["priorities","timing","budget"] as const;
export type RehearsalQuestion=typeof rehearsalQuestions[number];
export const questionLabels:Record<Locale,Record<RehearsalQuestion,string>>={
 en:{priorities:"What matters most after the first draft?",timing:"When does the poster need to be ready?",budget:"How flexible is the fee?"},
 zh:{priorities:"第一稿之后，你最在意什么？",timing:"海报最晚什么时候要用？",budget:"费用还有多少调整空间？"},
};
type ScenarioCopy={title:string;brief:string;opening:string;answers:Record<RehearsalQuestion,string>;review:string};
export type RehearsalScenario={profile:OfferProfile;clientFloor:number;designerFloor:number;maxDays:number;maxPrice:number;en:ScenarioCopy;zh:ScenarioCopy};
export const rehearsalScenarios:Record<RehearsalId,RehearsalScenario>={
 opening:{profile:"balanced",clientFloor:60,designerFloor:55,maxDays:7,maxPrice:280,
  en:{title:"Before opening week",brief:"You are the designer. A client needs a poster for a small event. Ask about their priorities, then propose a complete package.",opening:"We have an event coming up. Can you send an offer for the poster?",answers:{priorities:"One agreed draft is enough if we settle the content beforehand. I care about the overall fee and having it ready in time.",timing:"It needs to be ready within seven days. A fourteen-day delivery misses the event.",budget:"The fee can be up to S$280. I still compare value across the whole package; being within budget alone is not enough."},review:"The seven-day deadline is a hard constraint. Within it, several complete packages can meet both score floors. Asking about timing can prevent an attractive but unusable offer."},
  zh:{title:"赶在活动开始前",brief:"你是设计方，对方要为一场小活动制作海报。先了解需求，再提出包含费用、工期和修改次数的完整方案。",opening:"我们快要办活动了，想请你做张海报，可以先报个方案吗？",answers:{priorities:"内容能提前定好，第一稿后不再修改也可以。我主要想兼顾整体费用和使用时间。",timing:"七天之内就要用。十四天以后交付，就赶不上活动了。",budget:"最多可以到 280 新币。我还是会一起比较整套条件；费用没超预算，也得看方案是否合适。"},review:"七天是明确的时间限制。在这个范围内，有几种条件组合可以同时达到双方下限。先问使用时间，能减少提出“看起来不错，但用不上”的方案。"}},
 revisions:{profile:"revision-first",clientFloor:70,designerFloor:55,maxDays:14,maxPrice:280,
  en:{title:"Room for another version",brief:"The client has several people reviewing the poster. Find out what they need from the revision process before trading terms.",opening:"There may be a few changes after people see the draft. What could you offer?",answers:{priorities:"Two revision rounds matter a lot. Different reviewers may respond at different times.",timing:"Fourteen days works. Faster is nice, but revision room matters much more to us.",budget:"We can consider up to S$280, depending on the complete terms. I would rather discuss the package than the fee alone."},review:"The client gives revision room a high weight and can wait fourteen days. Extra time may offset revision effort for the designer. Several feasible packages exist; their distribution of value differs."},
  zh:{title:"给下一版留点空间",brief:"对方需要协调几位海报审阅人。先问清修改安排，再讨论不同条件怎样搭配。",opening:"初稿出来，可能还有几位同事要提意见。你看可以怎样安排？",answers:{priorities:"两轮修改很重要，几位审阅人的意见可能不会同时到。",timing:"十四天可以。早点交当然不错，但修改空间对我们更重要。",budget:"可以考虑到 280 新币，要结合整套条件看。我更想先把方案谈清楚。"},review:"对方很看重修改空间，也能接受十四天的工期。延长工期，可能让设计方有余地承担修改。这里有几种双方都能接受的组合，但双方获得的分数并不相同。"}},
 overlap:{profile:"balanced",clientFloor:80,designerFloor:55,maxDays:7,maxPrice:160,
  en:{title:"Is there an overlap?",brief:"A client has a tight budget and timetable. Explore the conditions, then decide whether an agreement exists within the offered terms.",opening:"We need a poster soon and have a fairly tight budget. Can we find something that works?",answers:{priorities:"I am comparing fee, timing and revision room together. With these constraints, I need a particularly strong overall package.",timing:"We need it within seven days. Waiting longer is not an option for this event.",budget:"S$160 is the maximum available. I cannot raise it for this commission."},review:"There is no package in this 45-option model that satisfies every constraint and both score floors. Ending the discussion can be appropriate. A real conversation could revisit scope or alternatives; this exercise keeps its three terms fixed."},
  zh:{title:"这些条件，有交集吗？",brief:"对方的预算和时间都比较紧。先了解条件，再判断在这次练习提供的范围内，能否达成协议。",opening:"我们比较着急，预算也有限。你看能不能找到一个双方都合适的方案？",answers:{priorities:"费用、时间和修改空间，我会放在一起看。条件比较紧，我需要整套方案都足够合适。",timing:"七天之内要用。这次活动不能再往后等。",budget:"最多只有 160 新币，这次委托没法追加预算。"},review:"在这 45 种组合里，没有方案同时符合全部限制和双方分数下限。结束讨论，也可以是合理的选择。真实谈判还可以重新讨论范围或寻找别的办法；这次练习先固定这三项条件。"}},
};
export type OfferFailure="timing"|"budget"|"value";
export function inspectRehearsalOffer(id:RehearsalId,offer:Offer){
 const scenario=rehearsalScenarios[id],[client,designer]=offerScore(offer,scenario.profile),failures:OfferFailure[]=[];
 if(offerDays[offer[1]]>scenario.maxDays)failures.push("timing");
 if(offerPrices[offer[0]]>scenario.maxPrice)failures.push("budget");
 if(client<scenario.clientFloor)failures.push("value");
 const safe=designer>=scenario.designerFloor;
 return {client,designer,safe,failures,accepted:safe&&failures.length===0};
}
export type RehearsalEvent={kind:"question";question:RehearsalQuestion}|{kind:"offer";packages:readonly Offer[];accepted:number|null};
export type RehearsalState={scenario:RehearsalId;events:readonly RehearsalEvent[];outcome:"deal"|"limit"|"walked"|null};
export const startRehearsal=(scenario:RehearsalId):RehearsalState=>({scenario,events:[],outcome:null});
export const rehearsalRounds=(state:RehearsalState)=>state.events.filter(event=>event.kind==="offer");
export function askRehearsal(state:RehearsalState,question:RehearsalQuestion):RehearsalState{
 if(state.outcome||!rehearsalQuestions.includes(question)||state.events.some(e=>e.kind==="question"&&e.question===question))return state;
 return {...state,events:[...state.events,{kind:"question",question}]};
}
export function submitRehearsal(state:RehearsalState,packages:readonly Offer[]):RehearsalState{
 if(state.outcome||rehearsalRounds(state).length>=3||packages.length<1||packages.length>2||!packages.every(validOffer)||new Set(packages.map(offerId)).size!==packages.length||packages.some(p=>!inspectRehearsalOffer(state.scenario,p).safe))return state;
 const inspected=packages.map((p,i)=>({...inspectRehearsalOffer(state.scenario,p),i}));
 // Equal client scores resolve to the first proposed package, keeping replay deterministic.
 const accepted=inspected.filter(p=>p.accepted).sort((a,b)=>b.client-a.client||a.i-b.i)[0]?.i??null;
 return {...state,events:[...state.events,{kind:"offer",packages:packages.map(p=>[p[0],p[1],p[2]] as const),accepted}],outcome:accepted!==null?"deal":rehearsalRounds(state).length===2?"limit":null};
}
export const finishRehearsal=(state:RehearsalState):RehearsalState=>state.outcome?state:{...state,outcome:"walked"};
export const rehearsalCandidates=(id:RehearsalId)=>allOffers.map(offer=>({offer,...inspectRehearsalOffer(id,offer)}));
export function refusalText(failures:readonly OfferFailure[],locale:Locale){
 const reasons={en:{timing:"The delivery misses my timetable.",budget:"The fee exceeds my available budget.",value:"The overall package does not meet my preference floor."},zh:{timing:"这个交付时间赶不上安排。",budget:"费用超过了这次能用的预算。",value:"整套条件还没达到我的接受下限。"}};
 return failures.map(f=>reasons[locale][f]).join(" ");
}
export function rehearsalReport(state:RehearsalState,reason:string,locale:Locale){
 const zh=locale==="zh",scenario=rehearsalScenarios[state.scenario],weights=offerWeights[scenario.profile];
 const outcome=state.outcome?({deal:zh?"达成协议":"Agreement",limit:zh?"用完报价机会":"Proposal limit reached",walked:zh?"主动结束":"Ended by the designer"})[state.outcome]:(zh?"进行中":"In progress");
 const events=state.events.flatMap((event,i)=>{
  if(event.kind==="question")return [`${i+1}. ${zh?"你问":"You ask"}: ${questionLabels[locale][event.question]}`,`${zh?"委托方":"Client"}: ${scenario[locale].answers[event.question]}`];
  return [`${i+1}. ${zh?"提案":"Proposal"}`,...event.packages.map((p,j)=>`${String.fromCharCode(65+j)}: ${offerDescription(p,locale)} | ${zh?"委托方 / 设计方分数":"Client / designer points"}: ${offerScore(p,scenario.profile).join(" / ")}`),...(event.accepted!==null?[zh?`委托方：我接受方案 ${String.fromCharCode(65+event.accepted)}。`:`Client: I accept package ${String.fromCharCode(65+event.accepted)}.`]:event.packages.map((p,j)=>`${zh?"委托方":"Client"} / ${String.fromCharCode(65+j)}: ${refusalText(inspectRehearsalOffer(state.scenario,p).failures,locale)}`))];
 });
 const terms=(zh?["费用（新币）","工期（天）","修改轮数"]:["Fee (S$)","Delivery (days)","Revisions"]).map((label,i)=>`${label} | ${zh?"选项":"Options"}: ${[offerPrices,offerDays,offerRevisions][i].join(" / ")} | ${zh?"委托方单项分数":"Client points"}: ${weights.buyer[i].join(" / ")} | ${zh?"设计方单项分数":"Designer points"}: ${weights.seller[i].join(" / ")}`);
 return [zh?"谈判演练室 / 本轮复盘 / 模型 1":"Negotiation Rehearsal / Session review / Model 1",zh?"虚构海报委托；分数与限制为本站练习设定。":"Fictional poster commission; scores and constraints are authored exercise assumptions.",scenario[locale].title,...events,`${zh?"本轮结果":"Outcome"}: ${outcome}`,`${zh?"双方分数下限":"Client / designer floors"}: ${scenario.clientFloor} / ${scenario.designerFloor}`,`${zh?"工期上限 / 费用上限":"Maximum days / fee"}: ${scenario.maxDays} / S$${scenario.maxPrice}`,...terms,scenario[locale].review,`${zh?"我的回看":"My reflection"}: ${reason.trim().slice(0,600)}`].join("\n");
}
