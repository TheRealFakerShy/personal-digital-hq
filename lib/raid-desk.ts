import type { Locale } from "@/lib/site";
export type RaidQuestion = { id: string; en: string; zh: string; options: { id: string; en: string; zh: string }[] };
type RaidEntry = { id: string; code: string; en: [string, string, string]; zh: [string, string, string]; video: string; doc: string; videoScope: Record<Locale, string>; questions: RaidQuestion[] };
const option = (id: string, zh: string, en: string) => ({ id, zh, en });
export const raidEncounters: RaidEntry[] = [
  { id: "m9s", code: "M9S", en: ["Heavyweight 1", "Return to a familiar fight", "Use a run you know to revisit movement, buff timing and the point where your next action became uncertain."], zh: ["重量级 1", "从熟悉的一层重新找手感", "把跑位、团辅时机和临场判断放回一把实际战斗里，看看下一轮最值得改哪一点。"], video: "BV1T1ZUBFEQX", doc: "https://docs.qq.com/doc/DS21mcXZ2Q0x3b0J6", videoScope: { en: "MMW · full encounter guide", zh: "MMW 攻略组 · 全流程详解" }, questions: [{ id: "cage", en: "Cage mechanic agreement", zh: "笼中地狱按哪一套处理？", options: [option("group", "分组法", "Grouping method"), option("idle-stack", "闲人分摊", "Unmarked-player stack"), option("idle-spread", "闲人分散", "Unmarked-player spread"), option("other", "其他，写入备注", "Other; describe in the note")] }] },
  { id: "m10s", code: "M10S", en: ["Heavyweight 2", "Pin down the handoff between phases", "Before another pull, agree on the phase-specific handling and LB plan. After the pull, note the first event that broke your intended sequence."], zh: ["重量级 2", "把阶段之间的衔接接稳", "先对齐阶段处理和 LB 安排，再记下这一把从哪里开始偏离预想。比起笼统地说“再练一把”，把下一轮要确认的动作写具体。"], video: "BV1rUwvzsEr3", doc: "https://docs.qq.com/doc/DS0dtUm96a1RtdUdV", videoScope: { en: "MMW · full encounter guide", zh: "MMW 攻略组 · 全流程详解" }, questions: [{ id: "p2", en: "Phase 2 handling", zh: "P2 是否采用近战优化？", options: [option("melee", "近战优化", "Melee-uptime variant"), option("other", "队内另有约定", "Another party agreement")] }, { id: "p3", en: "Phase 3 handling", zh: "P3 是否采用近牢？", options: [option("near", "近牢", "Near-jail variant"), option("other", "队内另有约定", "Another party agreement")] }, { id: "lb", en: "Phase 4 LB plan", zh: "P4 的 LB 安排？", options: [option("tank", "坦克 LB", "Tank LB"), option("other", "按队内安排，写入备注", "Party-specific; describe in the note")] }] },
  { id: "m11s", code: "M11S", en: ["Heavyweight 3", "Ask about the variant before the pull", "The published CN party-finder walkthrough flags three differences. Confirm each rather than assuming a short strategy label means the same plan to everyone."], zh: ["重量级 3", "进本前，把分歧问明白", "国服野队讲解专门提到了三处可能不同的处理。与其只说一句“野队一套”，不如把这三项逐一确认。"], video: "BV11j9NBsEDG", doc: "https://docs.qq.com/doc/DS2pXVk5PZnR3ZEJx", videoScope: { en: "MMW · full encounter guide", zh: "MMW 攻略组 · 全流程详解" }, questions: [{ id: "idle", en: "Unmarked-player movement", zh: "闲人是否斜飞？", options: [option("diagonal", "斜飞", "Diagonal"), option("other", "另有约定", "Another agreement")] }, { id: "fire", en: "Four-direction fire pattern", zh: "四向回旋火用十字还是 X 字？", options: [option("cross", "十字", "Cross"), option("x", "X 字", "X pattern")] }, { id: "towers", en: "Final three-tower sharing", zh: "狂暴前三塔怎样分摊？", options: [option("112", "112", "112"), option("118", "118", "118"), option("other", "其他，写入备注", "Other; describe in the note")] }] },
  { id: "m12sp1", code: "M12S / P1", en: ["Heavyweight 4 · door boss", "Keep the first half’s agreement separate", "The CN walkthrough distinguishes its party-finder plan from the MMW document. Compare the actual variants before reusing a remembered route."], zh: ["重量级 4 · 门神", "门神的约定，单独列清楚", "国服野队讲解提醒过，这套处理与 MMW 文档有区别。确认自己进的是哪一套，再把熟悉的路线带进去。"], video: "BV18C6DB4EGx", doc: "https://docs.qq.com/doc/DUHZiZU54ZGx5eGZV", videoScope: { en: "MMW · first-half short guide", zh: "MMW 攻略组 · 前半简易攻略" }, questions: [{ id: "orbs", en: "Orb assignment", zh: "球的分配？", options: [option("fixed", "固定球", "Fixed orbs"), option("other", "队内另有约定", "Another party agreement")] }, { id: "first", en: "First major sequence", zh: "一运采用哪一套？", options: [option("traditional-uptime", "传统 Uptime", "Traditional uptime"), option("other", "其他，写入备注", "Other; describe in the note")] }, { id: "fourth", en: "Fourth major sequence", zh: "四运是否采用 L 圈？", options: [option("l", "L 圈", "L-circle variant"), option("other", "队内另有约定", "Another party agreement")] }] },
  { id: "m12sp2", code: "M12S / P2", en: ["Heavyweight 4 · second half", "Name the exact sequence you are practising", "The linked video is specifically a fourth-sequence guide. Use it with the linked document and record the other agreements in your note."], zh: ["重量级 4 · 本体", "把正在练的那一段说具体", "这里的视频专讲本体四运，配合对应图文看。其他阶段的分组和约定也一起写进备注，复盘时更容易接得上。"], video: "BV14PkKBAEUx", doc: "https://docs.qq.com/doc/DS0VmaWdZSVpNb3hh", videoScope: { en: "MMW · fourth sequence only, Huijiu variant", zh: "MMW 攻略组 · 本体四运专题（灰九式）" }, questions: [{ id: "fourth", en: "Fourth-sequence agreement", zh: "四运采用哪一套？", options: [option("huijiu", "灰九式", "Huijiu variant"), option("other", "队内其他方案，写入备注", "Other party plan; describe in the note")] }] },
];
export const raidRoles = ["MT", "ST", "H1", "H2", "D1", "D2", "D3", "D4"] as const;
export const raidChecks = [
  { id: "guide", en: "Guide version and macro agreed", zh: "已对齐攻略版本与宏" },
  { id: "markers", en: "Markers, groups and role agreed", zh: "已确认标点、分组与分工" },
  { id: "mitigation", en: "Mitigation and LB responsibilities agreed", zh: "已确认减伤与 LB 安排" },
  { id: "target", en: "A specific next-pull question written down", zh: "已写下下一轮要确认的问题" },
];
export const raidSourceReviewDate = "2026-10-19";
export const raidVariantSources = [
  { id: "m9s", url: "https://www.bilibili.com/video/BV1tLiCBZE9V/" },
  { id: "m10s", url: "https://www.bilibili.com/video/BV1yhrcBLETy/" },
  { id: "m11s", url: "https://www.bilibili.com/video/BV1uPrmBnEMT/" },
  { id: "m12sp1", url: "https://www.bilibili.com/video/BV1EakGBMEwJ/" },
];
export type RaidPlan = { encounter: string; role: typeof raidRoles[number]; job: string; target: string; choices: Record<string, string>; checks: string[]; note: string };
export function newRaidPlan(encounter: string): RaidPlan { return { encounter, role: "D3", job: "", target: "", choices: {}, checks: [], note: "" }; }
export function validRaidPlan(value: unknown): value is RaidPlan {
  if (!value || typeof value !== "object") return false;
  const plan = value as RaidPlan, encounter = raidEncounters.find(item => item.id === plan.encounter);
  if (!encounter || !raidRoles.includes(plan.role) || typeof plan.job !== "string" || plan.job.length > 64 || typeof plan.target !== "string" || plan.target.length > 160 || typeof plan.note !== "string" || plan.note.length > 600 || !Array.isArray(plan.checks) || plan.checks.length > raidChecks.length || !plan.checks.every(id => raidChecks.some(check => check.id === id)) || new Set(plan.checks).size !== plan.checks.length || !plan.choices || typeof plan.choices !== "object" || Array.isArray(plan.choices)) return false;
  return Object.entries(plan.choices).every(([key, value]) => encounter.questions.some(q => q.id === key && q.options.some(option => option.id === value)));
}
export function raidPlanReport(plan: RaidPlan, locale: Locale) {
  if (!validRaidPlan(plan)) return null;
  const encounter = raidEncounters.find(item => item.id === plan.encounter)!;
  return { kind: "ljl-raid-preparation", version: 1, plan, guide: { videoAuthor: "MMW", documentAuthor: plan.encounter === "m12sp1" ? "NO CCHH / 盗火 / MDY joint guide" : "MMW", document: encounter.doc, video: `https://www.bilibili.com/video/${encounter.video}/`, scope: encounter.videoScope[locale], reviewed: raidSourceReviewDate }, unresolved: encounter.questions.filter(q => !plan.choices[q.id]).map(q => q[locale]), pendingChecks: raidChecks.filter(check => !plan.checks.includes(check.id)).map(check => check[locale]) };
}
export function raidPlanSummary(plan: RaidPlan, locale: Locale) {
  const report = raidPlanReport(plan, locale); if (!report) return null;
  const zh = locale === "zh", encounter = raidEncounters.find(item => item.id === plan.encounter)!;
  return [`${encounter.code} / ${encounter[locale][0]}`, `${plan.role}${plan.job ? " / " + plan.job : ""}`, `${zh ? "本轮目标" : "Next-pull target"}: ${plan.target || "—"}`, ...encounter.questions.map(q => `${q[locale]}: ${q.options.find(option => option.id === plan.choices[q.id])?.[locale] || (zh ? "待确认" : "To confirm")}`), `${zh ? "已确认" : "Checked"}: ${plan.checks.length}/${raidChecks.length}`, ...report.pendingChecks.map(check => `□ ${check}`), plan.note, report.guide.scope, report.guide.document, report.guide.video].filter(Boolean).join("\n\n");
}
export function decodeRaidPlans(raw: string): RaidPlan[] {
  if (raw.length > 32768) return [];
  try { const value: unknown = JSON.parse(raw); if (!Array.isArray(value)) return []; const plans = new Map<string, RaidPlan>(); for (const item of value.slice(0, raidEncounters.length)) if (validRaidPlan(item)) plans.set(item.encounter, item); return [...plans.values()]; } catch { return []; }
}
