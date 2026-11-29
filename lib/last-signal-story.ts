import { pair, type SignalCopy } from "./last-signal";

export type SignalFlag = "jetty" | "caller" | "crew" | "shelter" | "backup" | "names" | "ledger" | "shore" | "broadcast";
export type SignalChoice = {
  label: SignalCopy;
  result: SignalCopy;
  minutes: number;
  radio?: number;
  trust?: number;
  sets?: SignalFlag;
  requires?: SignalFlag;
};
type SignalScene = { place: SignalCopy; title: SignalCopy; text: SignalCopy; choices: readonly SignalChoice[] };

function choice(label: SignalCopy, result: SignalCopy, minutes: number, extras?: Omit<SignalChoice, "label" | "result" | "minutes">): SignalChoice {
  return { label, result, minutes, ...extras };
}

export const signalScenes = {
  window: {
    place: pair("Dispatch booth", "调度室"),
    title: pair("Twenty-three people under the roof", "屋檐下有二十三个人"),
    text: pair(
      "At 22:38 the terminal goes quiet enough to hear rain running through the drainpipes. Your predecessor leaves a key, a mug and one line on a slip of paper: LAST SAILING 23:40. A torch starts blinking on the closed outer jetty. Inside the terminal, someone counts the people waiting, then starts over.",
      "22:38，候船厅静了下来，雨水在落水管里哗哗响。上一班值班员留了一把钥匙、一个杯子，还有张纸条：末班 23:40。已经关闭的外堤上，一束手电光断断续续地闪。大厅里，有人开始数候船的人，数到一半又从头来过。",
    ),
    choices: [
      choice(pair("Walk out to the torch", "走到外堤看手电"), pair("A deckhand waits beyond the shutter. She asks you to come back when you can hear each other.", "卷帘门外站着一位水手。她说等雨声小些再来，有话要当面讲。"), 6, { sets: "jetty" }),
      choice(pair("Open the waiting-room window", "打开问询窗"), pair("People stop guessing. A teacher offers to help count the group.", "大厅里的猜测声停了。一个老师主动站出来，帮你清点人群。"), 3, { trust: 2 }),
      choice(pair("Check the harbour frequency", "先听港区电台"), pair("The channel clears for a second. A voice says only ‘west’ before it drops.", "噪声里短暂透出一句话。你只听到一个「西」字。"), 2, { radio: 1 }),
    ],
  },
  static: {
    place: pair("Dispatch booth", "调度室"),
    title: pair("The second click", "第二声咔哒"),
    text: pair(
      "The harbour radio clicks once when someone keys a microphone. This one clicks twice. The wiring behind the cabinet is still warm. On the dock, a volunteer is looking for the shift supervisor, who left an hour ago.",
      "有人按下送话键时，港区电台会响一声。这一回响了两声。机柜后的线还温着。站在栈桥上的志愿者正在找值班主管，他已经走了一小时。",
    ),
    choices: [
      choice(pair("Switch to the backup set", "换备用电台"), pair("The spare comes up on batteries. You can keep the old set available for short calls.", "备用台用电池启动了。旧机还能留着，做短时通话。"), 8, { radio: 2, sets: "backup" }),
      choice(pair("Ask the volunteer to walk the queue", "请志愿者沿队伍问一遍"), pair("She returns with the name of a passenger who knows the west shore.", "她问到一个名字。那位乘客熟悉西岸。"), 4, { trust: 2 }),
      choice(pair("Leave the set open and take notes", "保持频道开放，先记下听见的"), pair("The clicks are too evenly spaced to be random. You have the first three intervals on paper.", "三次咔哒的间隔几乎一样。你在纸上记下了时间。"), 2),
    ],
  },
  deckhand: {
    place: pair("Outer jetty", "外堤"),
    title: pair("The person with the torch", "拿手电的人"),
    text: pair(
      "The deckhand is called Ines. The blinking was her way of saying the east boarding bridge had jammed. She has already walked the shallow ramp on the other side of the terminal. Its gate is locked.",
      "水手叫伊内丝。她打灯是想告诉你，东边的登船桥卡死了。她已经去另一侧沿缓坡走了一遍，坡道尽头的门锁着。",
    ),
    choices: [
      choice(pair("Give Ines the west-gate key", "把西门钥匙交给伊内丝"), pair("Ines chalks her name beside the west gate on the board. The crew now has a second boarding point.", "伊内丝在班次板的西门旁签了名。船员现在有了第二处登船点。"), 4, { trust: 1, sets: "crew" }),
      choice(pair("Walk the ramp together", "和她一起走一趟缓坡"), pair("The ramp is clear. From the far end you can see a covered platform above the tide line.", "坡道通畅。从尽头能看见水位线以上一处带顶的平台。"), 9, { sets: "shelter" }),
      choice(pair("Ask Ines to check the lights", "请她去核对两侧的灯"), pair("She gives the radio a short call from the west landing. The signal is clear there.", "她从西侧登船点打了个短呼。那里收得很清楚。"), 3, { radio: 1 }),
    ],
  },
  hall: {
    place: pair("Waiting room", "候船厅"),
    title: pair("Three coats on a bench", "长椅上的三件外套"),
    text: pair(
      "A teacher has put three coats on a bench to save seats. One belongs to someone she met only ten minutes ago. The café clerk turns the sign to CLOSED and sets the remaining cups of tea on the counter for anyone to take.",
      "老师在长椅上放了三件外套占座。其中一件的主人，她十分钟前才认识。咖啡柜台的店员把牌子翻到「打烊」，又把剩下的几杯茶摆出来，谁都可以拿。",
    ),
    choices: [
      choice(pair("Build the boarding list together", "请大家一起核对登船名单"), pair("The group sorts out who is travelling together and who needs the ramp. You keep a copy.", "大家说清了谁结伴、谁需要走缓坡。你留下一份名单。"), 5, { trust: 1, sets: "names" }),
      choice(pair("Ask the café clerk for the shelter key", "向店员借候船棚的钥匙"), pair("He points to a covered platform with benches and puts its key on the counter.", "他指向一处有长椅、有顶的站台，把钥匙放在柜台上。"), 4, { sets: "shelter" }),
      choice(pair("Give the room a firm update time", "约定下次播报的时间"), pair("People write down the time. Fewer of them crowd the dispatch window.", "有人把时间写了下来。堵在问询窗前的人少了。"), 2, { trust: 1 }),
    ],
  },
  caller: {
    place: pair("Harbour frequency", "港区频道"),
    title: pair("One unclaimed voice", "没有登记的呼叫"),
    text: pair(
      "‘West landing, this is the lamp room.’ The caller makes no second attempt. The lamp room closed when the old pier was rebuilt. You remember its number because it still appears on a label under the radio.",
      "「西侧登船点，这里是灯房。」对方只叫了一遍。旧码头改建后，灯房就关了。你还记得它的号码，因为电台底下的标签一直没撕。",
    ),
    choices: [
      choice(pair("Call the lamp room directly", "照标签号码回拨灯房"), pair("A retired watchkeeper answers from the west stair. He can see the water gauge from where he stands.", "接听的是一位退休值守员。他站在西侧台阶上，那里看得见水尺。"), 5, { sets: "caller" }),
      choice(pair("Ask the skipper to repeat the call", "请船长帮忙转呼"), pair("The skipper has a stronger transmitter. She also confirms that her west landing chart is current.", "船长的发射功率更大。她同时确认，手里的西侧靠泊图还是最新版。"), 4, { radio: 1 }),
      choice(pair("Take the call to the waiting room", "把这条消息告诉候船的人"), pair("A passenger who works on the shore gives you the ferry office's paper chart.", "一位在岸边上班的乘客，把渡轮办公室的纸质图交给你。"), 3, { trust: 1 }),
    ],
  },
  names: {
    place: pair("Dispatch counter", "调度台"),
    title: pair("A name written twice", "写了两遍的名字"),
    text: pair(
      "Your count and the crew sheet differ by one. On the sheet, the same surname is written in two different hands. The deckhand on the other end of the telephone asks for the number again, and leaves the line open.",
      "你数出来的人数，比船员名册少一个。纸上有个姓写了两遍，笔迹却不一样。电话那头的水手请你再报一遍人数，随后一直没挂。",
    ),
    choices: [
      choice(pair("Read the checked list back to crew", "把核对过的名单念给船员"), pair("Two people share a surname. Both answer. The deckhand reads the corrected count back to you.", "两个同姓的人都答应了。水手改好人数，读回来让你核对。"), 2, { requires: "names", trust: 1 }),
      choice(pair("Rebuild the list at the doors", "去登船口重新核对名单"), pair("The new list includes two people with the same name. The crew now has both parties accounted for.", "新名单上有两个人同名。船员终于知道两人都在。"), 9, { sets: "names", trust: 1 }),
      choice(pair("Send the current count, marked provisional", "先报当前人数，注明待核"), pair("The crew makes tentative plans and keeps an extra seat clear.", "船员先按这个人数准备，另留一个空位。"), 2, { trust: -1 }),
    ],
  },
  lamp: {
    place: pair("West stair telephone", "西侧台阶电话"),
    title: pair("Someone who can see the gauge", "看得见水尺的人"),
    text: pair(
      "The old watchkeeper reads the water level twice. Then he asks the skipper to say the number back. In the gap between their voices, a bicycle rolls over the cobbles outside the booth.",
      "老值守员报了两遍水位，又请船长读回来确认。两人的话音之间，你听见调度室外有辆自行车轧过石板路。",
    ),
    choices: [
      choice(pair("Keep the watchkeeper on the line", "请值守员继续守着电话"), pair("He agrees to call any change in the gauge. The western landing now has a named observer.", "他答应随时报告水尺变化。西侧靠泊点有了明确的观察员。"), 4, { sets: "shore", trust: 1 }),
      choice(pair("Record both readings in the shift log", "把两次读数都写进交班簿"), pair("The next shift will have two timestamps and a person to call.", "下一班有两笔带时间的读数，也知道可以打给谁。"), 3, { sets: "ledger" }),
      choice(pair("Move the gauge call to the spare set", "把水尺通话切到备用台"), pair("The watchkeeper and the skipper read each other clearly on the spare.", "值守员和船长在备用台上都听得清。"), 2, { requires: "backup", radio: 1 }),
    ],
  },
  chart: {
    place: pair("Chart table", "海图桌"),
    title: pair("The mark on the chart", "图上那条短横"),
    text: pair(
      "On the west-landing chart there is a pencil mark inside a printed triangle. The chart gives the depth at low water. The mark adds a local detail nobody has signed: a submerged ledge just before the ramp.",
      "西侧靠泊图的三角形里，多了一道铅笔印。印好的海图标了低潮水深；手写的那笔又加了一条没署名的细节：缓坡前头，水下有一道石坎。",
    ),
    choices: [
      choice(pair("Send a runner to read the gauge", "请人去现场看一眼水尺"), pair("The runner calls from the west stair and stays there to read changes.", "跑腿的人从西侧台阶打来电话，随后留下来盯水尺。"), 9, { sets: "shore" }),
      choice(pair("Log the mark with its uncertainty", "把铅笔印和疑点写进交班簿"), pair("You add the chart revision and a note that the mark still needs checking.", "你记下图的版次，并标明那道铅笔印有待核实。"), 3, { sets: "ledger" }),
      choice(pair("Ask the skipper for a cross-check", "请船长用自己的图复核"), pair("She finds the same hazard on her own chart, then checks her radio from the helm.", "她在自己的图上也找到这处障碍，随后从驾驶台做了一次通联测试。"), 4, { radio: 1 }),
    ],
  },
  gate: {
    place: pair("West gate", "西门"),
    title: pair("The gate will open once", "西门只开一遍"),
    text: pair(
      "The terminal superintendent calls from home. The spare gate motor has enough charge for one cycle. Once the group walks through, any correction means sending somebody the long way round with a key.",
      "码头主管从家里打来电话。闸门备用电机只够开合一次。人群一旦过去，还要改动，就得派人拿钥匙从外面绕一大圈。",
    ),
    choices: [
      choice(pair("Open the gate with the verified list", "照核过的名单打开西门"), pair("Names travel down the queue. The deckhand takes the list at the threshold.", "队伍一路传着名字。水手在门口接过名单。"), 3, { requires: "names", trust: 1, sets: "crew" }),
      choice(pair("Set up the crew at the gate first", "先把船员调到西门"), pair("The crew walk the route and report in from each end before they move the group.", "船员先走了一遍路线，两头分别回报，才开始引导候船的人。"), 6, { sets: "crew", trust: 1 }),
      choice(pair("Hold the group under the roof", "让大家暂时留在屋檐下"), pair("You leave the gate closed, mark the shelter on the board and tell people where to regroup.", "你先关着西门，在班次板上标出候船棚，告诉大家去哪里集合。"), 3, { sets: "shelter" }),
    ],
  },
  carrier: {
    place: pair("Radio cabinet", "电台机柜"),
    title: pair("A clean carrier", "频道里的底噪停了"),
    text: pair(
      "For the first time tonight you can hear the skipper breathe before she speaks. Behind her, the ferry's engine has settled into a steady idle. She asks who will handle the next call if the room empties.",
      "今晚第一次，船长开口前，你能先听见她吸气。背景里，渡轮的引擎已经稳在怠速。她问，如果值班室的人都出去了，下一声呼叫还有谁接？",
    ),
    choices: [
      choice(pair("Arrange a named relay on the shore", "安排岸侧接线员，点名确认"), pair("The runner and the skipper test their call. You enter both names on the shift board.", "跑腿的人和船长试呼了一遍。你把两人的名字写进班次板。"), 4, { sets: "shore", radio: 1 }),
      choice(pair("Write down the changeover", "把切换方式记进交班簿"), pair("The log now shows which set carried each call and where the spare is kept.", "交班簿现在记清了每通呼叫走哪台机器，备用机放在哪里。"), 3, { sets: "ledger" }),
      choice(pair("Put the departure update on the public channel", "在公共频道发布末班动态"), pair("People across the terminal hear the same message and repeat it to each other.", "码头各处都听见了同一条消息。没听清的人可以就近再问一遍。"), 3, { sets: "broadcast", trust: 1 }),
    ],
  },
  cable: {
    place: pair("Radio cabinet", "电台机柜"),
    title: pair("A loose connection", "松掉的接头"),
    text: pair(
      "The carrier drops again. It returns whenever you press the cabinet door shut with your elbow. Beside you, the café clerk has started winding the wall clock, as if it might be the only machine still worth trusting.",
      "载波又断了。每次用胳膊肘把柜门顶紧，声音就回来。咖啡店员在旁边给挂钟上发条，仿佛这是此刻唯一还值得信任的机器。",
    ),
    choices: [
      choice(pair("Reseat the radio connector and retest", "插紧接头，再做一次通联测试"), pair("The skipper hears you without asking for a repeat. The repair takes longer than it looked.", "这一次船长没请你重复。换好接头，比看起来多花了几分钟。"), 7, { radio: 2 }),
      choice(pair("Move updates to the shelter board", "改在候船棚的白板上报消息"), pair("The café clerk takes over the board. More people hear the departure update.", "店员接过白板。更多人知道末班的最新安排。"), 3, { sets: "shelter", trust: 1 }),
      choice(pair("Log the fault for the morning crew", "把故障留给早班查验"), pair("You note when the fault appears and which calls were affected.", "你写下故障出现的条件，以及哪些通话受了影响。"), 2, { sets: "ledger" }),
    ],
  },
  board: {
    place: pair("Departure board", "班次板"),
    title: pair("One line left on the board", "班次板上只剩一行"),
    text: pair(
      "The display takes another minute to update after every change. A child has learnt that it goes blank first and watches for the new line to come back. Behind the glass, the skipper holds out a hand for your latest briefing.",
      "班次板每改一次，要再等一分钟才亮。一个孩子已经摸清它会先黑屏，仰着头等新的一行出来。玻璃后，船长伸手来接你刚整理的简报。",
    ),
    choices: [
      choice(pair("Brief the skipper on the west landing", "给船长报西侧靠泊点的情况"), pair("The skipper reads the last tide call back and asks her crew to repeat their positions.", "船长复述最新的水位口报，又请船员逐一确认自己的位置。"), 3, { requires: "shore", radio: 1, sets: "crew" }),
      choice(pair("Give the waiting room a plain update", "去大厅说清眼下的进展"), pair("People hear where the ferry is and when to expect another update. You see the words repeated down the queue.", "你说清船在哪里、几时再来更新。队伍里有人接着往下传。"), 3, { trust: 2, sets: "broadcast" }),
      choice(pair("Add the last call to the shift log", "把最后一通呼叫记进交班簿"), pair("The call, the time and the person who acknowledged it are now on one line.", "通话内容、时间和确认人，现在都写在同一行。"), 2, { sets: "ledger" }),
    ],
  },
  clock: {
    place: pair("Waiting room clock", "候船厅挂钟"),
    title: pair("A minute you can borrow", "还能借几分钟"),
    text: pair(
      "The hands on the wall clock and the skipper's watch disagree by two minutes. At the edge of the dry floor, people have started picking up their bags whenever anybody wearing a radio walks past. The café clerk asks where to send the next person who comes in from the rain.",
      "墙上的挂钟和船长的表差两分钟。候船厅里，带电台的人一经过，站在干地上的人就提起行李。店员问，再有人淋着雨走进来，该往哪儿领？",
    ),
    choices: [
      choice(pair("Check the clock against the harbour office", "向港务室核对时间"), pair("You and the skipper settle on one clock and confirm the time of your last call.", "你和船长对准同一只钟，也确认了最后通话的时刻。"), 3, { radio: 1 }),
      choice(pair("Put the waiting plan beside the entrance", "把候船安排贴到入口"), pair("The clerk moves a bench under the notice, where people arriving can see both.", "店员把长椅搬到告示下，新来的人一眼就能看见。"), 4, { trust: 1, sets: "shelter" }),
      choice(pair("Ask crew for one last walk of the route", "请船员最后再走一遍登船路线"), pair("They check the gate latch, ramp and turning space and say who will stand at each point.", "船员核了门锁、缓坡和转弯处，也说清了到时各自站哪儿。"), 9, { sets: "crew" }),
    ],
  },
  handoff: {
    place: pair("Dispatch booth", "调度室"),
    title: pair("The clean page", "翻开空白的一页"),
    text: pair(
      "The morning supervisor has left a clean page under the clip. You can end the night with a line for the next person, or spend the remaining minutes on something that still matters to the people in the hall.",
      "早班主管在夹子下留了一张空白纸。你可以给下个接班人留一行，也可以把剩下的几分钟，用在候船厅里眼下还办得成的事上。",
    ),
    choices: [
      choice(pair("Send the manifest to the skipper", "把登船名单发给船长"), pair("The skipper checks the count and clips the list beside the wheel.", "船长核完人数，把名册夹在舵轮旁。"), 2, { requires: "names", trust: 1, sets: "crew" }),
      choice(pair("Leave a signed record of the shift", "写好记录，签字留档"), pair("You leave a signed page with the open items and the numbers to call. There is somewhere for the morning shift to start.", "你签好一页，把待确认的事项和联系电话都写上。早班有了接手的起点。"), 4, { sets: "ledger" }),
      choice(pair("Open the covered platform", "给候船的人打开有顶站台"), pair("The clerk directs the remaining passengers to the benches and brings the kettle out.", "店员招呼还在等的人到长椅上坐，把水壶也提了出来。"), 4, { trust: 1, sets: "shelter" }),
    ],
  },
  bell: {
    place: pair("Ferry landing", "渡轮登船点"),
    title: pair("One ring of the bell", "最后一声铃"),
    text: pair(
      "The skipper is still on the line. The shore team is waiting for one instruction they can repeat word for word. At the end of the jetty, a raincoat lifts a hand toward the cab and holds it there.",
      "船长还在通话线上。岸上那组人也在等一句可以原样转达的指令。栈桥尽头，一个穿雨衣的人向驾驶舱举起手，一直没有放下。",
    ),
    choices: [
      choice(pair("Call for the full passenger crossing", "申请载客过海"), pair("You ask for a west-landing passenger departure. The skipper checks the clock, manifest, shore call and radio before answering.", "你提出从西侧登船、载客过海。船长核对时间、名册、岸侧确认和通信，再给答复。"), 0),
      choice(pair("Call for the crew-only crossing", "申请只载船员过海"), pair("You ask whether the crew can take the ferry across and leave a clear plan for the passengers ashore. The skipper checks the clock, shore call and radio.", "你问能否请船员把渡轮开到对岸，同时给岸上旅客留好安排。船长核对时间、岸侧确认和通信。"), 0),
      choice(pair("Close the crossing and take care of the shore", "取消过海，先安顿岸上旅客"), pair("You call a hold and switch the terminal to the overnight plan.", "你通知渡轮暂缓，码头立即转入夜间候船安排。"), 0),
    ],
  },
} satisfies Record<string, SignalScene>;

