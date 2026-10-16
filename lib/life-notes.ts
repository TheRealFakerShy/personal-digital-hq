import type { Locale } from "@/lib/site";

type NoteCopy = { category: string; title: string; deck: string; facts: readonly [string, string, string]; paragraphs: readonly string[]; takeaway: string; nextLabel: string };
export type LifeNote = { slug: string; date: string; motif: "walk" | "kitchen" | "tower" | "interface" | "air"; href: string; en: NoteCopy; zh: NoteCopy };

const notes: readonly LifeNote[] = [
  {
    slug: "singapore-on-foot", date: "2026-02-06", motif: "walk", href: "/life/notes/singapore-on-foot",
    en: { category: "Singapore / Everyday life", title: "A city, one walk at a time.", deck: "Long walks, Sentosa days and a coconut shake at the end. A small piece of my Singapore routine.", facts: ["Singapore", "February 2026", "On foot"], paragraphs: [
      "When I talked about my Singapore routine in February, walking was already a substantial part of it. On days without classes, ten to fifteen thousand steps was quite normal. A day in Sentosa could take that past twenty thousand.",
      "I like that walking can be both the plan and the space between plans. There is no need to turn every outing into a carefully arranged itinerary. Getting somewhere under my own steam is a satisfying part of the day.",
      "One detail I remember from those conversations is looking for a cold Mr Coconut drink after a long walk. My usual choice was the Lite coconut shake. It is a much smaller story than a landmark or a big trip, but it belongs to this chapter just as much.",
      "A portfolio naturally collects the things with a finish line: a degree, a project, a result. I want this part of the site to hold some of the ordinary rhythm around them too. Singapore is where I study, and also where I take a walk and decide what to eat afterwards.",
    ], takeaway: "Leave some room in the day for the walk itself.", nextLabel: "From a walk to a meal" },
    zh: { category: "新加坡 / 日常", title: "走着走着，认识一座城。", deck: "平日的长距离步行、去圣淘沙的一天，还有走完之后想喝的椰子冰沙。这些也是我的新加坡生活。", facts: ["新加坡", "2026 年 2 月", "步行日常"], paragraphs: [
      "二月聊起在新加坡的日常时，走路已经占了很大一部分。没课的日子，一万到一万五千步很常见；去圣淘沙的一天，还可能走到两万多步。",
      "我喜欢走路既可以是目的，也可以只是两件事之间的一段时间。不必每次出门都安排得满满当当，靠自己一步步走到目的地，本身就挺舒服。",
      "那段时间还有个很具体的小细节：走了很久之后，想找杯冰的 Mr Coconut。平时会选 Lite 椰子冰沙。它当然算不上什么大事，但说起自己的新加坡生活，我觉得这些小事也值得留下。",
      "做个人网站，很容易只记下有明确结果的部分：读了什么学位，做了什么项目，拿到了什么成绩。我也想留一点位置给它们之间的日常。在这里读书，也在这里散步，想想接下来吃什么。",
    ], takeaway: "有时候，给一天留一点走走看看的时间就很好。", nextLabel: "走完之后，聊聊吃什么" },
  },
  {
    slug: "a-small-kitchen-plan", date: "2026-09-24", motif: "kitchen", href: "/life/notes/a-small-kitchen-plan",
    en: { category: "Everyday life / Food", title: "Dinner starts with what is already there.", deck: "Tomatoes, eggs, butter and a few practical questions about portions. Notes from planning a meal.", facts: ["September 2026", "Meal planning", "Use what is there"], paragraphs: [
      "In September I was working out a simple meal: tomato and eggs, with butter-fried prawns. I already had butter, eggs and one tomato. Before adding things to the shopping list, I wanted to work out the portions, the cost and how to avoid buying more than I could use.",
      "A few days earlier, the question had been even simpler: how to make bagged Shin Ramyun with lettuce and eggs. I wanted the sequence and the small practical details, not just a list of ingredients.",
      "These were cooking plans and recipe questions. What I want to keep here is the way a meal starts taking shape: check the cupboard, choose a manageable combination, then work out what to buy and when each ingredient goes in.",
      "It is a useful everyday counterweight to a packed study schedule. The question is small, the constraints are concrete, and the answer should make the evening easier. Enough food, a sensible shopping list, less left over.",
    ], takeaway: "Start with the cupboard before making the shopping list.", nextLabel: "A different kind of hands-on challenge" },
    zh: { category: "日常 / 吃饭这件事", title: "先看看家里有什么，再决定晚饭。", deck: "番茄、鸡蛋、黄油，还有份量和怎么买的问题。记一次很具体的晚饭计划。", facts: ["2026 年 9 月", "晚饭计划", "少买一点，物尽其用"], paragraphs: [
      "九月有一次，我想做番茄炒蛋，再配黄油煎大虾。家里已经有黄油、鸡蛋和一个番茄。接下来要想的，就是还买多少、做多少合适，以及怎样尽量不浪费。",
      "前几天聊的则更简单：袋装辛拉面，只加生菜和鸡蛋，应该怎么煮。我想知道的不只是放哪些东西，也包括先后顺序，以及那些做的时候容易忽略的小细节。",
      "这些记录里留下的是做饭前的计划和问题。我觉得这个过程本身也挺有意思：先翻翻家里有什么，再选一顿容易安排的饭，最后才决定缺什么、怎么买、什么时候下锅。",
      "课程忙的时候，这种具体的小问题反而让人轻松一点。不需要做多复杂，够吃、好安排，买回来的食材能用得上，就已经很好。",
    ], takeaway: "先看现有食材，再写购物清单。", nextLabel: "再看一次动手做东西的经历" },
  },
  {
    slug: "one-centimetre-short", date: "2026-09-30", motif: "tower", href: "/life/notes/one-centimetre-short",
    en: { category: "Campus / Teamwork", title: "A 21-centimetre tower.", deck: "Our group chose option 3A in a spaghetti-and-egg challenge and built a 21 cm structure. What I kept from the experience.", facts: ["Our choice: 3A", "Our result: 21 cm", "Spaghetti & Eggs"], paragraphs: [
      "Our group chose option 3A in the Spaghetti & Eggs classroom challenge and reached 21 centimetres. The best group reached 22 centimetres with one egg. Those were different configurations; what I remember most is how much I enjoyed working together.",
      "What I enjoyed most was working on something together. The result was visible in front of us, and the difference between an idea and a structure that actually stood up was immediate.",
      "Looking back, an earlier measurement and a test of the structure would have been useful. Once the target is concrete, feedback should be concrete too. An encouraging impression of the design is less helpful than finding out where it bends or how high it really is.",
      "I have kept this small classroom story alongside the more elaborate projects because it gives the same question a physical form: when should we stop discussing a plan and test it? The original browser game linked below takes that question in a different direction, with alignment and shrinking room for error.",
    ], takeaway: "Measure early enough that there is still time to change the structure.", nextLabel: "Try One More Layer" },
    zh: { category: "校园 / 小组合作", title: "一座 21 厘米的塔。", deck: "意面与鸡蛋的课堂挑战里，我们选择了 3A 方案，最后搭到 21 厘米。比高度更值得记住的，还有一起动手的过程。", facts: ["选择 3A 方案", "完成 21 厘米", "Spaghetti & Eggs"], paragraphs: [
      "Spaghetti & Eggs 课堂挑战里，我们组选了 3A 方案，最后搭到了 21 厘米。表现最好的一组做到了 22 厘米，放了一个鸡蛋。方案各有不同，而这次让我最开心的，是大家一起动手的过程。",
      "这次活动最有意思的地方，是大家一起动手。设计到底行不行，东西能不能立住，摆在眼前就知道。讨论时听起来合理的想法，真正搭起来，马上就有了反馈。",
      "回头看，如果更早量一下高度、试一下结构，应该会更有帮助。有了明确的目标，就需要同样具体的检查。觉得它看着还不错，终究不如知道它哪里会弯、到底有多高。",
      "我想把这件小事和正式的项目放在一起，因为它把一个问题变得很直观：什么时候该先停下来试试，再继续完善？下面的原创小游戏换了种玩法，让你在一层层对齐的过程中，感受余量是怎样慢慢变小的。",
    ], takeaway: "早点量、早点试，才来得及改。", nextLabel: "玩一局「再搭一层」" },
  },
  {
    slug: "interfaces-worth-using", date: "2026-10-16", motif: "interface", href: "/life/notes/interfaces-worth-using",
    en: { category: "Technology / Design", title: "The details I keep coming back to.", deck: "Theme controls, readable small type and Chinese that sounds like Chinese. What building this site has made me notice.", facts: ["Light / dark / auto", "Two reading languages", "Small details, repeated use"], paragraphs: [
      "Building this site has given me a very practical way to talk about design. I enjoy ambitious animation and a distinctive visual identity. I also keep coming back to details that only become obvious when someone actually uses a page.",
      "One example is automatic appearance. Following the system, following the local clock and following sunrise and sunset are three different choices. I wanted them to be understandable, with a manual choice still available.",
      "Another is text. Some of the smaller labels needed to be larger. Light and dark themes both needed readable contrast. Friends also pointed out that parts of the Chinese felt too literal. A page can be grammatically translated and still sound awkward to the person reading it.",
      "Those comments changed the work. Chinese names, sentence order, useful link labels, a CV that opens in a reader: these are all part of how a person moves through the site. I want the polished visual moments and the ordinary reading experience to improve together.",
    ], takeaway: "A beautiful page should still feel considered on the tenth visit.", nextLabel: "See the decisions behind the interface" },
    zh: { category: "科技 / 使用体验", title: "越用，越在意这些小地方。", deck: "自动配色、小字的字号，还有读起来像中文的中文。做这个网站，也让我更具体地讨论设计。", facts: ["浅色 / 深色 / 自动", "中英文阅读", "细节经得起反复使用"], paragraphs: [
      "做这个网站，让我有了一个很具体的地方去讨论设计。我喜欢大胆的动效、有辨识度的视觉，也会不断碰到一些真正用起来才容易注意到的小问题。",
      "比如自动配色。跟随系统、按本地时间切换、参考日出日落，其实是三种不同的逻辑。我希望访客看得懂，也能随时自己选浅色或深色。",
      "还有文字。电脑上有些小字需要大一点，浅色和深色都要看得清。朋友看过之后，也提醒我有些中文太像直译：字面上没错，读起来却不顺。人名、专有名词和语序，都值得重新推敲。",
      "这些反馈都能变成具体的改动。一个更好理解的按钮、一段顺口的中文、一份点开就能读的简历，都会影响访问体验。我希望漂亮的视觉和日常使用中的舒服，能一起越做越好。",
    ], takeaway: "好看的页面，也要经得起反复使用。", nextLabel: "看看这些细节背后的判断" },
  },

  {
    slug:"a-grey-sky-and-a-longer-question",date:"2026-10-15",motif:"air",href:"/life/notes/a-grey-sky-and-a-longer-question",
    en:{category:"Singapore / A question worth following",title:"A grey sky, and a longer question.",deck:"A hazy-looking day in Singapore sent me back to a subject I had not thought about for a while: Beijing’s air.",facts:["Singapore · October 2026","An observation, then a question","Readings and time scales"],paragraphs:[
      "Singapore had been looking grey when I brought up the air quality in October. It also made me realise how long it had been since I had stopped to think about Beijing’s history with haze.",
      "I wanted to go beyond remembering the bad years. What changed, how much changed, and how should we judge the result? I asked about the history, the policies, the longer-term figures and how the experience had been discussed elsewhere.",
      "One useful place to start is the measure itself. NEA publishes one-hour PM₂.₅ concentrations alongside the 24-hour PSI. One is a concentration, the other an index; a single hour and an annual average answer different questions.",
      "The Beijing figures below give that longer view a concrete starting point: 89.5 micrograms per cubic metre in 2013 and 30.5 in 2024, a reduction of 65.9%. That is a substantial change in the annual mean. It is also a reason to keep the year, the unit and the original source attached to the number.",
      "This is one of the things I enjoy about following a question: an ordinary observation can turn into a much bigger piece of learning. The grey sky was the beginning of the conversation. Understanding what the numbers mean is where the investigation starts to become useful.",
    ],takeaway:"Keep the unit, the time period and the source beside the number.",nextLabel:"Back to Life & Notes"},
    zh:{category:"新加坡 / 从一个问题聊起",title:"天空灰蒙蒙的，然后呢？",deck:"新加坡的一天，让我重新想起北京的雾霾，也想认真看看这些年到底发生了什么变化。",facts:["新加坡 · 2026 年 10 月","从眼前的观察出发","读数、单位与时间范围"],paragraphs:[
      "十月聊起空气质量时，我觉得新加坡最近灰蒙蒙的。顺着这个话题，又想起北京过去的雾霾：好像已经很久没有专门回头想过这件事了。",
      "我想了解的不只是当年有多严重，还包括后来具体做了什么、改善有多大，以及应该怎样评价。我也想看看，其他地方如何讨论北京的经验，又有哪些东西可以借鉴。",
      "查这些问题时，先弄懂指标很有帮助。新加坡 NEA 同时发布 1 小时 PM₂.₅ 浓度和 24 小时 PSI；一个是浓度，一个是指数。某一小时的变化和一年平均下来如何，也需要分开看。",
      "北京的两组历史年均值，给这个问题提供了一个具体起点：2013 年是每立方米 89.5 微克，2024 年是 30.5 微克，下降了 65.9%。这是很明显的长期变化。看这些数字时，我也会把年份、单位和原始来源一起留下来。",
      "我喜欢这种顺着一个问题继续查下去的过程。最开始只是觉得眼前的天空有点灰，聊着聊着，就会想知道一段历史、一些政策和数字背后的意思。日常里的一个小观察，也能打开很大的话题。",
    ],takeaway:"看一个数字，也看看它的单位、时间范围和来源。",nextLabel:"回到生活与随笔"},
  },
];

export const lifeNotes = [...notes].sort((a,b)=>b.date.localeCompare(a.date));
export const noteFor = (slug: string) => lifeNotes.find(note => note.slug === slug);
export function noteDate(date: string, locale: Locale) { return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`)); }
export function noteNext(note: LifeNote) {
  return ({walk:"/life/notes/a-small-kitchen-plan",kitchen:"/life/notes/one-centimetre-short",tower:"/life/play",interface:"/work#decision-notebook",air:"/life"} as const)[note.motif];
}
