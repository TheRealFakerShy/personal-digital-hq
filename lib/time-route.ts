export const routeThemes = [
  {
    "id": "limits",
    "zh": [
      "比较取舍",
      "先把条件写清楚，再看什么值得多付一点代价。"
    ],
    "en": [
      "Compare trade-offs",
      "Make the constraints explicit, then ask what is worth an extra cost."
    ],
    "stops": [
      [
        "/work/urban-systems#greenway-frontier",
        5,
        "工作 · 绿道",
        "先把预算设为 65，再把最低满意度调到 5。只放宽一道门槛，看看哪项先让方案重新可行。",
        "Work · Greenway",
        "Set the budget to 65 and minimum satisfaction to 5. Relax one limit and find which change restores a candidate."
      ],
      [
        "/formula-1/the-cost-of-a-stop",
        7,
        "F1 · 进站的代价",
        "只改一次进站损失，记下领先策略是否改变。把翻转点和你对损失的估计放在一起看。",
        "F1 · The cost of a stop",
        "Change pit loss alone and note whether the leading strategy changes. Compare the crossover with the loss you think is plausible."
      ],
      [
        "/gaming/gear-lab",
        8,
        "游戏 · PRISM",
        "固定职业和同步条件，比较两件同部位装备。记下你愿意牺牲哪项属性，换取哪项收益。",
        "Gaming · PRISM",
        "Hold job and sync fixed and compare two items for one slot. Record which stat you would trade for which gain."
      ],
      [
        "/life/notes/the-walk-a-map-leaves-out",
        4,
        "生活 · 步行札记",
        "对照想象中的两条路，分别替赶时间和需要休息的人选一次。把决定两次选择的条件圈出来。",
        "Life · The walk a map leaves out",
        "Choose between the imagined routes for someone in a hurry and someone who needs a rest. Name the constraint behind each choice."
      ]
    ]
  },
  {
    "id": "evidence",
    "zh": [
      "查证一个判断",
      "把看到的、猜测的、还得查的分开记。"
    ],
    "en": [
      "Check an inference",
      "Separate what you observed, what you suspect, and what would confirm it."
    ],
    "stops": [
      [
        "/work/upclose#upclose-pilot-lab",
        6,
        "工作 · UpClose",
        "切到回访断点的算例，分别写下已确认行动的人和没有回复的人。再换分母读一遍同一个数字。",
        "Work · UpClose",
        "Open the follow-up example. Separate confirmed actions from missing replies, then change the denominator and reread the same count."
      ],
      [
        "/formula-1/telemetry",
        7,
        "F1 · 遥测",
        "找一段两圈速度不一样的地方。先描述曲线，再写一种可能解释和一项还需要的证据。",
        "F1 · Telemetry",
        "Find a stretch where two laps differ in speed. Describe the trace before writing one explanation and one piece of evidence you would still need."
      ],
      [
        "/gaming/raid-desk",
        5,
        "游戏 · 副本复盘",
        "把「提醒太晚」改写成可以在录像里看见的事件。标记提醒响起和玩家开始移动的先后。",
        "Gaming · Raid Desk",
        "Rewrite ‘the call was late’ as an event you could see in a replay. Mark when the call came and when movement began."
      ],
      [
        "/life/notes/singapore-on-foot",
        4,
        "生活 · 一天的步行",
        "读到步数时停一下，分开记数字和当天的安排。想想哪些日常细节不可能从总步数反推出来。",
        "Life · A day on foot",
        "Pause at the step counts and separate the numbers from the day’s plans. Name one detail the total could never tell you."
      ]
    ]
  },
  {
    "id": "handoff",
    "zh": [
      "交给下一个人",
      "让别人看得懂你的决定，也知道什么时候该重算。"
    ],
    "en": [
      "Hand the work over",
      "Give the next person the decision and the condition that should make them revisit it."
    ],
    "stops": [
      [
        "/work/requirements-to-rules",
        7,
        "工作 · 从需求到规则",
        "挑一条规则，为它加一个刚好达标的例子和一个差一点的例子。把两者连同规则一起交接。",
        "Work · Requirements to rules",
        "Pick a rule and add one case that barely passes and one that falls just short. Hand over both alongside the rule."
      ],
      [
        "/formula-1/pit-wall",
        6,
        "F1 · 指挥墙",
        "写一句可执行的进站交接，交代目标圈、主要假设，以及哪一个变化触发重算。",
        "F1 · Pit Wall",
        "Write a usable pit-call handoff: target lap, main assumption, and the change that would trigger a recalculation."
      ],
      [
        "/gaming/raid-desk",
        5,
        "游戏 · 下一次开打",
        "给新加入的队友写一句口令，让人听完就知道看哪个信号、往哪里走、谁先动。",
        "Gaming · Next pull",
        "Write one cue for a new teammate. Name the signal, the destination and who moves first."
      ],
      [
        "/life/notes/interfaces-worth-using",
        4,
        "生活 · 网站使用",
        "想一个你会分享给朋友的比较页面。写下链接需要保留哪两个已选条件，朋友才看得懂你的比较。",
        "Life · Using a website",
        "Imagine sharing a comparison page. Identify two choices the link would need to preserve for a friend to understand it."
      ]
    ]
  }
] as const;

export const routeBudgets = [5, 12, 25] as const;

type Stop = (typeof routeThemes)[number]["stops"][number];

export function routeWithin(stops: readonly Stop[], budget: number) {
  let best: Stop[] = [];
  let bestMinutes = 0;
  for (let mask = 1; mask < 2 ** stops.length; mask++) {
    const candidate = stops.filter((_, i) => (mask & (1 << i)) !== 0);
    const minutes = candidate.reduce((total, stop) => total + stop[1], 0);
    if (minutes <= budget && (candidate.length > best.length ||
      (candidate.length === best.length && minutes > bestMinutes))) {
      best = candidate;
      bestMinutes = minutes;
    }
  }
  return { stops: best, minutes: bestMinutes };
}

export function routeSettings(query: string) {
  const params = new URLSearchParams(query);
  const theme = routeThemes.findIndex(item => item.id === params.get("trail"));
  const budget = routeBudgets.findIndex(item => String(item) === params.get("minutes"));
  return (theme < 0 ? 0 : theme) * routeBudgets.length + (budget < 0 ? 1 : budget);
}
