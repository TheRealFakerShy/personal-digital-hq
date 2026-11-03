import type { Locale } from "@/lib/site";
export const singaporeTopics=["all","learning","everyday","making"] as const;
export type SingaporeTopic=typeof singaporeTopics[number];
type Copy={period:string;title:string;body:readonly string[];link:string};
export const singaporeScenes:readonly {id:string;topic:Exclude<SingaporeTopic,"all">;path:string;motif:"race"|"conversation"|"questions"|"market"|"interface"|"kitchen"|"cities"|"brief";en:Copy;zh:Copy}[]=[
{
  "id": "the-walk-a-map-leaves-out",
  "topic": "everyday",
  "path": "/life/notes/the-walk-a-map-leaves-out",
  "motif": "cities",
  "en": {
    "period": "3 NOVEMBER / ON FOOT",
    "title": "What happens between the two ends of a route?",
    "body": [
      "A walk home after class and an afternoon in Sentosa are measured differently in the February notes. The new reflection takes those everyday journeys back to the Greenway coursework, and asks what a route comparison should keep visible."
    ],
    "link": "Read the walking reflection"
  },
  "zh": {
    "period": "11 月 3 日 / 步行",
    "title": "从起点到终点，中间还有什么？",
    "body": [
      "下课回去的路，和在圣淘沙走上大半天，数字能记下它们的长短。新札记把这两种日常带回康奈尔的绿道作业，想想比较路线时，还该把哪些细节留在纸面上。"
    ],
    "link": "读步行札记"
  }
},
 {id:"upclose",topic:"learning",path:"/work/upclose",motif:"brief",en:{period:"OCTOBER / UPCLOSE",title:"Look beyond the job title.",body:["In our seven-person Product & Brand Management team, UpClose brought a career question into product design: how can someone understand the work before making a major commitment? The concept connects professional conversations, practical tasks and reflection.","The team's exploratory questionnaire collected 69 responses. The case keeps the questions and denominators beside the findings, then follows the design into six stages and a conversation brief authored for this website."],link:"Open the UpClose project"},zh:{period:"10 月 / UPCLOSE",title:"职位名称之外，工作是什么样？",body:["在产品与品牌管理课的七人团队里，UpClose 把一个职业问题带进了产品设计：作出重要选择之前，怎样更具体地了解一份工作？团队将职业人士会谈、实践任务和反思接成一段体验。","探索性问卷收集了 69 份回答。专题把问法与分母放在发现旁边，再沿着六阶段方案，展开到本站新编的会谈准备单。"],link:"进入 UpClose 项目"}},
{
  "id": "choosing-the-question",
  "topic": "learning",
  "path": "/life/notes/choose-the-problem-before-the-answer",
  "motif": "questions",
  "en": {
    "period": "27 OCTOBER / FINAL PROJECTS",
    "title": "Choose the question worth taking further.",
    "body": [
      "As the final projects take shape, I keep returning to the difficulty behind a promising idea: who experiences it, what remains unresolved and what material would help us decide what to do.",
      "A new note connects that question with the earlier Kopi reflection, keeping alternative approaches open before settling on a proposal."
    ],
    "link": "Read the new October note"
  },
  "zh": {
    "period": "10 月 27 日 / 期末项目",
    "title": "这次，先把哪个问题做深？",
    "body": [
      "期末项目逐渐成形，我又回到一个想法背后的困难：谁在遇到它，还有什么没解决，接下来需要找什么材料？",
      "这篇新札记，也接着回看 Kopi 留下的问题。先把备选路径留住，再想清为什么选定某个方案。"
    ],
    "link": "读一读这篇新札记"
  }
},

{"id": "earlier-work", "topic": "learning", "path": "/life/notes/old-projects-new-questions", "motif": "questions", "en": {"period": "25 OCTOBER / REVISITING EARLIER WORK", "title": "From Singapore, another reading of Ithaca.", "body": ["The greenway and Citi Bike coursework leave different questions to revisit: what an evaluation measure represents, and whether an implementation expresses its intended objective. Kopi brings the level of available evidence into another setting.", "The new project reading desk puts two cases beside one another. It keeps the contributions and source routes close while asking which checks are worth carrying into another problem."], "link": "Read the new reflection"}, "zh": {"period": "10 月 25 日 / 此刻回看早期作业", "title": "从新加坡，再读伊萨卡的作业。", "body": ["绿道与 Citi Bike 原作留下了不同的问题：评价指标代表什么，程序又有没有表达原先的目标？到了 Kopi，材料的层次与决策需要的细节，也可以放在一起琢磨。", "新的项目对读台，让两项经历并排出现。分工与原作路径放在旁边，再问哪些检查值得带到另一个问题里。"], "link": "读一读这篇新札记"}},

 {id:"classroom",topic:"learning",path:"/work/negotiation",motif:"interface",en:{period:"28 JANUARY / NUS",title:"A strong position, and a useful reflection.",body:["In the El-Tek classroom negotiation, I was part of the three-person seller team. Our written reflection returned to a question that survived the exercise: why did a conversation with several negotiable conditions become so focused on price?","The experience adds a management perspective to my earlier systems-engineering work. A good alternative provides discipline; understanding the other side's priorities takes a different kind of attention. The website now offers two ways to explore that question: compare complete offers, or rehearse a conversation before revealing the full conditions."],link:"Read the negotiation reflection"},zh:{period:"1 月 28 日 / NUS",title:"有了底气，也要继续问。",body:["El-Tek 课堂谈判里，我是卖方三人组的一员。小组复盘时，我们回到一个很值得琢磨的问题：明明有几项条件可以谈，为什么最后却越来越围着价格打转？","从系统工程走到管理学，这类练习给我添了一种看问题的角度。有一个可靠的备选方案，可以让人守住底线；想弄明白对方在意什么，还得继续问。网站把这个问题继续展开：可以对照两版提案，也可以先问条件、走完一次谈判，再展开完整复盘。"],link:"阅读谈判复盘"}},
 {id:"bugis",topic:"everyday",path:"/life/notes/bugis-beyond-the-price",motif:"market",en:{period:"5 MARCH / BUGIS",title:"S$25, then S$20. A conversation beyond class.",body:["After class, I went with a classmate to Bugis Market. A bag was marked at S$25; we proposed buying two at S$20 each. The seller accepted, and I checked the S$20 amount at the till before paying.","I was pleased with a realistic result: S$5 off, or 20%. The quantity condition mattered as much as the number. A small purchase gave the classroom discussion something concrete to return to."],link:"Read the Bugis story"},zh:{period:"3 月 5 日 / BUGIS",title:"25 新币，谈到 20 新币。",body:["课后和同学去了 Bugis Market。一个包标价 25 新币，我们提出买两个、每个 20 新币，卖方接受了。我确认收银系统录入的是 20 新币，才完成付款。","省下 5 新币，也就是 20%，是一个让我很满意、也很实际的结果。回看时，买两个这个条件，和最后的价格一样值得记住。课堂里的讨论，就这样接上了一次具体的消费经历。"],link:"读一读 Bugis 的故事"}},
 {id:"questions",topic:"learning",path:"/work/evidence-studio",motif:"questions",en:{period:"OCTOBER / A PROJECT REVISITED",title:"Ask what the records can answer.",body:["After the Kopi presentation, I returned to its management questions in my individual problem-solving reflection. Outlet-week comparisons could support an investigation; product changes and staff rosters needed more specific evidence.","The evidence studio develops that retrospective idea into a website exercise. Choose the question, assume additional material is available, then compare the next steps and keep your reasoning."],link:"Try the evidence studio"},zh:{period:"10 月 / 再看一个项目",title:"这些数据，能回答什么？",body:["Kopi 演示之后，我在个人问题解决作业里，又回到那几个管理问题。门店周度数据可以支持排查；进一步调整产品、安排班次，还需要更具体的材料。","证据准备台，是沿着这次事后复盘做出的网站练习。换一个问题、假设补一组材料，再把前后两版放在一起，记下自己的理由。"],link:"进入证据准备台"}},
 {id:"stronger-tools",topic:"making",path:"/life/notes/what-to-build-with-stronger-tools",motif:"questions",en:{period:"22 OCTOBER / NUS",title:"Stronger tools, and a question about what to make.",body:["In a guest-speaker session, I spoke about creativity and useful ideas aligned with longer-term goals. Later, I asked how stronger AI capabilities might change expectations for people entering a field or moving into a new role.","Continuing this website gives me a place to return to both questions: choose something worth building, then make the connection between the idea, its evidence and a reader’s next action easier to inspect."],link:"Read the October note"},zh:{period:"10 月 22 日 / NUS",title:"工具更强，接下来想做什么？",body:["一次嘉宾分享里，我谈到了创造力，以及让想法服务于更长远的目标。后来又问：AI 能力提高，会怎样影响刚进入一个领域、或转向新角色的人面对的要求？","继续做这个网站，也让我有机会反复想这两个问题：选一件值得做的事，再把想法、依据和读者能做的下一步，联系得更清楚。"],link:"读一读这篇十月札记"}},
 {id:"conversation",topic:"learning",path:"/life/notes/leave-room-for-the-reply",motif:"conversation",en:{period:"14 & 18 OCTOBER / NUS",title:"A question, and room for the reply.",body:["In a NUS guest-speaker session, I asked how leadership, values and career choices change over time. A few days later, I noticed myself listening more in group conversations and waiting for others to finish before replying.","I still enjoy contributing. Giving someone else's thought a little more space is a habit I want to keep practising alongside that enthusiasm."],link:"Read the October reflection"},zh:{period:"10 月 14 日、18 日 / NUS",title:"问完，也听完。",body:["NUS 的一次嘉宾分享里，我问到了领导方式、价值观和职业选择怎样随人生阶段变化。几天后的小组交流中，我留意到自己开始更多地听，等别人说完再回应。","我还是很愿意参与讨论，也想把这份热情和多一点耐心放在一起，继续练一练。"],link:"读一读这篇十月札记"}},
 {id:"projects",topic:"learning",path:"/work/kopi-and-co",motif:"brief",en:{period:"PROJECTS / NUS",title:"From a classroom challenge to a Monday meeting.",body:["The spaghetti-and-eggs challenge ended with our tower at 21 cm. The Kopi & Co group project took a different form: data from 42 outlets and an interface organised around the questions for a Monday meeting.","I enjoy keeping both kinds of work in view. One puts materials and teamwork in front of us; the other asks how an analysis can help someone make the next decision. The original project and my later interactive reconstruction can be explored together here."],link:"Open the Kopi & Co case"},zh:{period:"课程项目 / NUS",title:"从课堂上的塔，到周一会议。",body:["意面与鸡蛋挑战里，我们最后搭到了 21 厘米。Kopi & Co 小组项目换了一种形式：面对 42 家门店的数据，把周一会议需要回答的问题整理进一个原型。","我很喜欢把这两种经历都留下来。一个要面对材料和现场配合，一个要想清分析怎样帮助下一步决策。项目原作和后来做的网站互动，可以在这里接着对照。"],link:"进入 Kopi & Co 案例"}},
 {id:"city",topic:"everyday",path:"/life/city-observatory",motif:"cities",en:{period:"AROUND THE CITY",title:"The ordinary days around the coursework.",body:["Long walks, deciding dinner from what is already in the kitchen, and looking up at a grey sky: these belong beside the coursework too. They give this Singapore chapter its everyday texture.","Questions about weather and daylight became the city observatory. It lets me put Singapore beside Beijing, Ithaca or another place, then return to the small practical question that started the comparison."],link:"Compare two cities"},zh:{period:"课业之外 / 城市日常",title:"一天里，还有很多别的事情。",body:["走一段长路，看看家里有什么再决定晚饭，抬头觉得天空有点灰。这些事情也和课程一起，组成了我在新加坡的生活。","关于天气和日光的问题，后来做成了城市观察台。把新加坡和北京、伊萨卡或另一座城市放在一起看看，再回到最初那个很具体的问题：今天想怎么过？"],link:"去城市观察台看看"}},
 {id:"brand-play",topic:"learning",path:"/work/from-grid-to-bricks",motif:"race",en:{period:"2026 / BMS5513",title:"Explain a familiar sport to a new audience.",body:["For my Product & Brand Management Quick Take, I studied F1 × LEGO. The question was how someone might take part before understanding the whole sport. The presentation moved from a first interaction to a product portfolio, then to the Miami and Silverstone Drivers’ Parades.","It connected an interest I already follow with a question I can bring to product work: what can a newcomer do first? The website now develops that argument into three participation routes to inspect."],link:"Read the F1 × LEGO study"},zh:{period:"2026 / BMS5513",title:"把熟悉的运动，讲给新观众听。",body:["产品与品牌管理课的个人 Quick Take 里，我研究了 F1 × 乐高：还没充分看懂一项运动的人，可以先怎样参与？演示从第一次接触讲到产品组合，再讲到迈阿密与银石的车手巡游。","一个熟悉的兴趣，就这样接上了产品里的问题：第一次来的人，能够先做什么？网站把这份分析再往前展开，做成三种可以对照的参与路径。"],link:"阅读 F1 × 乐高品牌分析"}},
 {id:"making",topic:"making",path:"/gaming/art-notebook",motif:"brief",en:{period:"IDEAS BETWEEN THE PROJECTS",title:"Keep room for the things I want to make.",body:["FFXIV character briefs, small tools and this website give me another way to explore an idea. The creative notebook keeps three images alongside the roles, scene requirements and revision directions I asked for.","I want these interests to remain connected without making them all tell the same story. A gallery can invite a closer look; a game can invite a second attempt; a field note can simply keep a moment worth remembering."],link:"Enter the creative exhibition"},zh:{period:"项目之间 / 想做的东西",title:"也给好奇心留一点位置。",body:["FF14 的角色创作、小工具，还有这个网站，让我可以换一种方式把想法做出来。创作展览里留下三张画，也留下了我提出过的角色身份、场景要求和修改方向。","这些兴趣可以互相连接，也各有各的乐趣。展览可以让人多看一个细节，小游戏可以让人想再试一次，札记也可以只记下一段值得留下的日常。"],link:"走进创作展览"}},
];
export const filterSingaporeScenes=(topic:SingaporeTopic)=>singaporeScenes.filter(scene=>topic==="all"||scene.topic===topic);
export const singaporeTitle:Record<Locale,string>={en:"Singapore, in several chapters.",zh:"在新加坡，慢慢写下这一年。"};
