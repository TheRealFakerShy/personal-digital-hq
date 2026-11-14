import { projectRoutes } from "@/lib/project-routes";

export const decisionCasesPath = "/work/decision-cases";
type Bilingual = { en: string; zh: string };
type Option = { action: Bilingual; review: Bilingual };
type DecisionCase = {
  id: string;
  source: string;
  title: Bilingual;
  situation: Bilingual;
  options: [Option, Option, Option];
  preferred: 0 | 1 | 2;
  takeaway: Bilingual;
};

const words = (en: string, zh: string): Bilingual => ({ en, zh });
const option = (en: string, zh: string, reviewEn: string, reviewZh: string): Option => ({
  action: words(en, zh), review: words(reviewEn, reviewZh),
});

export const decisionCases: readonly DecisionCase[] = [
  {
    id: "monday", source: "kopi", preferred: 1,
    title: words("The Monday meeting", "周一的门店会议"),
    situation: words("You have last week's order records, but the team wants to know why one drink slipped. The meeting starts in ten minutes. What do you put on the first screen?", "你只有上周订单记录，团队却想知道一款饮品为什么卖少了。会议十分钟后开始。你会在首屏放什么？"),
    options: [
      option("Show the drink's change and blame weak promotion.", "展示销量变化，归因于推广不足。", "Sales record the change. To test promotion, you would also need to know who saw it and when it ran.", "销量能确认变化。要检验推广是否有关，还需要知道何时推广、触达了谁。"),
      option("Show the change by period and identify what to check next.", "按时段拆开变化，再列出下一步要核实的事。", "The pattern can narrow where to look. Stock availability, promotion timing and order records can then be checked side by side.", "时段分布可以缩小排查范围，随后再把库存、促销时点和订单记录放在一起核对。"),
      option("Present every metric and leave the choice to the meeting.", "把所有指标放上去，由参会者自己找。", "Detail belongs one step deeper. A first screen can put the drink and the affected periods in view so the meeting starts with a concrete question.", "明细可以放在下一层。首屏先把饮品和受影响时段摆出来，会议就能从一个具体问题开始。"),
    ],
    takeaway: words("Use the dashboard to locate a change, then gather evidence for its cause.", "先用看板定位变化，再用其他证据追查原因。"),
  },
  {
    id: "approval", source: "requirements", preferred: 2,
    title: words("Right on the threshold", "刚好卡在审批线"),
    situation: words("A request says, 'Send amounts over 5,000 for review.' A developer asks how to handle an amount of exactly 5,000 and a blank amount.", "需求写着「金额超过 5,000 时转审批」。开发追问：刚好 5,000 怎么走？金额留空又怎么办？"),
    options: [
      option("Send both to review so nothing falls through.", "两个都转审批，免得漏掉。", "That protects against missed reviews at the expense of silently changing the business rule and treating missing input as a valid request.", "这样可以减少漏审，却悄悄改了审批规则，还把缺失输入当成了有效申请。"),
      option("Write a normal example at 6,000 and move on.", "写一条 6,000 的正常样例，继续开发。", "That example proves the obvious branch. It leaves the disputed boundary and missing input unresolved.", "这条样例能验证明显需要审批的分支。真正有争议的边界和缺失值仍未定义。"),
      option("Confirm the boundary and missing-value rule, then write both acceptance cases.", "确认边界与缺失值的规则，为两种情况分别写验收样例。", "A shared decision and an expected result for each input give development and acceptance the same target.", "每种输入都有明确规则和预期结果，开发与验收才有同一套标准。"),
    ],
    takeaway: words("Test the boundary and missing input as separate cases.", "把边界值和缺失值当成两类独立的验收样例。"),
  },
  {
    id: "maintenance", source: "school", preferred: 0,
    title: words("Who maintains it?", "交付之后谁来维护？"),
    situation: words("A school concept gets a new component that is cheaper to install but needs quarterly maintenance. Community, building and sustainability teams are reviewing it.", "学校概念方案里换了一种部件，初装更便宜，却要每季度维护。社区组、建筑组和可持续发展组正在审阅。"),
    options: [
      option("Trace the change through ownership, access and life-cycle cost.", "顺着变更检查维护责任、作业条件与全寿命成本。", "This exposes who would maintain it, whether maintenance is practical and what the lower installation price buys over time.", "这样会把谁来维护、现场是否方便作业、初装省下的钱以后要花多少一并摆上桌。"),
      option("Approve on purchase price and revisit maintenance later.", "先按采购价通过，维护以后再谈。", "Price is visible now, but the change can create work and costs that the current concept has no owner for.", "采购价一目了然，但新增工作和成本可能在现有方案里找不到负责人。"),
      option("Ask the building team to own the whole assessment.", "请建筑组独立评估。", "The building team can check installation and access. Community use and life-cycle assumptions still need input from the other teams.", "建筑组可以核对安装与作业条件。社区使用需求和全寿命周期假设仍要请其他组参与。"),
    ],
    takeaway: words("A cheaper component can shift cost and responsibility into operations.", "部件变便宜，成本与责任可能只是转到了运营阶段。"),
  },
  {
    id: "frontier", source: "greenway", preferred: 2,
    title: words("A new point on the frontier", "前沿上多了一个方案"),
    situation: words("A greenway model using simulated preferences gives you several efficient designs. A reviewer asks you to choose one for a specific neighbourhood.", "绿道模型用模拟偏好筛出了几套有效方案。评审请你为一个具体街区选出其中一套。"),
    options: [
      option("Choose the candidate with the highest current utility.", "直接选当前效用值最高的方案。", "That ranks the candidates under the current preference model. A changed weighting or missing user group could reverse the choice.", "这个排序只对应当前偏好模型。一组不同的权重，或此前遗漏的一类使用者，都可能改变结论。"),
      option("Add more simulated responses and repeat the same ranking.", "补更多模拟问卷，再按同样方法排序。", "More synthetic rows can stabilise the simulation. They cannot establish what neighbours actually value.", "更多模拟样本可能让计算更稳定。街区居民实际看重什么，仍要用现场材料核实。"),
      option("Vary the preferences and identify what to confirm on site.", "改动偏好假设，列出到现场必须核实的事。", "Sensitivity shows which comparisons could flip. Site observations and conversations can then target those assumptions.", "敏感性分析能找出哪些比较容易翻转，现场观察和访谈就有了重点。"),
    ],
    takeaway: words("Use model sensitivity to decide where real observations matter most.", "用模型的敏感性，找出最值得做现场观察的地方。"),
  },
  {
    id: "zero", source: "bike", preferred: 1,
    title: words("Zero bikes moved", "一辆车也没调"),
    situation: words("The bike model recommends zero relocations while one station has unmet demand. The intended objective includes both relocation cost and a shortage penalty.", "单车模型给出全零调度，但有站点仍缺车。预定的目标函数同时考虑调度成本与缺车惩罚。"),
    options: [
      option("Double the shortage penalty and rerun the full model.", "把缺车惩罚翻倍，重跑完整模型。", "Changing a weight is informative once the term reaches the solver. A missing term would make the experiment inconclusive.", "惩罚项真正进入求解器后，调权重才有参考价值。如果这一项没接进去，重跑也解释不了原因。"),
      option("Test one feasible move and inspect both objective terms.", "用一条可行调度核对目标函数的两项代价。", "A small example shows whether moving one bike increases relocation cost and reduces shortage cost in the implementation.", "这个小例子能查清调一辆车是否真的让调度成本上升、缺车成本下降。"),
      option("Add a minimum relocation constraint.", "加一条最低调度数量约束。", "That guarantees movement. It can hide the original discrepancy and force transfers even when they make service worse.", "这会强制车辆移动，也可能掩盖原来的偏差，甚至让系统在调度会拖累服务时仍然调车。"),
    ],
    takeaway: words("Check what the program counts before deciding what its result means.", "先查程序算进了什么，再解释求解结果。"),
  },
  {
    id: "schedule", source: "service", preferred: 0,
    title: words("Under budget, behind plan", "钱花得少，进度却落后"),
    situation: words("A delivery pilot is spending less than planned this month. Two pieces of work were deferred. How do you report its status?", "配送试点本月支出低于计划，但两项工作被推迟了。你会怎样汇报？"),
    options: [
      option("Compare planned work, completed work and actual cost at the same date.", "以同一日期为准，对照计划工作、已完成工作和实际支出。", "A shared reporting date shows whether the apparent saving came from cheaper delivery or unfinished work.", "把三项都放在同一截止日，才能看清到底是做得更省，还是有活没做完。"),
      option("Report the difference as a saving and leave the schedule unchanged.", "把支出差额记成节省，进度表照旧。", "The unspent amount may return when deferred work resumes. Keeping the old schedule also hides its effect on dependent work.", "延后的工作一恢复，这笔钱可能还要花。旧进度表也看不出下游任务受什么影响。"),
      option("Bring next month's budget forward without checking dependencies.", "先把下个月预算提前，暂时不查任务依赖。", "Earlier funding can help a cash constraint. It will not open a dependency or create missing crew capacity by itself.", "提前拨款可以缓解资金限制。前置工作没完成，或者人手不够，单靠拨款解决不了。"),
    ],
    takeaway: words("Read spending and completion against the same plan and date.", "支出与完成量，要对着同一份计划、同一个日期看。"),
  },
  {
    id: "first-action", source: "brand", preferred: 2,
    title: words("The first action", "第一次参与"),
    situation: words("A newcomer sees an F1 × LEGO display. You want to learn whether the display helps someone enter the sport. What do you observe first?", "一位从没看过 F1 的访客来到 F1 × 乐高展台。你想知道这个入口能不能把新人带进这项运动。第一件事观察什么？"),
    options: [
      option("Ask whether the visitor recognises a team logo.", "问访客能不能认出车队标志。", "Recognition can measure familiarity. It leaves open whether the visitor knows how to take part.", "能认出标志说明有一定熟悉度，访客知不知道怎么参与，还没测到。"),
      option("Measure how many products the visitor can name.", "统计访客能叫出几款产品。", "Recall matters for some goals. It is too late in the journey to diagnose a blocked first interaction.", "记住产品对某些目标有价值，但用它来排查第一步卡在哪里，已经太晚了。"),
      option("Watch whether the visitor starts and completes one small activity.", "观察访客是否主动开始并完成一项小活动。", "The sequence exposes whether the invitation is clear, how much effort it asks for and where the next step breaks down.", "这段过程能看出邀请够不够清楚、开始要花多少力气，以及下一步卡在哪里。"),
    ],
    takeaway: words("Observe the first action before asking whether people like the idea.", "先看第一次操作怎样发生，再问大家喜不喜欢。"),
  },
  {
    id: "terms", source: "negotiation", preferred: 1,
    title: words("The price has stalled", "价格谈僵了"),
    situation: words("A draft offer has stalled over price. Both sides have yet to discuss delivery timing and revision limits.", "提案卡在价格上，双方还没聊交付时间和修改次数。下一句怎么说？"),
    options: [
      option("Meet halfway on price and keep every other term.", "价格各让一步，其余条件不动。", "A midpoint can close a small gap. It does not reveal whether some flexibility elsewhere could make a better offer for both sides.", "折中能解决一部分小价差，但还看不出其他条件里有没有双方都更划算的空间。"),
      option("Ask which delivery or revision term matters most, then make a package.", "先问交期和修改中哪一项更重要，再提一整套条件。", "A focused question gives you a basis for trading terms. Comparing complete offers also makes the cost of each concession visible.", "有针对性地问，才知道哪些条件可以交换。把整套方案摆在一起，也能看清每次让步的代价。"),
      option("Add unlimited revisions to the current price.", "维持原价，改成不限修改次数。", "That may sound generous, but it offers a potentially expensive term before you know whether the other side values it.", "听起来让步很大，却在知道对方是否在意前，就送出了一项成本可能很高的条件。"),
    ],
    takeaway: words("Ask about priorities before offering a concession.", "先问优先级，再决定让哪一项。"),
  },
];

export function decisionSource(id: string) {
  return projectRoutes.find(route => route.id === id);
}
