export const replayScenarios = [
  {
    "id": "pilot",
    "path": "/work/upclose#upclose-pilot-lab",
    "zh": {
      "domain": "工作",
      "title": "下一轮试点，先改哪一步？",
      "brief": "你在设计一轮职业探索试点。上一轮 30 人预约，16 人到场，12 人完成任务。下一轮只有时间改一处，你会把精力放在哪里？",
      "options": [
        "让预约后改期更容易",
        "把体验任务缩小一半"
      ],
      "signal": "补看记录后发现，14 位未到场者中，有 10 位尝试改期，但系统没有开放备选时段。任务未完成的 4 人里，有 3 人已经交了初稿。",
      "readouts": [
        "改期选项对上了已经观察到的障碍。下一轮可以同时记录改期请求、成功换时段的人数，以及预约后实际到场的人数。",
        "缩小任务仍可能帮助到场者完成，但这次新信号首先指向预约与到场之间。保留原任务，可以让下一轮更容易看清改期本身的作用。"
      ],
      "check": "把预约人数作为到场率的分母。只提高改期成功率，仍不能说明更多人到场。",
      "link": "去 UpClose 试点判读台比较分母"
    },
    "en": {
      "domain": "Work",
      "title": "What would you change in the next pilot?",
      "brief": "In a career exploration pilot, 30 people booked, 16 attended and 12 finished the task. You have time to change one part before the next round. Where would you start?",
      "options": [
        "Make it easier to reschedule",
        "Cut the practice task in half"
      ],
      "signal": "The booking log shows that 10 of the 14 absentees tried to reschedule, but no alternative slots were offered. Three of the four people who did not finish the task had already submitted drafts.",
      "readouts": [
        "Easier rescheduling addresses an observed obstacle. Count requests, successful reschedules and actual attendance among bookings in the next round.",
        "A smaller task might still help people finish, but the new signal points to booking and attendance. Keeping the task fixed makes it easier to see what rescheduling changes."
      ],
      "check": "Use bookings as the attendance denominator. More successful reschedules alone do not establish better attendance.",
      "link": "Compare denominators in the UpClose pilot desk"
    }
  },
  {
    "id": "pit",
    "path": "/formula-1/the-cost-of-a-stop",
    "zh": {
      "domain": "F1",
      "title": "进站窗口打开了，但出口呢？",
      "brief": "练习情境里，进站换胎预计能在余下的圈数收回 3 秒。可以现在进站，也可以多跑一圈再看。",
      "options": [
        "现在进站，兑现预计收益",
        "留在赛道，多看一圈"
      ],
      "signal": "新估计显示，进站后会在一列车后面出站，预计要额外损失约 4 秒。若多跑一圈，前方车流有可能拉开，但车队还没确认。",
      "readouts": [
        "按当前估计，3 秒优势扣掉 4 秒车流损失，变成约 1 秒劣势。现在进站仍可能有其他理由，例如轮胎状态，但需要另外确认。",
        "等一圈可以争取更干净的出站位置，也会损失一圈使用新胎的机会。下一圈应重算车流间距和剩余收益，给等待设一个截止点。"
      ],
      "check": "用同一个完赛时间基准比较两条策略。车流损失是估计值，可以把它调到 2、3、4 秒，再看看结论从哪里开始翻转。",
      "link": "打开《进站的代价》"
    },
    "en": {
      "domain": "Formula 1",
      "title": "The pit window is open. What about the exit?",
      "brief": "In this practice scenario, stopping for fresh tyres is projected to recover three seconds over the remaining laps. You can stop now or stay out for one more lap.",
      "options": [
        "Pit now for the projected gain",
        "Stay out and reassess next lap"
      ],
      "signal": "A new estimate puts the car behind a queue on pit exit, adding around four seconds of traffic loss. Another lap might open a gap, but the team has yet to confirm it.",
      "readouts": [
        "On these estimates, a three-second advantage minus four seconds of traffic becomes roughly a one-second deficit. An urgent tyre concern could still justify stopping, if confirmed separately.",
        "Waiting might offer a clearer exit. It also costs a lap on fresh tyres. Recheck the gap and remaining gain next lap, and set a limit on how long you will wait."
      ],
      "check": "Compare both strategies against the same finish-time baseline. Try two, three and four seconds of traffic loss to see where the decision flips.",
      "link": "Open The Cost of a Stop"
    }
  },
  {
    "id": "raid",
    "path": "/gaming/raid-desk",
    "zh": {
      "domain": "游戏",
      "title": "这次复盘，先改站位还是口令？",
      "brief": "假设队伍连续两次在同一个机制点失败。有人说站位分配太复杂，也有人说提醒太晚。下一把只能先改一件事。",
      "options": [
        "重新分配站位",
        "把同一句提醒提前"
      ],
      "signal": "对照两次录像后发现，玩家最后走向的都是正确位置。两次都是提醒响起前，一位玩家已经开始向另一侧移动。",
      "readouts": [
        "改站位可能缩短移动距离，但也会让全队重新熟悉分配。先确认距离真是限制，再用同一个机制点测试新站位。",
        "提前同一句提醒，可以在保留站位的情况下验证时机。下一把记录提示响起时是否还有人已经开始移动。"
      ],
      "check": "把「提醒早了没有」和「这次过了没有」分开记。一把成功可以让你继续试，未必足以锁定原因。",
      "link": "去副本复盘台写下一把的提示"
    },
    "en": {
      "domain": "Gaming",
      "title": "Change the positions or the callout?",
      "brief": "Imagine a group failing the same mechanic twice. Some players think assignments are too complicated. Others think the call comes too late. Change one thing on the next pull.",
      "options": [
        "Reassign positions",
        "Give the same call earlier"
      ],
      "signal": "The replays show players ultimately moving to their assigned spots. In both attempts, one player had already started towards the other side before the call came.",
      "readouts": [
        "New positions might shorten movement, but the whole group would have to learn new assignments. Check whether distance is the constraint before testing a new layout.",
        "Calling earlier tests timing while keeping assignments fixed. On the next pull, note whether anyone has started moving when the call comes."
      ],
      "check": "Record the timing of the call separately from clearing the mechanic. A successful pull is a reason to test again, rather than proof of the cause.",
      "link": "Write a next-pull cue in the Raid Desk"
    }
  },
  {
    "id": "walk",
    "path": "/life/notes/the-walk-a-map-leaves-out",
    "zh": {
      "domain": "生活",
      "title": "同一条近路，还适合同行吗？",
      "brief": "设想两条去同一处的路线。A 走 18 分钟，中间没有座位。B 走 22 分钟，中途可以坐下休息。出门前你先选一条。",
      "options": [
        "走 18 分钟的近路",
        "走有休息点的路线"
      ],
      "signal": "同行的人告诉你，连续走 15 分钟左右就需要坐一会儿。你查看地图后发现，B 的座位大约在第 11 分钟。",
      "readouts": [
        "近路仍节省 4 分钟，但它现在有一条要核实的硬约束。出发前找一处可以实际坐下的地方，否则这条路可能走不通。",
        "B 用 4 分钟换来中段可休息。出发前还可以查一下座位是否容易到达，以及休息之后剩下的路有多长。"
      ],
      "check": "把「整段用时」和「最长一段连续步行」分开看。哪一项先决定路线是否可行，取决于与你同行的人。",
      "link": "读新加坡札记《地图没画出来的那段路》"
    },
    "en": {
      "domain": "Life",
      "title": "Is the short route still right for company?",
      "brief": "Imagine two ways to the same place. Route A takes 18 minutes and has no seating. Route B takes 22 minutes, with a place to sit halfway. Choose one before setting out.",
      "options": [
        "Take the 18-minute route",
        "Take the route with seating"
      ],
      "signal": "Your companion tells you they need a seat after about 15 minutes of continuous walking. The seat on Route B is about 11 minutes in.",
      "readouts": [
        "The short route still saves four minutes, but it now has a hard constraint to check. Look for a usable place to sit before relying on it.",
        "Route B trades four minutes for a break halfway. Check that the seat is accessible and how long the remaining stretch takes."
      ],
      "check": "Keep total travel time separate from the longest continuous stretch. Which one determines feasibility depends on who is walking with you.",
      "link": "Read The Walk a Map Leaves Out"
    }
  }
] as const;
