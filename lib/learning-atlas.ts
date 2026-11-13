type Local = { en: string; zh: string };
type Stop = { id: string; place: Local; field: Local; period: string };
type Reading = { path: string; en: [title: string, description: string]; zh: [title: string, description: string] };
type Lens = { id: string; title: Local; question: Local; readings: [Reading, Reading, Reading] };

export const learningStops: readonly Stop[] = [
  { id: "bloomington", place: { en: "Bloomington", zh: "布卢明顿" }, field: { en: "Informatics · Indiana University", zh: "信息学 · 印第安纳大学" }, period: "2018–2021" },
  { id: "ithaca", place: { en: "Ithaca", zh: "伊萨卡" }, field: { en: "Systems Engineering · Cornell", zh: "系统工程 · 康奈尔大学" }, period: "2022–2023" },
  { id: "singapore", place: { en: "Singapore", zh: "新加坡" }, field: { en: "Management · NUS Business School", zh: "管理学 · 新加坡国立大学商学院" }, period: "2026" },
];

export const learningLenses: readonly Lens[] = [
  {
    id: "design", title: { en: "Design", zh: "设计" },
    question: { en: "How does a need become something people can use?", zh: "一句需求，怎么变成别人用得起来的东西？" },
    readings: [
      { path: "/work#learning-network", en: ["People around the interface", "Informatics put information systems in a business and social context. A useful first question is who enters the information, who reads it and what each person is trying to finish."], zh: ["先看界面两边的人", "信息学把信息系统放进商业与社会情境里。看一张界面时，可以先问谁填数据、谁读数据，两边的人各自要办成什么事。"] },
      { path: "/work/sustainable-education", en: ["A school that has to work every day", "The CUSD school concept brings together classroom use, water and gardens. Compare the individual management plan with the team’s reports and follow a need into a checkable design requirement."], zh: ["学校方案要经得起日常使用", "康奈尔的学校设计把教室使用、用水和花园放在同一个方案里。对读个人管理计划与团队报告，追一条需求，看它怎么落到可以检查的设计要求上。"] },
      { path: "/work/kopi-and-co", en: ["Three screens before a Monday decision", "In the Kopi & Co group project, the prototype gives a manager a place to see the situation, compare choices and act. Open the screens in order and look for the evidence that travels with the decision."], zh: ["周一作决定前，先看哪三屏", "Kopi & Co 小组原型让管理者先看情况、再比较方案、最后作决定。按顺序打开三屏，看看哪些信息需要一直跟到最后一步。"] },
    ],
  },
  {
    id: "evidence", title: { en: "Evidence", zh: "证据" },
    question: { en: "What does the evidence let us decide?", zh: "手里的证据，够我们作什么决定？" },
    readings: [
      { path: "/about#about-background-heading", en: ["Start with the data in context", "The informatics and business combination makes a useful starting point for asking where a dataset came from and whose work it represents. A field can have a clear type and still carry an unclear meaning."], zh: ["先弄清数据是怎么来的", "信息学与商科放在一起，容易看到数据背后是谁在工作。一列数据的类型可以定义得很清楚，填表的人对它的理解却可能各不相同。"] },
      { path: "/work/urban-systems", en: ["Two axes, one choice still open", "The greenway team’s original cost-versus-performance figure puts alternatives on the same axes. Read the figure and ask which options you can rule out and which depend on how much the extra performance is worth."], zh: ["两条轴画出来，选择还没结束", "绿道项目的团队原图把成本和表现放到同一张图里。先看哪些方案可以排除，再看剩下的方案多花多少钱、多换来多少表现。"] },
      { path: "/work/ocbc", en: ["Give the pilot something to answer", "The OCBC case links a two-site pilot to service and expenses. Follow the proposed comparison and ask what would let the team tell a useful improvement from a change in which customers came in."], zh: ["让两站点试点回答一个具体问题", "OCBC 案例把两站点试点、服务和费用放在一起。顺着方案看，怎样判断观察到的是服务改善，还是来办理业务的客户群变了？"] },
    ],
  },
  {
    id: "handoff", title: { en: "Handoffs", zh: "交接" },
    question: { en: "What does the next person need to carry the work forward?", zh: "下一位接手的人，需要拿到什么才能继续？" },
    readings: [
      { path: "/work#project-siemens", en: ["A screen changes. What else moves?", "At the end of the Indiana period, the Siemens placement brought building-management requirements into early HTML/CSS prototypes and customer documentation. Compare what a screen can show with what a written requirement must carry."], zh: ["一张界面改了，还有什么要一起改？", "印第安纳阶段尾声的西门子实习，把楼宇管理需求带进早期 HTML/CSS 原型和面向客户的文档。看看哪部分能在界面上演示，哪部分需要写进需求。"] },
      { path: "/work/service-planning", en: ["Pass along the baseline", "The Cornell project’s cost-management chapter tracks what was planned, what was completed and what was spent. Try handing off a progress update with only one of those three numbers, then see what the receiver would have to ask."], zh: ["把比较基准也交过去", "康奈尔项目的成本管理章节区分计划做多少、实际完成多少和已经花多少。试着只带一个数字去交接，想想接手的人还得追问什么。"] },
      { path: "/life/notes/what-a-handoff-needs", en: ["Leave the reason beside the result", "The Singapore field note returns to the handoff as a writing problem. A colleague should be able to see which choice was made, what it depended on and which question to reopen when the situation changes."], zh: ["把当时为什么这么做也留下", "这篇交接札记把接手当作一个写作问题。后来的人要能看出当时选了什么、依赖哪些条件，情况变了又该先重新打开哪个问题。"] },
    ],
  },
  {
    id: "places", title: { en: "Places", zh: "城市" },
    question: { en: "What changes when you look at a place at walking speed?", zh: "用步行的速度看一座城，会多看见什么？" },
    readings: [
      { path: "/life/city-observatory", en: ["Put Bloomington back on the clock", "Use Bloomington in the City Observatory and compare it with Singapore at the same instant. Reading both local clocks makes one shared timestamp feel like two different parts of an ordinary day."], zh: ["把布卢明顿拨回当地时间", "在城市观察台里选布卢明顿，再和新加坡对照同一时刻。两座城市各用自己的钟，同一个时间戳可能分别落在一天的开头和尾声。"] },
      { path: "/work/urban-systems#greenway-gallery-title", en: ["From a walk to a set of needs", "Follow the Cornell greenway figures from needs to candidate designs. Try reading the comparison as a person using the path, then as the person who has to explain how the alternatives were evaluated."], zh: ["从一段路走到一组需求", "沿康奈尔绿道的原图，从需求走到候选方案。先以走这条路的人的身份读，再换成要向别人解释方案如何比较的人。"] },
      { path: "/life/notes/singapore-on-foot", en: ["Notice where the route changes", "The Singapore walking note starts from an everyday route. Use it as a companion to the urban systems work: which details are easiest to spot on foot, and which only become visible when several routes are compared?"], zh: ["留意路线在哪里变了", "新加坡的步行札记从一段日常路线出发。把它与城市系统项目并排读，哪些细节走一趟就能看见，哪些要比较几条路线才会浮现？"] },
    ],
  },
  {
    id: "revision", title: { en: "Revision", zh: "重做一遍" },
    question: { en: "What would you change when you revisit the work?", zh: "带着今天的问题回去，哪一处值得重做？" },
    readings: [
      { path: "/work/requirements-to-rules", en: ["Make the early prototype testable", "Take the question from an early interface into the later Hangzhou requirements case. Pick a calculation field and look for the example that proves two readers interpreted the rule the same way."], zh: ["给原型补一个能验证的例子", "把早期原型留下的问题带到后来的杭州需求案例里。挑一个计算字段，找一个能证明开发者和使用者把规则理解成同一件事的样例。"] },
      { path: "/work/project-comparison", en: ["Read two Cornell cases together", "Pair the school and greenway projects in the comparison desk. Check who defined the need, what form the evidence took and what you would verify first if the design moved forward."], zh: ["把两份康奈尔项目摆在一起", "在项目对读台选学校设计和绿道项目。并排看需求由谁提出、依据是什么，以及方案若要继续推进，最先该验证什么。"] },
      { path: "/life/notes/old-projects-new-questions", en: ["Reopen the folder from Singapore", "Return to earlier work through the Singapore reflection. One useful reread is to mark the sentence that still holds, then the question you would now ask before accepting the next sentence."], zh: ["在新加坡重新打开旧项目", "顺着新加坡这篇随笔回到旧作。可以先找一句今天依然站得住的话，再标出下一句之前，今天的你会多问哪一个问题。"] },
    ],
  },
];

export function learningSelection(search: string) {
  const params = new URLSearchParams(search);
  return {
    theme: learningLenses.find(lens => lens.id === params.get("lens")),
    city: learningStops.findIndex(stop => stop.id === params.get("city")),
  };
}
