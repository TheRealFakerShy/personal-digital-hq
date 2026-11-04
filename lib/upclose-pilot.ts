export const pilotStages = [
  { zh: "收到邀请", en: "Invited" },
  { zh: "完成预约", en: "Booked" },
  { zh: "实际到场", en: "Attended" },
  { zh: "完成体验", en: "Completed" },
  { zh: "收到回访答复", en: "Replied to follow-up" },
  { zh: "确认已采取行动", en: "Confirmed an action" },
] as const;

export const pilotScenarios = [
  {
    id: "attendance",
    counts: [40, 30, 16, 14, 12, 8],
    label: { zh: "约了，但没来", en: "Bookings without attendance" },
    interpretation: {
      zh: "30 人预约，只有 16 人到场。先弄清这 14 人遇到了什么。改期困难、提醒不及时和临时失去兴趣，都可能留下同一个数字。",
      en: "Thirty people booked and sixteen attended. Find out what happened to the other fourteen. Scheduling friction, missed reminders and a change of interest could all produce the same count.",
    },
    experiment: {
      zh: "下一轮先试让改期更容易，保留原来的会谈内容。观察预约后到场的比例，同时记下改期次数，看看变化发生在哪里。",
      en: "Make rescheduling easier in the next round and keep the session content fixed. Check attendance among bookings and count reschedules to see where the change occurs.",
    },
  },
  {
    id: "completion",
    counts: [40, 34, 31, 15, 13, 8],
    label: { zh: "来了，但没做完", en: "Attendance without completion" },
    interpretation: {
      zh: "31 人到场，15 人做完。导师已经见到了参与者，下一步可以看任务卡在哪里：要求太宽、反馈来得太迟，还是参与者不知道做到什么程度就够？",
      en: "Thirty-one attended and fifteen finished. Look at where the task stalls. Was its scope too broad, did feedback come too late, or was the finish line unclear?",
    },
    experiment: {
      zh: "保留会谈安排，把任务缩成一份能在约定时间内交付的样例。记录交付率，并请参与者指出最难开始的一步。",
      en: "Keep the meeting schedule and narrow the task to one deliverable that fits the agreed time. Track submissions and ask which step was hardest to start.",
    },
  },
  {
    id: "follow-up",
    counts: [40, 34, 31, 27, 12, 8],
    label: { zh: "做完了，但回访断了", en: "Completion without follow-up" },
    interpretation: {
      zh: "27 人做完，只有 12 人回复回访。其中 8 人确认采取了行动。其余 15 人没有回复，行动状态仍未知。把他们都算成没行动，会把回访问题误当成体验问题。",
      en: "Twenty-seven finished and only twelve replied. Eight of those twelve confirmed an action. The other fifteen did not reply, so their action status is unknown. Counting them all as inactive would confuse a follow-up problem with an experience problem.",
    },
    experiment: {
      zh: "先在结束时约好回访日期，只问是否完成了自己选的下一步。把回复率和回复者中的行动率分开看，暂不向合作方提供个人反思。",
      en: "Agree on the follow-up date at the end of the session. Ask only whether the participant took the step they chose. Report reply rates separately from action among respondents, and keep individual reflections private.",
    },
  },
] as const;

export function pilotRates(counts: readonly number[], basis: "cohort" | "step") {
  return counts.map((count, i) => {
    const denominator = counts[basis === "cohort" ? 0 : Math.max(0, i - 1)];
    return { count, denominator, percent: denominator ? count * 100 / denominator : null };
  });
}