export type SignalSceneKey = keyof typeof signalScenes;

export const signalEndings = {
  crossing: {
    title: pair("The lights cross together", "两岸之间，灯亮成一线"),
    text: pair(
      "The skipper reads back the berth and the count. The gate operator writes the departure time between two faint lines on the roster. Ines stands just inside the ferry door and helps the last passenger turn their chair on the ramp. By the time the boat clears the jetty, there is room to hear the rain again. Across the water, a lamp flashes once. Someone was there to receive them.",
      "船长复述了泊位和人数。守门人在两道浅浅的格线之间写下离泊时间。伊内丝站在船门里，帮最后一位旅客在坡道上把轮椅转过来。渡轮驶出栈桥时，周围又安静到能听见雨。对岸亮了一下灯。那里有人接他们。",
    ),
  },
  relay: {
    title: pair("A light on the far bank", "对岸留下一盏灯"),
    text: pair(
      "The ferry crosses with crew aboard. The deckhand leaves the cabin light on after tying up, so everyone on this side can still see where the boat went. On the board at your end, the overnight wait has a location and a person to ask. When the first morning call arrives, it comes from across the water.",
      "渡轮只载船员驶到对岸。系好缆后，水手把舱灯留着，让这边的人还能看见船到了哪儿。你这边的班次板上，写清了夜里去哪里等、找谁问。清晨第一通呼叫，从水对面传过来。",
    ),
  },
  shelter: {
    title: pair("The long bench", "长椅上的一夜"),
    text: pair(
      "Under the covered platform the clerk pours the last of the tea and opens a second box of paper cups. People move their bags to make room. A passenger writes the time of the first morning update on the back of a ticket, then copies it onto three more. The boat stays tied up through the night.",
      "候船棚里，店员倒完最后一壶茶，又拆开一盒纸杯。大家把包挪到脚边，腾出几个座位。一个乘客在票根上写了清早第一次播报的时间，又抄了三张。渡轮整夜系在原处。",
    ),
  },
  record: {
    title: pair("The morning shift", "早班翻到这一页"),
    text: pair(
      "The crossing closes. At six the morning supervisor reads your page twice, traces the calls with a finger, and circles a number before picking up the phone. One of the last passengers is still waiting by the glass. When she asks what happens next, the supervisor can finally tell her who is checking.",
      "当晚的渡轮停航了。六点，早班主管把你留下的那页读了两遍，手指顺着呼叫记录往下走，圈出一个号码，拿起电话。最后几位旅客中，还有一位站在玻璃旁。她问下一步怎样，主管终于能给她一个正在核实的人名。",
    ),
  },
  dark: {
    title: pair("The unanswered window", "亮着灯的问询窗"),
    text: pair(
      "The ferry remains at its berth. The notices on two doors still disagree, and you spend the last of the shift walking from one to the other, answering the same question. When the café clerk switches off the hall lights, your dispatch booth is the only bright square left in the terminal.",
      "渡轮留在泊位上。两扇门上的通知还是对不上，你在最后一段班里来回走，回答同一个问题。店员关掉大厅的灯时，调度室是整个码头最后一块亮着的方格。",
    ),
  },
} satisfies Record<string, { title: SignalCopy; text: SignalCopy }>;
export type SignalEnding = keyof typeof signalEndings;
