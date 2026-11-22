export const stewardsPath = "/formula-1/stewards-room";
export const stewardsApi = "/api/stewards-room.json";
export const frameSeconds = .4;
export const trackHalfWidth = 4;

type Copy = { en: string; zh: string };
type Position = readonly [distance: number, offset: number];
export type IncidentFrame = readonly [car19: Position, car07: Position];
export type Verdict = "penalty" | "restore" | "none" | "insufficient";
type Evidence = { title: Copy; observation: Copy; frame: number };
export type Incident = {
  id: string;
  title: Copy;
  brief: Copy;
  layout: "bend" | "straight";
  frames: readonly IncidentFrame[];
  evidence: readonly Evidence[];
  verdict: Verdict;
  finding: Copy;
  hinge: Copy;
};

const copy = (en: string, zh: string): Copy => ({ en, zh });
const evidence = (frame: number, title: Copy, observation: Copy): Evidence => ({ frame, title, observation });

export const verdicts: Record<Verdict, Copy> = {
  penalty: copy("Penalise unsafe driving", "判不安全驾驶"),
  restore: copy("Order the place returned", "要求交还位置"),
  none: copy("Take no further action", "不作进一步处理"),
  insufficient: copy("Request more evidence", "补查证据再判"),
};

export const incidents = [
  {
    id: "exit-room", layout: "bend",
    title: copy("No room on exit", "出弯只剩赛道外"),
    brief: copy("Car 19 draws alongside around the outside. Both reach the exit together, then one leaves the track.", "19 号从外线跟上。两辆车几乎并排来到出弯，随后一辆车驶离赛道。"),
    frames: [
      [[8, 1.6], [10, -1.4]], [[28, 1.8], [29, -.8]], [[48, 2.2], [48.5, .1]],
      [[68, 3.2], [69, 1.45]], [[86, 5], [90, 2.9]],
    ],
    evidence: [
      evidence(2, copy("Apex overlap", "弯心重叠"), copy("The two car centres are only 0.5 m apart along the track. Car 19 occupies the outside lane.", "两车中心沿赛道只差 0.5 米，19 号占据外线。")),
      evidence(3, copy("Exit trajectory", "出弯走线"), copy("Car 07 moves outward as the cars remain alongside. Car 19 moves farther toward the boundary.", "两车仍并排时，07 号继续外扩，19 号被推向边界。")),
      evidence(4, copy("Exit outcome", "出弯结果"), copy("Car 19's centre is outside the track and its forward progress drops in the final interval.", "19 号车心已在赛道外，最后一段的前进距离也缩短。")),
    ],
    verdict: "penalty",
    finding: copy("Car 07 leaves insufficient space while the cars are still alongside. The outside car's loss follows that squeeze.", "两车仍并排时，07 号没有给外线留出足够空间。19 号的出界与损失接在这次挤压之后。"),
    hinge: copy("Check how early the overlap was established and whether a full lane remained available at exit.", "先核对并排何时形成，再查出弯时外侧还剩多少可用空间。"),
  },
  {
    id: "lasting-gain", layout: "bend",
    title: copy("The pass beyond the line", "越线完成的超车"),
    brief: copy("Car 19 goes wide and leads when it returns. The question is what changed while it was off the track.", "19 号走宽，回到赛道时已经领先。需要查清的是，位置在哪里发生了变化。"),
    frames: [
      [[8, 1], [12, -1]], [[28, 2.8], [32, -.7]], [[51, 5.2], [52, -.2]],
      [[75, 5.1], [72, .25]], [[96, 2.8], [92, .55]],
    ],
    evidence: [
      evidence(1, copy("Approach", "入弯位置"), copy("Car 19 is behind, with open paved track to its inside.", "19 号仍落后，内侧还有可用赛道。")),
      evidence(3, copy("Position swap", "位置互换"), copy("Car 19 moves ahead while its centre is beyond the marked boundary.", "19 号车心仍在边界外时取得领先。")),
      evidence(4, copy("Advantage retained", "优势保留"), copy("After returning, Car 19 is still ahead by 4 m.", "回到赛道后，19 号仍领先 4 米。")),
    ],
    verdict: "restore",
    finding: copy("The off-track run produces a position gain that survives the rejoin. This exercise restores the running order.", "19 号在赛道外完成超越，并在回场后保住优势。本题要求恢复此前的位置顺序。"),
    hinge: copy("Compare the running order before the excursion, at the pass and after the rejoin.", "把出界前、完成超越时和回场后三个位置关系连起来看。"),
  },
  {
    id: "rejoin", layout: "straight",
    title: copy("Across the rejoin", "横切回场"),
    brief: copy("Car 19 returns from the runoff as Car 07 approaches. Car 07 brakes hard and the gap vanishes.", "19 号从缓冲区回场，07 号从后方接近。07 号急刹，车距迅速缩小。"),
    frames: [
      [[22, 6], [8, .7]], [[36, 5.8], [28, .7]], [[50, 4.3], [47, .7]],
      [[63, 1.1], [60, .1]], [[77, .5], [73, -.6]],
    ],
    evidence: [
      evidence(1, copy("Closing speed", "逼近速度"), copy("Car 07 has gained 6 m in 0.4 seconds before Car 19 crosses the line.", "19 号越线前，07 号已在 0.4 秒内追回 6 米。")),
      evidence(3, copy("Rejoin point", "回场位置"), copy("Car 19 crosses toward the occupied lane with a 3 m centre-to-centre lead.", "19 号斜切进已有赛车的车道，当时车心只领先 3 米。")),
      evidence(4, copy("Avoidance", "避让动作"), copy("Car 07 moves left and its distance travelled per frame drops sharply.", "07 号向左避让，每帧前进距离明显缩短。")),
    ],
    verdict: "penalty",
    finding: copy("The return crosses the approaching car's path with a rapidly closing gap. The braking and avoidance support an unsafe rejoin finding.", "回场路线横过后车行驶路径，车距还在迅速缩小。07 号的制动与避让支持不安全回场的判断。"),
    hinge: copy("Check relative speed and the lane the returning car crosses. A small lead alone does not show a safe gap.", "重点看相对速度和回场横过的车道。领先几米，仍要结合逼近速度判断是否有空间。"),
  },
  {
    id: "shared-slide", layout: "bend",
    title: copy("Two cars on cold tyres", "冷胎下的双车滑移"),
    brief: copy("Both drivers lose grip during braking. They move toward the same patch of track and brush sidepods.", "两车在制动时失去抓地力，都滑向同一块路面，侧箱发生擦碰。"),
    frames: [
      [[9, -1.7], [11, 1.5]], [[27, -1.5], [29, 1.2]], [[43, -.9], [45, .8]],
      [[58, -.55], [59, .95]], [[74, -1.3], [75, 1.75]],
    ],
    evidence: [
      evidence(1, copy("Initial lanes", "制动前占位"), copy("Both cars enter in separate lanes with space between them.", "制动前两车各占一条线，中间留有空间。")),
      evidence(2, copy("Simultaneous slides", "同时滑移"), copy("Both cars drift inward within the same interval. The exercise's steering trace records a correction from each.", "两车在同一段内向中间滑移。训练记录显示双方都在修正方向。")),
      evidence(4, copy("After contact", "接触之后"), copy("Both reopen a gap without a lasting position change.", "双方重新拉开横向距离，前后顺序没有改变。")),
    ],
    verdict: "none",
    finding: copy("Both contribute to the closing space during the same loss-of-grip interval. The supplied evidence does not establish a predominant cause.", "两车在同一段失去抓地力，并共同缩小了横向空间。现有证据无法确定谁是主要责任方。"),
    hinge: copy("Look for a distinct late move or a difference in control before assigning predominant responsibility.", "要判断谁负主要责任，先找是否有单方的迟来动作，或明显不同的车辆控制状态。"),
  },
  {
    id: "late-defence", layout: "straight",
    title: copy("The second move", "防守中的第二次变线"),
    brief: copy("Car 07 covers the inside. Car 19 commits to the outside, then Car 07 moves across again.", "07 号先守内线。19 号选定外线之后，07 号再次横移。"),
    frames: [
      [[8, 1.55], [14, .2]], [[30, 1.7], [34, -1.15]], [[52, 1.8], [54, -.95]],
      [[74, 2.25], [75, .7]], [[94, 3.3], [97, 1.6]],
    ],
    evidence: [
      evidence(1, copy("First defence", "第一次防守"), copy("Car 07 has already moved inside. Car 19 holds the outside.", "07 号已向内侧移动，19 号保持外线。")),
      evidence(2, copy("Attacker committed", "进攻方已经选线"), copy("The longitudinal gap has shrunk to 2 m. Car 19 is still on the same side.", "前后距离缩到 2 米，19 号仍沿同一侧前进。")),
      evidence(3, copy("Second move", "第二次变线"), copy("Car 07 crosses back toward Car 19 while their centres are only 1 m apart longitudinally.", "两车车心前后只差 1 米时，07 号再次横向靠向 19 号。")),
    ],
    verdict: "penalty",
    finding: copy("The later move closes an occupied lane once Car 19 is committed and alongside.", "19 号已选线且形成并排后，07 号的第二次变线封住了有人占据的车道。"),
    hinge: copy("Put the defender's crossing and the attacker's commitment on the same timeline.", "把防守车横移与进攻车完成选线的时点放到同一条时间轴上。"),
  },
  {
    id: "camera-gap", layout: "bend",
    title: copy("The missing angle", "关键画面缺失"),
    brief: copy("The available replay skips the moment the cars come together. One car later runs wide.", "现有回放恰好漏拍两车靠近的瞬间，随后其中一辆走宽。"),
    frames: [
      [[8, -1.6], [11, 1.4]], [[29, -1.2], [31, 1.65]], [[48, -.9], [49, 2]],
      [[67, -.6], [68, 2.75]], [[87, -.5], [85, 4.8]],
    ],
    evidence: [
      evidence(1, copy("Last clear image", "最后一帧清晰画面"), copy("Both cars are within the track. The available camera foreshortens the remaining gap.", "两辆车都还在赛道内，现有机位压缩了车距。")),
      evidence(2, copy("Missing interval", "缺失区间"), copy("No original frame is available around the incident. Middle markers show a reconstruction from the surrounding positions.", "事件附近没有原始帧。中间的车位来自前后位置推算。")),
      evidence(4, copy("After the incident", "事件之后"), copy("Car 07 runs wide. The later position leaves the preceding steering and contact uncertain.", "07 号走宽。事后的车位仍无法说明此前的转向或是否接触。")),
    ],
    verdict: "insufficient",
    finding: copy("The footage establishes the aftermath. A second angle or synchronised steering and brake data is needed to decide causation.", "现有画面只能明确事后结果。要判断是谁导致走宽，还需要另一机位或时间同步的转向与制动数据。"),
    hinge: copy("A reconstructed frame is a way to examine a hypothesis. Verify it against a source before treating it as evidence.", "重建帧可以用来检查假设，采信前要找到能印证它的原始记录。"),
  },
] as const satisfies readonly Incident[];

export function incidentFromSearch(search: string): Incident {
  const id = new URLSearchParams(search).get("case");
  return incidents.find(incident => incident.id === id) ?? incidents[0];
}
