import { projectRoutes } from "@/lib/project-routes";
import { comparisonNotes, comparisonLenses, type ComparisonLens } from "@/lib/case-comparison";
import { projectFieldbook } from "@/lib/project-fieldbook";
import type { Locale } from "@/lib/site";
export type ReadingLens = ComparisonLens;
export type ProjectPair = {left:string;right:string;lens:ReadingLens};
type Note={title:string;body:string;next:string};
type Notes=Record<ReadingLens,Note>;
// Present-day editorial readings of the already published cases, not additional outcomes.
const extra:Record<string,Record<Locale,Notes>>={
 greenway:{
  en:{
   question:{title:"Whose experience enters the measure?",body:"The team connects stakeholder needs to design goals and utility measures. Before ranking a greenway design, I would ask which users those measures represent and which needs remain outside them.",next:"Trace one need into a metric, then identify someone whose experience it may miss."},
   material:{title:"Read the generated inputs beside the diagrams.",body:"The report describes 10,000 candidate architectures and simulated survey data. The original figures explain the model structure; the conclusion calls for on-the-ground observations to improve its inputs.",next:"Keep a generated preference, a design choice and an observed use of the place distinct."},
   change:{title:"A different measure can move the frontier.",body:"A candidate is worth comparing when no available alternative improves one criterion without worsening another. Changing a utility measure or the input data can change that set, before anyone chooses a preferred design.",next:"Name the assumption to vary and the candidate comparison to repeat."},
   review:{title:"A shortlist is the start of a discussion.",body:"Pareto and fuzzy-Pareto analysis narrow the candidates. They still leave a choice about whose needs matter and how the design would work on site. The report's discussion of unexpected cost–performance behaviour belongs beside its results.",next:"Read the performance definition again before interpreting a surprising ranking."}
  },
  zh:{
   question:{title:"指标里，装进了谁的体验？",body:"团队把利益相关方需求对应到设计目标和效用指标。比较绿道方案之前，我会先看这些指标代表哪些使用者，还有哪些需求没有被表达出来。",next:"沿着一项需求找到指标，再想想它可能遗漏了谁。"},
   material:{title:"原图与生成数据，要放在一起读。",body:"报告记录了 10,000 个候选架构和模拟问卷数据。原图解释模型怎样组织问题；结论里，也提出要用现场观察改进输入。",next:"分清生成的偏好、方案里的设计选择，以及实际使用时的观察。"},
   change:{title:"评价方式变了，前沿也可能移动。",body:"如果没有其他方案能在一项指标上更好、同时不损害另一项，这个候选就值得继续比较。换一种效用定义或一组输入数据，候选范围可能先变，之后才谈得上偏好哪套设计。",next:"写明要改哪项假设，以及需要重做哪组比较。"},
   review:{title:"缩小范围之后，还要继续讨论。",body:"帕累托与模糊帕累托分析帮助筛选候选，但仍要回到使用需求和现场条件。报告里对成本与表现异常关系的讨论，也应该和结果一起读。",next:"遇到意外排序，先回头核对“表现”到底怎样定义。"}
  }
 },
 bike:{
  en:{
   question:{title:"What makes leaving every bike still look cheap?",body:"The course model puts relocation cost beside unmet rental and return demand. If the penalty for unmet demand is absent from the implementation, leaving bikes in place can look attractive for the wrong reason.",next:"Check whether the objective actually represents both parts of the intended trade-off."},
   material:{title:"Keep the formulation and the implementation in view.",body:"The original report records an incomplete implementation and zero relocations. The later three-station website lab uses its own illustrative inputs to make the objective and feasible moves inspectable.",next:"Read a model equation alongside the code behaviour and the stated result."},
   change:{title:"The weight matters only after the term exists.",body:"Changing a penalty weight is useful when unmet demand is correctly represented. In the website lab, changing prices can move the preferred relocation plan; the original implementation needs the missing terms addressed first.",next:"Distinguish repairing an objective from choosing its weights."},
   review:{title:"Return to someone looking for a bike or dock.",body:"A lower cost needs an explanation in service terms: which rentals or returns remain unmet, which bikes move and which capacities bind? The numerical optimum is easier to understand alongside those consequences.",next:"Inspect the movements and remaining shortages, not only the final objective value."}
  },
  zh:{
   question:{title:"为什么一辆车都不调，反而显得便宜？",body:"课程模型要兼顾调度成本和未满足的借还需求。如果实现中漏掉了需求惩罚项，让车留在原处就可能因为错误的原因显得划算。",next:"检查目标函数是否真的包含原先想比较的两类代价。"},
   material:{title:"模型怎么写，程序怎么跑，都要看。",body:"原报告记录了实现尚未完成，以及全零调度的结果。后来的网站实验另用三个站点的示例输入，让人能够检查目标函数和可行调度。",next:"把模型表达、程序行为和报告中的结果对起来。"},
   change:{title:"先把这一项接进去，再谈权重。",body:"未满足需求已经正确进入目标函数，调整惩罚权重才有意义。网站实验可以用价格变化比较方案；原项目则需要先补好缺失的项。",next:"分清是在修正目标函数，还是在选择权重。"},
   review:{title:"回到那个想借车、想还车的人。",body:"总成本下降，还要说明哪些需求没有满足、车辆怎样移动、哪些站点容量限制了选择。把这些后果写出来，最优值才更容易理解。",next:"一起查看车辆移动与剩余缺口，别只看最后的目标值。"}
  }
 },
 service:{
  en:{
   question:{title:"Can the service promise become scheduled work?",body:"Bon Appétit develops a delivery and collection concept into a project management plan. A proposed service still needs a scope, named work, time, people, budget and risk arrangements.",next:"Follow one promised improvement into a task and its completion check."},
   material:{title:"A budget is tied to a scope and a baseline.",body:"My cost-management chapter sits within the team plan. The course figures are planning assumptions; the later earned-value and scheduling tools use separate illustrative data to explain progress and resource questions.",next:"Identify which plan and baseline a cost or progress figure belongs to."},
   change:{title:"More time and more people are different changes.",body:"A task can be delayed by an unfinished dependency or a scarce crew. The website's schedule and finite-crew exercises let those causes be inspected separately; shortening a task does not automatically remove a resource conflict.",next:"Check dependencies, capacity and cost before updating the promised finish."},
   review:{title:"Spend and completion need the same reference.",body:"Spending less than planned may accompany less completed work. Comparing planned value, earned value and actual cost helps distinguish progress from spending, within the example's stated measurement assumptions.",next:"Ask what has been completed before interpreting the budget variance."}
  },
  zh:{
   question:{title:"服务承诺，能落实到任务吗？",body:"Bon Appétit 从投递与自提的服务构想，继续写到项目管理计划。要兑现一项服务，还需要范围、任务、时间、人手、预算和风险安排。",next:"沿着一项服务改进，找到具体任务和完成标准。"},
   material:{title:"预算要和范围、基准一起读。",body:"我的成本管理章节属于团队计划的一部分。课程金额是规划假设；后来的挣值与进度工具另用示例数据，解释进展和资源问题。",next:"先辨认一个成本或进展数字对应哪份计划、哪条基准。"},
   change:{title:"多一点时间，与多一个人，是两种改动。",body:"任务可能在等前置工作，也可能在等空闲人手。网站的进度和资源实验分别展示这两种限制；缩短一项工期，不一定就能消除人手冲突。",next:"更新完成时间前，一起检查依赖、可用人手和成本。"},
   review:{title:"花了多少，与完成多少，要有共同参照。",body:"实际花费低于计划，也可能是因为工作完成得更少。把计划价值、挣值和实际成本放在一起，才能在示例的计量假设下，分清进度与支出。",next:"解释预算差异之前，先问已经完成了哪些工作。"}
  }
 },
 place:{
  en:{
   question:{title:"What helps a visitor take the next step?",body:"The Cherry Street concept considers a district's identity, website and social-media presence. A visitor needs enough useful information to understand the place and decide how to explore it.",next:"Choose one visitor need and the next action the page should support."},
   material:{title:"Read a proposal as a proposed experience.",body:"The course work presents ideas for a Business Improvement District and its digital presence. It can show the intended information and stakeholder connections; it does not provide a measured visitor-conversion result.",next:"Find the proposed interaction, then identify the observation needed to test it."},
   change:{title:"A new audience changes the information to foreground.",body:"A first-time visitor and a local stakeholder may need different routes through the same district information. A design revision should explain whose task it improves and which material stays available.",next:"Try the same entry point with two different visitor questions."},
   review:{title:"Recognition should lead somewhere useful.",body:"A coherent identity helps introduce a place. I would also inspect whether a reader can find locations, directions and a next step, and who would keep that information current.",next:"Complete one visit-planning task, then check the maintenance responsibility."}
  },
  zh:{
   question:{title:"看过介绍，访客接下来能做什么？",body:"Cherry Street 构想讨论街区形象、网站与社交媒体。访客需要足够有用的信息，才能认识这个地方，并决定怎样继续探索。",next:"选一种访客需求，说明页面要支持的下一步操作。"},
   material:{title:"把提案当作待检验的体验来读。",body:"课程原作提出商业改善区与线上呈现的构想，可以用来查看信息安排和参与者之间的联系；要判断访客是否真的愿意行动，还得另做观察。",next:"找到一项拟议交互，再说明用什么观察检验它。"},
   change:{title:"换一种访客，信息重点也会变。",body:"第一次来的人和当地参与者，可能需要从不同入口了解同一个街区。改设计时，要说明帮谁解决了什么任务，以及其他信息还能从哪里找到。",next:"带着两种访客问题，分别走一遍同一个入口。"},
   review:{title:"认出一个地方之后，还要找得到路。",body:"一致的形象有助于介绍街区。我也会继续检查：位置、到访指引和下一步是否好找，这些信息今后又由谁维护。",next:"完成一次到访规划，再确认信息维护的责任。"}
  }
 },
 brand:{
  en:{
   question:{title:"Can a newcomer take part before learning the sport?",body:"My F1 × LEGO Quick Take asks how play and building can provide a first encounter with Formula 1. It follows that encounter into the product portfolio and the Miami and Silverstone Drivers' Parades.",next:"Describe something a newcomer can do before knowing a team's history."},
   material:{title:"A portfolio and an event show different parts of participation.",body:"The presentation's product examples and parade scenes support an analysis of how the partnership invites participation. The later three-route website studio develops play, building and collecting as choices to inspect.",next:"Identify what the original example shows and what the website adds as an exercise."},
   change:{title:"An easy first action still asks for something.",body:"Play, building and collecting ask for different commitments of attention, time and money. Choosing another entry route changes the burden on the newcomer, as well as the kind of participation offered.",next:"Compare the first action and the commitment it requires in each route."},
   review:{title:"An invitation is worth testing with a newcomer.",body:"I would ask whether someone can begin, understand the feedback and find a reason to return. An appealing partnership example provides a hypothesis for that experience; observing a participant would test it.",next:"Watch the first action before asking whether the person likes the overall idea."}
  },
  zh:{
   question:{title:"还没熟悉这项运动，可以先参与吗？",body:"我的 F1 × 乐高个人 Quick Take 讨论玩与搭建怎样成为认识一级方程式的起点，再延伸到产品组合，以及迈阿密与银石的车手巡游。",next:"说清一件新观众不必先了解车队历史、就能动手做的事。"},
   material:{title:"产品组合与现场活动，呈现不同的参与方式。",body:"演示稿中的产品和巡游场景，为联名怎样邀请人参与提供了分析材料。后来的三路径设计台，再把玩、搭建和收藏做成可以对照的选择。",next:"分清原例子呈现了什么，以及网站练习补充了什么。"},
   change:{title:"简单的第一步，也有投入要求。",body:"玩、搭建和收藏，需要的注意力、时间与金钱并不一样。换一种入口，既改变参与方式，也改变新观众开始时要付出的东西。",next:"对照每条路径的第一个动作，以及它需要的投入。"},
   review:{title:"入口是否友好，要让新人来试。",body:"我会看一个人能否开始、能否理解反馈，以及有没有继续参与的理由。联名案例可以启发这种体验，真正观察参与者，才能进一步检验。",next:"先看第一次操作怎样发生，再问对方喜不喜欢整个想法。"}
  }
 },
 negotiation:{
  en:{
   question:{title:"Which condition has the conversation left unexplored?",body:"The El-Tek seller-team reflection asks why a multi-condition negotiation narrowed around price. A credible fallback shaped the team's position, but understanding the other side still required questions.",next:"Name a non-price condition that could change the next proposal."},
   material:{title:"Keep the conversation and its reflection together.",body:"The source is a team reflection on a classroom simulation. The Bugis purchase is a separate real experience; Offer Studio and Negotiation Rehearsal use new fictional commissions with explicit rules.",next:"Identify the context before carrying a number or outcome across examples."},
   change:{title:"A better package may change several terms.",body:"Price, scope, delivery and revision limits can move together. The website exercises let the reader compare complete proposals and ask about priorities before seeing all the model's conditions.",next:"Write the whole proposal, then explain which other term makes it acceptable."},
   review:{title:"Agreement and understanding are separate questions.",body:"A model can report that a package meets both acceptance floors. The review can also inspect what was asked, which priorities became visible and what remained unknown before the offer.",next:"Read the question-and-proposal sequence beside the final result."}
  },
  zh:{
   question:{title:"还有哪个条件，刚才没有谈到？",body:"El-Tek 卖方小组复盘追问：明明有多项条件可谈，交流为什么越来越围绕价格？可靠的备选方案影响了小组立场，想了解对方在意什么，仍需要继续提问。",next:"写下一项可能改变下一版提案的非价格条件。"},
   material:{title:"把谈判过程和事后复盘放在一起。",body:"原作是课堂模拟的小组复盘。Bugis 买包是另一段真实经历；条件组合实验与谈判演练，则采用规则明确的新编虚构委托。",next:"引用一个数字或结果之前，先辨认它属于哪段经历。"},
   change:{title:"一份更合适的提案，可能同时改几个条件。",body:"价格、范围、交期和修改次数可以一起变化。网站练习让读者对照完整提案，也可以先问优先级，再在复盘中查看完整条件。",next:"写下整套提案，再解释哪项配套条件让它更容易接受。"},
   review:{title:"谈成了，还可以问是否理解得更清楚。",body:"模型能够检查方案是否达到双方接受下限。复盘还可以继续看问过什么、哪些优先级已经明确，以及报价前仍有哪些未知。",next:"把提问与提案的先后顺序，放在最终结果旁边读。"}
  }
 }
};
const aliases:Record<string,"kopi"|"requirements"|"sustainability">={kopi:"kopi",requirements:"requirements",school:"sustainability"};
const roles:Record<string,Record<Locale,string>>={
 kopi:{en:"I developed the initial individual branch and contributed to the group prototype. The case preserves the different dataset versions and the later individual reflection.",zh:"我开发了最初的个人分支，并参与小组原型。案例保留不同数据版本，以及后来的个人课程复盘。"},
 requirements:{en:"At Hangzhou Huizhi I organised requirements, fields, prototypes, calculation logic and acceptance across eight-plus workflows. The public examples reconstruct the method with fictional rules.",zh:"在杭州慧智，我围绕 8 项以上内部工作流整理需求、字段、原型、计算逻辑与验收。公开例子用虚构规则展开工作方法。"},
 school:{en:"I served as Community team lead and coordinated with sustainability and building work. My individual SYSEN 5190 plan and life-cycle report are read separately from the team reports.",zh:"我担任社区组负责人，协调可持续发展组与建筑组的工作。个人 SYSEN 5190 计划和生命周期报告，与团队报告分别对读。"},
 brand:{en:"This is my individual Product & Brand Management Quick Take. The participation studio is a later website extension of its argument.",zh:"这是我在产品与品牌管理课完成的个人 Quick Take。参与设计台是后来在网站中延伸的练习。"},
 negotiation:{en:"I participated in the three-person seller team. The source reflection is team work; the website commission models were created later.",zh:"我参与了卖方三人小组。原复盘属于小组成果，网站中的委托模型为后来新编。"}
};
export const projectReading=projectRoutes.map(route=>{
 const fieldId=({bike:"citi-bike",place:"cherry-street"} as Record<string,string>)[route.id]??route.id;
 const field=projectFieldbook.find(p=>p.id===fieldId);
 return {...route,role:roles[route.id]??{en:field!.en.contribution,zh:field!.zh.contribution},notes:extra[route.id]??{en:Object.fromEntries(comparisonLenses.map(lens=>[lens,comparisonNotes.en[lens][aliases[route.id]]])) as Notes,zh:Object.fromEntries(comparisonLenses.map(lens=>[lens,comparisonNotes.zh[lens][aliases[route.id]]])) as Notes}};
});
export const defaultProjectPair:ProjectPair={left:"kopi",right:"bike",lens:"question"};
export const pairPresets=[
 {left:"kopi",right:"bike",lens:"review",en:["Evidence and an objective","Check the recommendation, then the function that makes a result look good."],zh:["依据与目标函数","一边核对建议的依据，一边检查结果为什么显得更好。"]},
 {left:"requirements",right:"school",lens:"change",en:["Rules and a life cycle","Trace a changed condition through implementation, ownership and use."],zh:["规则与生命周期","沿着一项条件变更，读到实现、责任与实际使用。"]},
 {left:"place",right:"brand",lens:"question",en:["Two ways to welcome someone","Compare a district's digital entrance with a newcomer's first encounter with F1."],zh:["怎样邀请一个人开始","把街区的线上入口，与新观众第一次接触 F1 放在一起看。"]},
 {left:"greenway",right:"service",lens:"material",en:["A design and a delivery plan","Compare assumptions used to evaluate a design with those used to plan its delivery."],zh:["设计方案与交付计划","对照评价方案时的假设，以及安排交付时的假设。"]}
] satisfies (ProjectPair&{en:readonly[string,string];zh:readonly[string,string]})[];
export function validProjectPair(value:unknown):value is ProjectPair{
 if(!value||typeof value!=="object")return false;
 const v=value as ProjectPair;return projectReading.some(p=>p.id===v.left)&&projectReading.some(p=>p.id===v.right)&&v.left!==v.right&&comparisonLenses.some(l=>l===v.lens);
}
export function projectPairHash(value:ProjectPair){if(!validProjectPair(value))throw new Error("Invalid project pair");return `#compare=${value.left},${value.right},${value.lens}`;}
export function readProjectPair(hash:string):ProjectPair|null{
 const m=/^#compare=([a-z-]{1,20}),([a-z-]{1,20}),([a-z-]{1,12})$/.exec(hash);if(!m)return null;
 const value={left:m[1],right:m[2],lens:m[3]};return validProjectPair(value)?value:null;
}
export function changeProjectPair(pair:ProjectPair,side:"left"|"right",id:string):ProjectPair{
 if(!validProjectPair(pair)||!projectReading.some(p=>p.id===id))return pair;
 const other=side==="left"?"right":"left";
 return id===pair[other]?{...pair,[side]:id,[other]:pair[side]}:{...pair,[side]:id};
}
export function projectPairText(pair:ProjectPair,locale:Locale){
 if(!validProjectPair(pair))throw new Error("Invalid project pair");
 const zh=locale==="zh",prefix=zh?"/zh":"";
 return [zh?"LJL / 项目对读提纲":"LJL / Project reading guide",zh?"2026 年 10 月编写；原项目日期与分工见各案例。":"Edited October 2026; original project dates and roles are stated in each case.",`https://www.ronaldoli.com${prefix}/work/project-comparison${projectPairHash(pair)}`,...[pair.left,pair.right].flatMap(id=>{const p=projectReading.find(p=>p.id===id)!;return ["",p[locale].title,p[locale].context,p.role[locale],...comparisonLenses.flatMap(lens=>{const n=p.notes[locale][lens];return ["",n.title,n.body,(zh?"接着检查：":"Next check: ")+n.next];}),"",p[locale].boundary,...p.steps.map(step=>`${step[locale][0]} — https://www.ronaldoli.com${prefix}${step.path}`)];}),"",zh?"带到下一个问题：哪一项检查值得借用？换了场景后，要补什么材料才能用？":"For the next problem: which check is worth borrowing, and what new material would it need in that setting?",""].join("\n");
}
