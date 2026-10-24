import type { Locale } from "@/lib/site";

export const readingGuides = {
  rehearsal: [["rehearsal-how-title","How to begin","怎样开始"],["rehearsal-title","The conversation","开始演练"],["rehearsal-context-title","From the reflection","从复盘出发"],["rehearsal-source-title","Source & model","经历与模型"]],
  negotiation: [["negotiation-heading-1","The exercise","课堂练习"],["negotiation-heading-2","The fallback","备选方案"],["negotiation-heading-3","A narrower conversation","为何谈窄"],["negotiation-heading-4","Beyond price","价格之外"],["negotiation-heading-5","What I take forward","带到下一次"],["negotiation-next-title","Questions to try","再多问一步"]],
  offers: [["offer-context-title","Where it began","从经历出发"],["offer-lab-title","Build an offer","组合提案"],["offer-comparison-title","Compare A and B","对照两版"],["offer-model-title","Scoring rules","计分规则"],["offer-reading-title","The next question","接下来问什么"],["offer-sources-title","Sources","经历与资料"]],
  "brand-play": [
    ["brand-section-1","First encounter","第一次接触"],
    ["brand-section-2","Product portfolio","产品组合"],
    ["brand-section-3","Race-weekend experience","比赛周末活动"],
    ["brand-section-4","Brand fit","联名的吸引力"],
    ["brand-section-5","Back to product work","回到产品问题"],
    ["participation-title","Participation studio","参与路径设计台"],
    ["brand-sources-title","Original work & sources","原作与资料"],
  ],
  service: [
    ["service-concept-title", "The proposal", "服务构想"],
    ["service-contribution-title", "My chapter", "个人章节"],
    ["service-reading-title", "Three values", "分清三个数"],
    ["progress-lab-title", "Progress desk", "进展对照台"],
    ["delivery-sequence-title", "Delivery sequence", "交付顺序实验"],
    ["service-handoff-title", "The next question", "接下来问什么"],
    ["service-sources-title", "Sources", "原作与方法"],
  ],
  urban: [
    ["urban-greenway-title", "Greenways", "绿道研究"],
    ["urban-bike-title", "Bike coursework", "单车模型"],
    ["bike-lab-title", "Rebalancing lab", "调度实验"],
    ["bike-objective-title", "Costs & thresholds", "成本与分界"],
    ["urban-branding-title", "District branding", "街区品牌"],
    ["urban-sources-title", "Original material", "原作说明"],
  ],
  requirements: [
    ["requirements-context-title", "The experience", "经历背景"],
    ["requirements-chain-title", "Four stages", "四个环节"],
    ["requirements-artifacts-title", "Deliverables", "交付关系"],
    ["requirements-trace-title", "Trace desk", "需求追踪台"],
    ["rule-change-title", "Rule comparison", "规则变更对照"],
    ["requirements-handoff-title", "Handoff review", "交接前的检查"],
    ["requirements-demo-title", "Try it", "自己试一试"],
    ["case-materials-title", "Materials", "材料导览"],
  ],
  sustainability: [
    ["systems-context-title", "The project", "项目背景"],
    ["systems-contributions-title", "My role", "我的参与"],
    ["systems-deliverables-title", "Plans & deliverables", "计划与成果"],
    ["cusd-lifecycle-title", "Life-cycle report", "生命周期报告"],
    ["cusd-sourcebook-title", "Original-work reader", "原作对读"],
    ["systems-process-title", "Process reader", "过程阅览"],
    ["systems-map-title", "System map", "关系图"],
    ["change-rehearsal-title", "Change rehearsal", "变更练习"],
    ["systems-reflection-title", "Reflection", "项目复盘"],
    ["systems-sources-title", "Sources", "资料来源"],
    ["case-materials-title", "Materials", "材料导览"],
  ],
  work: [
    ["kopi-brief-heading", "The decision", "决策"],
    ["kopi-system-heading", "The prototype", "原型"],
    ["kopi-process-title", "The process", "过程档案"],
    ["kopi-live-heading", "Try it", "亲手操作"],
    ["kopi-lessons-heading", "Lessons", "反思"],
    ["kopi-boundaries-heading", "Boundaries", "边界"],
    ["kopi-contribution-heading", "My contribution", "个人贡献"],
    ["kopi-disclosure-heading", "Authorship", "作品说明"],
    ["case-materials-title", "Materials", "材料导览"],
  ],
  "formula-1": [
    ["history-title", "The race", "比赛"],
    ["reading-title", "The trade-off", "策略权衡"],
    ["strategy-desk", "Strategy desk", "策略实验台"],
    ["sensitivity-title", "Decision map", "策略地图"],
    ["decision-title", "Decision room", "决策推演"],
    ["lessons-title", "Lessons", "启发"],
    ["strategy-sources", "Sources", "来源"],
    ["formula-1-context-title", "Go deeper", "延伸资料"],
  ],
  gaming: [
    ["fishing-story-title", "The catch", "一次钓获"],
    ["fishing-layers-title", "Opportunity", "机会链"],
    ["probability-title", "Probability lab", "概率实验"],
    ["fishing-learning-title", "Next attempt", "下一次尝试"],
    ["gaming-context-title", "Field guide", "延伸资料"],
  ],
} as const;

export type ReadingGuideKey = keyof typeof readingGuides;
export function guideSections(key: ReadingGuideKey, locale: Locale) {
  return readingGuides[key].map(([id, en, zh]) => ({ id, label: locale === "zh" ? zh : en }));
}
